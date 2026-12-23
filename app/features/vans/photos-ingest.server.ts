import { data } from "react-router";
import { thumbnailKey } from "~/dal/brand-schemas/photo-key";
import { MAX_PHOTOS } from "~/features/vans/photos-constants";
import { PHOTO_SLOTS } from "~/features/vans/types";
import { createPhotoKey } from "~/lib/id.server";
import type { PhotoKey, VanId } from "~/types/ids";

const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
const MAX_MULTIPART_BYTES = MAX_PHOTOS * MAX_PHOTO_BYTES + 1024 * 1024;
const ACCEPTED_FORMATS = new Set(["image/jpeg", "image/png", "image/webp"]);

export class PhotoError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "PhotoError";
  }
}

function sniffRaster(bytes: Uint8Array): "jpeg" | "png" | "webp" | null {
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return "jpeg";
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return "png";
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "webp";
  }
  return null;
}

function streamFrom(bytes: Uint8Array): ReadableStream<Uint8Array> {
  return new ReadableStream({
    start(controller) {
      controller.enqueue(bytes);
      controller.close();
    },
  });
}

export async function readPhotoForm(request: Request): Promise<FormData> {
  const length = Number(request.headers.get("content-length") ?? Number.NaN);
  if (!(length <= MAX_MULTIPART_BYTES)) {
    throw data(
      { formError: "Upload is too large", ok: false },
      { status: 413 }
    );
  }
  return await request.formData();
}

export function listedPhotoFiles(formData: FormData): File[] {
  const files: File[] = [];
  for (const slot of PHOTO_SLOTS) {
    const value = formData.get(slot);
    if (value instanceof File && value.size > 0) {
      files.push(value);
    }
  }
  return files;
}

export async function ingestPhoto(
  file: File,
  vanId: VanId,
  images: ImagesBinding,
  bucket: R2Bucket
): Promise<PhotoKey> {
  if (file.size > MAX_PHOTO_BYTES) {
    throw new PhotoError("Each photograph must be 2 MiB or smaller");
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!sniffRaster(bytes)) {
    throw new PhotoError("Upload a jpeg, png, or webp photograph");
  }

  let info: ImageInfoResponse;
  try {
    info = await images.info(streamFrom(bytes));
  } catch (error) {
    throw new PhotoError("That file could not be read as a photograph", {
      cause: error,
    });
  }

  if (info.format === "image/svg+xml" || !ACCEPTED_FORMATS.has(info.format)) {
    throw new PhotoError("Upload a jpeg, png, or webp photograph");
  }

  const canonicalKey = createPhotoKey(vanId);
  const thumbKey = thumbnailKey(canonicalKey);

  const avif = async (size: number) => {
    const result = await images
      .input(streamFrom(bytes))
      .transform({ fit: "cover", height: size, width: size })
      .output({ anim: false, format: "image/avif" });
    // R2 put rejects streams without a known length.
    return await new Response(result.image()).arrayBuffer();
  };

  const canonical = await avif(1000);
  try {
    await bucket.put(canonicalKey, canonical, {
      httpMetadata: { contentType: "image/avif" },
    });
    await bucket.put(thumbKey, await avif(400), {
      httpMetadata: { contentType: "image/avif" },
    });
  } catch (error) {
    await bucket.delete([canonicalKey, thumbKey]);
    throw error;
  }

  return canonicalKey;
}
