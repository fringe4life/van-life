import { env } from "cloudflare:workers";
import type { InferOutput } from "valibot";
import type { AppDb } from "~/db/client.server";
import {
  getHostVans,
  setHostVanPhotoKeys,
} from "~/features/vans/dal/host-van.server";
import { listingChromeFromRow } from "~/features/vans/dal/listing-chrome.server";
import { createVan } from "~/features/vans/dal/van.server";
import {
  deletePhotos,
  ingestPhoto,
  MAX_PHOTOS,
  PhotoError,
  storePhotos,
} from "~/features/vans/photos.server";
import type { addVanSchema } from "~/features/vans/schema";
import { createVanId } from "~/lib/id.server";
import { loadHostVanSearchParams } from "~/pagination/loaders.server";
import { toPagination } from "~/pagination/utils/to-pagination.server";
import type { PhotoKey, UserId, VanId } from "~/types/ids";
import { tryCatch } from "~/utils/errors/try-catch.server";
import { getSlug } from "~/utils/get-slug";

type AddVanInput = InferOutput<typeof addVanSchema>;

export async function loadHostVansPage(
  db: AppDb,
  userId: UserId,
  request: Request
) {
  const { cursor, limit, direction } = loadHostVanSearchParams(request);
  const brandedCursor = cursor ?? undefined;

  const { data: vans } = await tryCatch(() =>
    getHostVans(db, userId, {
      cursor: brandedCursor,
      direction,
      limit,
    })
  );

  return toPagination({
    cursor: brandedCursor,
    direction,
    items: vans,
    limit,
  });
}

export async function createHostVan(
  db: AppDb,
  userId: UserId,
  validated: AddVanInput,
  files: File[]
) {
  if (files.length === 0) {
    throw new PhotoError("Cover photograph is required");
  }

  const vanId = createVanId();
  const photoKeys = await storePhotos(vanId, files);
  const result = await tryCatch(async () => {
    const created = await createVan(db, {
      ...validated,
      discount: validated.discount,
      hostId: userId,
      id: vanId,
      photoKeys,
      slug: getSlug(validated.name),
      state: validated.state ?? null,
    });
    return {
      ...created,
      listingChrome: listingChromeFromRow(created.state, created.createdAt),
    };
  });

  if (result.error || !result.data) {
    await deletePhotos(photoKeys);
  }

  return result;
}

export async function addHostVanPhoto(
  db: AppDb,
  hostId: UserId,
  vanId: VanId,
  currentKeys: PhotoKey[],
  file: File
) {
  if (currentKeys.length >= MAX_PHOTOS) {
    throw new PhotoError("A van can have at most four photographs");
  }

  const key = await ingestPhoto(file, vanId, env.IMAGES, env.VAN_PHOTOS);
  const photoKeys = [...currentKeys, key];
  const updated = await setHostVanPhotoKeys(db, hostId, vanId, photoKeys);
  if (!updated) {
    await deletePhotos([key]);
    throw new PhotoError("Could not save that photograph");
  }
  return updated;
}

export function makeHostVanCover(
  db: AppDb,
  hostId: UserId,
  vanId: VanId,
  currentKeys: PhotoKey[],
  coverKey: PhotoKey
) {
  const index = currentKeys.indexOf(coverKey);
  if (index < 0) {
    throw new PhotoError("Photograph not found");
  }
  if (index === 0) {
    return setHostVanPhotoKeys(db, hostId, vanId, currentKeys);
  }

  const photoKeys = [
    coverKey,
    ...currentKeys.filter((key) => key !== coverKey),
  ];
  return setHostVanPhotoKeys(db, hostId, vanId, photoKeys);
}

export async function removeHostVanPhoto(
  db: AppDb,
  hostId: UserId,
  vanId: VanId,
  currentKeys: PhotoKey[],
  removeKey: PhotoKey
) {
  if (currentKeys[0] === removeKey) {
    throw new PhotoError(
      "Make another photograph the Cover before removing this one"
    );
  }
  if (currentKeys.length < 2) {
    throw new PhotoError("A van must keep at least one photograph");
  }
  if (!currentKeys.includes(removeKey)) {
    throw new PhotoError("Photograph not found");
  }

  const photoKeys = currentKeys.filter((key) => key !== removeKey);
  const updated = await setHostVanPhotoKeys(db, hostId, vanId, photoKeys);
  if (updated) {
    await deletePhotos([removeKey]);
  }
  return updated;
}
