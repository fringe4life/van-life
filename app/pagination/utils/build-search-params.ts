import { createSerializer } from "nuqs/server";
// fallow-ignore-next-line -- shared pager serializes van list filters; vansParsers lives in features/vans
import { vansParsers } from "~/features/vans/parsers";
import { parseLimit } from "~/pagination/schema";
import type { List, Maybe, Prettify } from "~/types";
import type { VanId } from "~/types/ids";
import type { Limit } from "../types";

const serializeVanParams = createSerializer(vansParsers);

type VanSearchParams = Prettify<
  Limit & {
    cursor: VanId | null;
    excludeInRepair?: Maybe<boolean>;
    onlyOnSale?: Maybe<boolean>;
    search?: Maybe<string>;
    types?: List<string>;
  }
>;

type VanQueryParams = Record<string, string | number | string[] | boolean>;

function getOptionalVanFilterParams({
  types,
  excludeInRepair,
  onlyOnSale,
  search,
}: Pick<
  VanSearchParams,
  "types" | "excludeInRepair" | "onlyOnSale" | "search"
>): VanQueryParams {
  return {
    ...(types?.length ? { types } : {}),
    ...(excludeInRepair === true ? { excludeInRepair: true } : {}),
    ...(onlyOnSale === true ? { onlyOnSale: true } : {}),
    ...(search?.trim() ? { search: search.trim() } : {}),
  };
}

function buildVanQueryParams(params: VanSearchParams): VanQueryParams {
  return {
    ...(params.cursor ? { cursor: params.cursor } : {}),
    limit: parseLimit(params.limit),
    ...getOptionalVanFilterParams(params),
  };
}

function normalizeQueryString(query: string): string {
  if (query.startsWith("?")) {
    return query.slice(1);
  }
  return query;
}

function joinBaseUrl(baseUrl: string, query: string): string {
  if (!query) {
    return baseUrl;
  }
  return `${baseUrl}?${query}`;
}

/**
 * Builds query string for van routes (no leading `?`).
 */
export function buildVanQueryString(params: VanSearchParams): string {
  const queryString = serializeVanParams(buildVanQueryParams(params));
  return normalizeQueryString(queryString);
}

/**
 * Builds full URL with van route query string.
 */
export function buildVanUrl(
  params: VanSearchParams & { baseUrl: string }
): string {
  const { baseUrl, ...searchParams } = params;
  return joinBaseUrl(baseUrl, buildVanQueryString(searchParams));
}
