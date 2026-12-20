import { createLoader } from "nuqs/server";
import {
  hostRentPaginationParsers,
  hostReviewPaginationParsers,
  hostTransactionPaginationParsers,
  hostVanPaginationParsers,
} from "~/pagination/parsers";

export const loadHostVanSearchParams = createLoader(hostVanPaginationParsers);

export const loadHostRentSearchParams = createLoader(hostRentPaginationParsers);
export const loadHostReviewSearchParams = createLoader(
  hostReviewPaginationParsers
);
export const loadHostTransactionSearchParams = createLoader(
  hostTransactionPaginationParsers
);
