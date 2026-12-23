import { thumbnailKey } from "~/dal/brand-schemas/photo-key";
import type { PhotoKey } from "~/types/ids";

const PHOTO_PATH = "/photos";

export function photoUrl(
  canonicalKey: PhotoKey,
  width: 400 | 1000 = 1000
): string {
  const key = width === 400 ? thumbnailKey(canonicalKey) : canonicalKey;
  return `${PHOTO_PATH}/${key}`;
}
