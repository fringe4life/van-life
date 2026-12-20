import type { SQL } from "drizzle-orm";
import { and, asc, count, desc, eq } from "drizzle-orm";
import type { AppDb } from "~/db/client.server";
import { user } from "~/db/schema/auth";
import { rent, review } from "~/db/schema/van";
import type { OrderByClause } from "~/lib/generic-sorting.server";
import { COMMON_SORT_CONFIGS } from "~/lib/generic-sorting.server";
import type { PaginationParams } from "~/pagination/types";
import { createKeysetCursorPredicate } from "~/pagination/utils/create-keyset-cursor.server";
import { resolveSortedCursor } from "~/pagination/utils/resolve-sorted-cursor.server";
import type { ReviewId, UserId } from "~/types/ids";

export interface HostReviewRatingCount {
  count: number;
  rating: number;
}

function mapReviewOrderBy(orderByClause: OrderByClause) {
  return Object.entries(orderByClause).map(([field, dir]) => {
    const col = field === "rating" ? review.rating : review.createdAt;
    return dir === "asc" ? asc(col) : desc(col);
  });
}

function hostReviewsWhere(userId: UserId) {
  return eq(rent.hostId, userId);
}

export async function getHostReviewsPaginated(
  db: AppDb,
  { userId, ...pagination }: PaginationParams<ReviewId>
) {
  const { cursorId, orderBy, take, orderByClause } = resolveSortedCursor(
    pagination,
    COMMON_SORT_CONFIGS.review
  );

  const conditions: SQL[] = [hostReviewsWhere(userId)];

  if (cursorId) {
    const [cursorRow] = await db
      .select({
        createdAt: review.createdAt,
        rating: review.rating,
      })
      .from(review)
      .where(eq(review.id, cursorId))
      .limit(1);

    if (cursorRow) {
      const sortField = Object.hasOwn(orderByClause, "rating")
        ? "rating"
        : "createdAt";
      const sortDirection = orderByClause[sortField] ?? "desc";
      conditions.push(
        createKeysetCursorPredicate({
          cursorId,
          idColumn: review.id,
          idDirection: orderBy.id,
          sortColumn: sortField === "rating" ? review.rating : review.createdAt,
          sortDirection,
          sortValue: cursorRow[sortField],
        })
      );
    }
  }

  const idOrder = orderBy.id === "desc" ? desc(review.id) : asc(review.id);
  const sortCols = mapReviewOrderBy(orderByClause);

  const rows = await db
    .select({
      createdAt: review.createdAt,
      id: review.id,
      rating: review.rating,
      rentId: review.rentId,
      text: review.text,
      updatedAt: review.updatedAt,
      userId: review.userId,
      userName: user.name,
    })
    .from(review)
    .innerJoin(rent, eq(review.rentId, rent.id))
    .innerJoin(user, eq(review.userId, user.id))
    .where(and(...conditions))
    .orderBy(...sortCols, idOrder)
    .limit(take);

  return rows.map((r) => ({
    ...r,
    user: { name: r.userName },
  }));
}

/**
 * Star histogram for host reviews: one row per rating the host received (≤5),
 * not one row per review. Ratings nobody gave are filled in by the presenter.
 */
export async function getHostReviewRatingCounts(
  db: AppDb,
  userId: UserId
): Promise<HostReviewRatingCount[]> {
  return await db
    .select({
      count: count().mapWith(Number),
      rating: review.rating,
    })
    .from(review)
    .innerJoin(rent, eq(review.rentId, rent.id))
    .where(hostReviewsWhere(userId))
    .groupBy(review.rating);
}
