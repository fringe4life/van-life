import { parsePhotoKeyOrThrow } from "~/dal/guards/photo-key";
import { parseRentIdOrThrow } from "~/dal/guards/rent-id";
import { parseReviewIdOrThrow } from "~/dal/guards/review-id";
import { parseTransactionIdOrThrow } from "~/dal/guards/transaction-id";
import { parseUserIdOrThrow } from "~/dal/guards/user-id";
import { parseVanIdOrThrow } from "~/dal/guards/van-id";
import { parseVanSlugOrThrow } from "~/dal/guards/van-slug";

export const testUserId = parseUserIdOrThrow;
export const testVanId = parseVanIdOrThrow;
export const testRentId = parseRentIdOrThrow;
export const testReviewId = parseReviewIdOrThrow;
export const testTransactionId = parseTransactionIdOrThrow;
export const testVanSlug = parseVanSlugOrThrow;
export const testPhotoKey = parsePhotoKeyOrThrow;
