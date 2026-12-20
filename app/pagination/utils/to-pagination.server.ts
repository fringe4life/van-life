import type {
  InitialPaginationProps,
  ToPaginationParams,
} from "~/pagination/types";
import type { Id } from "~/types";
import { NO_PAGINATION, PAGINATION_METADATA } from "../pagination-constants";
/**
 * Generic pagination utility that processes database results and returns
 * the actual items with pagination metadata.
 *
 * @param items - The items from database query (can be T[], undefined, or null)
 * @param limit - The limit used for pagination
 * @param cursor - The cursor used for pagination (for hasPreviousPage calculation)
 * @param direction - The pagination direction ('forward' or 'backward')
 * @returns Object with items, hasNextPage, and hasPreviousPage
 */
export function toPagination<T extends Id, IdBrand extends string = string>({
  items,
  limit,
  cursor,
  direction = "forward",
}: ToPaginationParams<T, IdBrand>): InitialPaginationProps<T> {
  // If items is null, return as-is with no pagination
  if (!items) {
    return NO_PAGINATION;
  }

  // If there are no items, return the items and pagination metadata
  if (items.length === 0) {
    return { items, paginationMetadata: PAGINATION_METADATA };
  }

  // Check if there are more results (cursor pagination)
  const hasMoreResults = items.length > limit;
  // Remove the extra item if we took one more than the limit
  let actualItems = hasMoreResults ? items.slice(0, limit) : items;

  // hasNextPage and hasPreviousPage are based on the direction and the cursor
  const hasNextPage =
    direction === "forward" ? hasMoreResults : Boolean(cursor);
  const hasPreviousPage =
    direction === "forward" ? Boolean(cursor) : hasMoreResults;

  // For backward pagination, reverse the results since Prisma returns them in opposite order
  if (direction === "backward") {
    actualItems = actualItems.reverse();
  }

  return {
    items: actualItems,
    paginationMetadata: {
      hasNextPage,
      hasPreviousPage,
    },
  };
}
