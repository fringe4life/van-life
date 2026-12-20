import { uuidv7 } from "uuidv7";
import { parseRentIdOrThrow } from "~/dal/guards/rent-id";
import { parseReviewIdOrThrow } from "~/dal/guards/review-id";
import { parseTransactionIdOrThrow } from "~/dal/guards/transaction-id";
import { parseUuidV7OrThrow } from "~/dal/guards/uuid-v7";
import { parseVanIdOrThrow } from "~/dal/guards/van-id";
import type {
  RentId,
  ReviewId,
  TransactionId,
  UUIDv7,
  VanId,
} from "~/types/ids";

/** Format mint for Better Auth `generateId` (user, session, account, verification). */
export function createId(): UUIDv7 {
  return parseUuidV7OrThrow(uuidv7());
}

export function createVanId(): VanId {
  return parseVanIdOrThrow(uuidv7());
}

export function createRentId(): RentId {
  return parseRentIdOrThrow(uuidv7());
}

export function createReviewId(): ReviewId {
  return parseReviewIdOrThrow(uuidv7());
}

export function createTransactionId(): TransactionId {
  return parseTransactionIdOrThrow(uuidv7());
}
