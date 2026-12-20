import type { List, Maybe, Prettify } from "~/types";
import type { UserId } from "~/types/ids";
import type { LIMITS } from "./pagination-constants";

export type Direction = "forward" | "backward";

export type SortOption = "newest" | "oldest" | "highest" | "lowest";

/** Drizzle order direction (`RelationsOrderDirection`). */
export type QueryOrder = "asc" | "desc";

export interface PaginationMetadata {
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface Items<T> {
  items: List<T>;
}

/** Loader / toolbar: items may be null, undefined, or empty. */
export type InitialPaginationProps<T> = Prettify<
  Items<T> & {
    paginationMetadata: PaginationMetadata;
  }
>;

/** After empty check: at least one item (cursor page). */
export type PaginationProps<T> = Prettify<{
  items: [T, ...T[]];
  paginationMetadata: PaginationMetadata;
}>;

export interface CursorMetadata<Id extends string = string> {
  cursorId: Maybe<Id>;
  orderBy: { id: QueryOrder };
  take: number;
}

export interface Limit {
  limit: number;
}

export type Limits = (typeof LIMITS)[number];

export type BasePaginationParams<Id extends string = string> = Prettify<
  Limit & {
    cursor: Id | undefined;
    direction?: Direction;
  }
>;

export type ToPaginationParams<T, Id extends string = string> = Prettify<
  Items<T> & BasePaginationParams<Id>
>;

export type PaginationParams<Id extends string = string> = Prettify<
  BasePaginationParams<Id> &
    Partial<SortObject> & {
      userId: UserId;
    }
>;

export interface SortObject {
  sort: SortOption;
}
