import { parseVanSlugOrThrow } from "~/dal/guards/van-slug";
import type { VanSlug } from "~/types/ids";

/** Mint a `VanSlug` from an add-van name (charset guarantees the parse). */
export const getSlug = (text: string): VanSlug =>
  parseVanSlugOrThrow(text.trim().toLowerCase().replace(/ /gu, "-"));
