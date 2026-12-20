import type { SQL, SQLWrapper } from "drizzle-orm";
import { and, eq, gt, lt, or } from "drizzle-orm";
import type { QueryOrder } from "~/pagination/types";

/**
 * Exclusive keyset (tuple) seek: compare the primary sort value, then id.
 * Predicates must match ORDER BY sortCol dir, idCol dir.
 */
export function createKeysetCursorPredicate({
  cursorId,
  idColumn,
  idDirection,
  sortColumn,
  sortDirection,
  sortValue,
}: {
  cursorId: string; // branded ids are strings at runtime
  idColumn: SQLWrapper;
  idDirection: QueryOrder;
  sortColumn: SQLWrapper;
  sortDirection: QueryOrder;
  sortValue: unknown;
}): SQL {
  const pastSortValue =
    sortDirection === "desc"
      ? lt(sortColumn, sortValue)
      : gt(sortColumn, sortValue);
  const pastId =
    idDirection === "desc" ? lt(idColumn, cursorId) : gt(idColumn, cursorId);

  const predicate = or(pastSortValue, and(eq(sortColumn, sortValue), pastId));

  if (!predicate) {
    throw new Error("Failed to build keyset cursor predicate");
  }

  return predicate;
}
