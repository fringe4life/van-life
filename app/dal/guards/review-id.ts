import type { ReviewId } from "~/dal/brand-schemas/review-id";
import { reviewIdSchema } from "~/dal/brand-schemas/review-id";
import { parseBrand, parseBrandOrThrow } from "~/dal/guards/parse-brand";

export function parseReviewId(value: string): ReviewId | undefined {
  return parseBrand(reviewIdSchema, value);
}

export function parseReviewIdOrThrow(value: string): ReviewId {
  return parseBrandOrThrow(reviewIdSchema, value, "Invalid review id");
}
