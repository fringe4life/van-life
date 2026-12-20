import type { OrderByClause, SortConfig } from "~/lib/generic-sorting.server";
import { createGenericOrderBy } from "~/lib/generic-sorting.server";
import type {
  BasePaginationParams,
  CursorMetadata,
  SortObject,
} from "~/pagination/types";
import type { Prettify } from "~/types";
import { getCursorMetadata } from "./get-cursor-metadata.server";
import { reverseSortOption } from "./reverse-sort-order";

type ResolveSortedCursorParams<Id extends string = string> = Prettify<
  BasePaginationParams<Id> & Partial<SortObject>
>;

interface ResolvedSortedCursor<Id extends string = string> {
  cursorId: CursorMetadata<Id>["cursorId"];
  orderBy: CursorMetadata<Id>["orderBy"];
  orderByClause: OrderByClause;
  take: number;
}

/**
 * Cursor metadata + direction-aware sort clause for sorted paginated queries.
 */
export function resolveSortedCursor<Id extends string = string>(
  {
    cursor,
    limit,
    direction = "forward",
    sort = "newest",
  }: ResolveSortedCursorParams<Id>,
  sortConfig: SortConfig
): ResolvedSortedCursor<Id> {
  const { cursorId, take } = getCursorMetadata({
    cursor,
    direction,
    limit,
  });

  const effectiveSort = reverseSortOption(sort, direction);
  const orderByClause = createGenericOrderBy(effectiveSort, sortConfig);
  const primaryDirection = Object.values(orderByClause)[0] ?? "desc";

  return {
    cursorId,
    orderBy: { id: primaryDirection },
    orderByClause,
    take,
  };
}
