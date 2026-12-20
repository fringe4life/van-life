import type { VanSlug } from "~/dal/brand-schemas/van-slug";
import { vanSlugSchema } from "~/dal/brand-schemas/van-slug";
import { parseBrand, parseBrandOrThrow } from "~/dal/guards/parse-brand";

export function parseVanSlug(value: string): VanSlug | undefined {
  return parseBrand(vanSlugSchema, value);
}

export function parseVanSlugOrThrow(value: string): VanSlug {
  return parseBrandOrThrow(vanSlugSchema, value, "Invalid van slug");
}
