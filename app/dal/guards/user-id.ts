import type { UserId } from "~/dal/brand-schemas/user-id";
import { userIdSchema } from "~/dal/brand-schemas/user-id";
import { parseBrand, parseBrandOrThrow } from "~/dal/guards/parse-brand";

/** Soft parse; session seam uses {@link parseUserIdOrThrow}. */
// fallow-ignore-next-line unused-export -- ADR brand guard surface; OrThrow covers live seams
export function parseUserId(value: string): UserId | undefined {
  return parseBrand(userIdSchema, value);
}

export function parseUserIdOrThrow(value: string): UserId {
  return parseBrandOrThrow(userIdSchema, value, "Invalid user id");
}
