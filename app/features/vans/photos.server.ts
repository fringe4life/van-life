import { env } from "cloudflare:workers";
import { thumbnailKey } from "~/dal/brand-schemas/photo-key";
import { MAX_PHOTOS } from "~/features/vans/photos-constants";
import { ingestPhoto, PhotoError } from "~/features/vans/photos-ingest.server";
import type { PhotoKey, VanId } from "~/types/ids";

export { MAX_PHOTOS } from "~/features/vans/photos-constants";
export {
  ingestPhoto,
  listedPhotoFiles,
  PhotoError,
  readPhotoForm,
} from "~/features/vans/photos-ingest.server";

export async function storePhotos(
  vanId: VanId,
  files: File[]
): Promise<PhotoKey[]> {
  if (files.length === 0 || files.length > MAX_PHOTOS) {
    throw new PhotoError("Add between one and four photographs");
  }

  const results = await Promise.allSettled(
    files.map((file) => ingestPhoto(file, vanId, env.IMAGES, env.VAN_PHOTOS))
  );
  const keys = results.flatMap((result) =>
    result.status === "fulfilled" ? [result.value] : []
  );
  const failure = results.find((result) => result.status === "rejected");
  if (failure) {
    await deletePhotos(keys);
    throw failure.reason;
  }
  return keys;
}

export async function deletePhotos(keys: PhotoKey[]): Promise<void> {
  if (keys.length === 0) {
    return;
  }
  await env.VAN_PHOTOS.delete(keys.flatMap((key) => [key, thumbnailKey(key)]));
}
