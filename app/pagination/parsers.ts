import {
  createParser,
  parseAsNumberLiteral,
  parseAsString,
  parseAsStringLiteral,
} from "nuqs";
import { parseRentId } from "~/dal/guards/rent-id";
import { parseReviewId } from "~/dal/guards/review-id";
import { parseTransactionId } from "~/dal/guards/transaction-id";
import { parseVanId } from "~/dal/guards/van-id";
import { UUID_V7_REGEX } from "~/dal/uuid-v7";
import { NUQS_DEFAULT_OPTIONS } from "~/lib/nuqs-options";
import {
  DEFAULT_DIRECTION,
  DEFAULT_LIMIT,
  DEFAULT_SORT,
  DIRECTIONS,
  LIMITS,
  SORT_OPTIONS,
} from "~/pagination/pagination-constants";
import { parseAsUuidBrand } from "~/pagination/parse-as-uuid-brand";

export const limitParsers = {
  limit: parseAsNumberLiteral(LIMITS)
    .withDefault(DEFAULT_LIMIT)
    .withOptions(NUQS_DEFAULT_OPTIONS),
} as const;

const directionParser = parseAsStringLiteral(DIRECTIONS)
  .withDefault(DEFAULT_DIRECTION)
  .withOptions(NUQS_DEFAULT_OPTIONS);

const sortParser = parseAsStringLiteral(SORT_OPTIONS)
  .withDefault(DEFAULT_SORT)
  .withOptions(NUQS_DEFAULT_OPTIONS);

/** Public van list + host vans. */
export const vanIdCursorParser =
  parseAsUuidBrand(parseVanId).withOptions(NUQS_DEFAULT_OPTIONS);

const rentIdCursorParser =
  parseAsUuidBrand(parseRentId).withOptions(NUQS_DEFAULT_OPTIONS);

const reviewIdCursorParser =
  parseAsUuidBrand(parseReviewId).withOptions(NUQS_DEFAULT_OPTIONS);

const transactionIdCursorParser =
  parseAsUuidBrand(parseTransactionId).withOptions(NUQS_DEFAULT_OPTIONS);

/** Shared pager/search widgets: validate v7, leave the value unbranded. */
const uuidCursorStringParser = createParser<string>({
  parse: (value) => (UUID_V7_REGEX.test(value) ? value : null),
  serialize: (value) => value,
}).withOptions(NUQS_DEFAULT_OPTIONS);

export const cursorPaginationParsers = {
  cursor: uuidCursorStringParser,
  direction: directionParser,
} as const;

export const searchParser = {
  search: parseAsString.withDefault("").withOptions(NUQS_DEFAULT_OPTIONS),
} as const;

const hostPaginationShared = {
  direction: directionParser,
  ...limitParsers,
  sort: sortParser,
} as const;

export const hostVanPaginationParsers = {
  cursor: vanIdCursorParser,
  ...hostPaginationShared,
} as const;

export const hostRentPaginationParsers = {
  cursor: rentIdCursorParser,
  ...hostPaginationShared,
} as const;

export const hostReviewPaginationParsers = {
  cursor: reviewIdCursorParser,
  ...hostPaginationShared,
} as const;

export const hostTransactionPaginationParsers = {
  cursor: transactionIdCursorParser,
  ...hostPaginationShared,
} as const;

/** Host sort toolbar; cursor reset is `null`. VanId parser is format-identical. */
export const hostPaginationParsers = hostVanPaginationParsers;

export const searchUrlParsers = {
  ...searchParser,
  ...cursorPaginationParsers,
} as const;
