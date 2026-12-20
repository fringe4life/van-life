import type { BasePaginationParams, CursorMetadata } from "~/pagination/types";

/**
 * Cursor metadata for queries whose primary ORDER BY is `id`.
 * Use cursorId with lt/gt on id + limit(take).
 * Sorted lists (date/amount/rating) must use a keyset tuple instead —
 * see createKeysetCursorPredicate + resolveSortedCursor.
 */
export const getCursorMetadata = <Id extends string>({
  cursor,
  limit,
  direction = "forward",
}: BasePaginationParams<Id>): CursorMetadata<Id> => {
  const normalisedCursor = cursor && cursor !== "" ? cursor : undefined;

  const orderBy: CursorMetadata<Id>["orderBy"] = {
    id: direction === "backward" ? "asc" : "desc",
  };

  const take = limit + 1;

  return {
    cursorId: normalisedCursor,
    orderBy,
    take,
  };
};
