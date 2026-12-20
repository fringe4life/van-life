import type { UUIDv7 } from "~/dal/brand-schemas/uuid-v7";
import { uuidv7Schema } from "~/dal/brand-schemas/uuid-v7";
import { parseBrand, parseBrandOrThrow } from "~/dal/guards/parse-brand";

/** Soft parse; mint seam uses {@link parseUuidV7OrThrow}. */
// fallow-ignore-next-line unused-export -- ADR brand guard surface; OrThrow covers live seams
export function parseUuidV7(value: string): UUIDv7 | undefined {
  return parseBrand(uuidv7Schema, value);
}

export function parseUuidV7OrThrow(value: string): UUIDv7 {
  return parseBrandOrThrow(uuidv7Schema, value, "Invalid UUID v7");
}
