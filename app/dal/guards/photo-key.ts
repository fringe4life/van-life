import type { PhotoKey } from "~/dal/brand-schemas/photo-key";
import { photoKeySchema } from "~/dal/brand-schemas/photo-key";
import { parseBrand, parseBrandOrThrow } from "~/dal/guards/parse-brand";

export function parsePhotoKey(value: string): PhotoKey | undefined {
  return parseBrand(photoKeySchema, value);
}

export function parsePhotoKeyOrThrow(value: string): PhotoKey {
  return parseBrandOrThrow(photoKeySchema, value, "Invalid photo key");
}
