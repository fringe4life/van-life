import type { VanId } from "~/dal/brand-schemas/van-id";
import { vanIdSchema } from "~/dal/brand-schemas/van-id";
import { parseBrand, parseBrandOrThrow } from "~/dal/guards/parse-brand";

export function parseVanId(value: string): VanId | undefined {
  return parseBrand(vanIdSchema, value);
}

export function parseVanIdOrThrow(value: string): VanId {
  return parseBrandOrThrow(vanIdSchema, value, "Invalid van id");
}
