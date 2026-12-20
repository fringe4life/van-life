import { createLoader } from "nuqs/server";
import {
  hostRentPaginationParsers,
  hostReviewPaginationParsers,
  hostTransactionPaginationParsers,
  hostVanPaginationParsers,
} from "~/pagination/parsers";

export const loadHostVanSearchParams = createLoader(hostVanPaginationParsers);

// Dynamic `import()` in host routes (RR#14997 workaround) — fallow misses named bindings.
// fallow-ignore-next-line unused-export -- loaded via import("~/pagination/loaders.server") in rentals
export const loadHostRentSearchParams = createLoader(hostRentPaginationParsers);
// fallow-ignore-next-line unused-export -- loaded via import("~/pagination/loaders.server") in reviews
export const loadHostReviewSearchParams = createLoader(
  hostReviewPaginationParsers
);
// fallow-ignore-next-line unused-export -- loaded via import("~/pagination/loaders.server") in wallet/rental activity
export const loadHostTransactionSearchParams = createLoader(
  hostTransactionPaginationParsers
);
