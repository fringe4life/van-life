import type { InferOutput } from "valibot";
import { brand, maxLength, pipe, regex, string } from "valibot";

/** Lowercase alphanumeric words joined by single hyphens. Matches `getSlug` on add-van names. */
export const VAN_SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;

const VAN_SLUG_MAX_LENGTH = 70;

export const vanSlugSchema = pipe(
  string(),
  regex(VAN_SLUG_REGEX, "Lowercase letters, numbers, hyphens"),
  maxLength(VAN_SLUG_MAX_LENGTH),
  brand("VanSlug")
);

export type VanSlug = InferOutput<typeof vanSlugSchema>;
