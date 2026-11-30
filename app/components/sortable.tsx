import { useQueryStates } from "nuqs";
import type { TransitionStartFunction } from "react";
import { startTransition as startReactTransition, ViewTransition } from "react";
import { css } from "styled-system/css/css";
import { cx } from "styled-system/css/cx";
import { viewTransition } from "styled-system/css/view-transition";
import { flex, grid } from "styled-system/patterns";
import { ItemList } from "~/components/item-list";
import { Button } from "~/components/ui/button";
import { tabularNums } from "~/components/ui/figures";
import { chromeViewTransitionName } from "~/components/view-transition-names";
import {
  DEFAULT_CURSOR,
  DEFAULT_DIRECTION,
} from "~/pagination/pagination-constants";
import { hostPaginationParsers } from "~/pagination/parsers";
import type { SortOption } from "~/pagination/types";
import type { Maybe } from "~/types";

interface SortableProps {
  /** Optional className for the container */
  className?: string;
  /** Number of items being sorted (for display) */
  itemCount: Maybe<number>;
  /** Optional transition starter from a route-level `useTransition()` */
  startTransition?: TransitionStartFunction;
  /** Title to display above the sort buttons */
  title: string;
}

const fadeSlideTransition = viewTransition("fadeSlide");

/**
 * Reusable sorting component that provides sort buttons and clear filters functionality
 * Uses nuqs for URL state management and integrates with the existing pagination system
 *
 * @example
 * ```tsx
 * <Sortable
 *   title="Reviews"
 *   itemCount={reviews.length}
 * />
 * ```
 */
const sortOptions = [
  { id: "Newest", value: "newest" as const },
  { id: "Oldest", value: "oldest" as const },
  { id: "Highest", value: "highest" as const },
  { id: "Lowest", value: "lowest" as const },
];

type SortOptionItem = (typeof sortOptions)[number];

const Sortable = ({
  title,
  itemCount,
  className,
  startTransition = startReactTransition,
}: SortableProps) => {
  // Use nuqs for client-side state management
  const [{ sort }, setSearchParams] = useQueryStates(hostPaginationParsers, {
    startTransition,
  });

  const handleSortChange = (sortOption: SortOption) => {
    startTransition(async () => {
      await setSearchParams({
        cursor: DEFAULT_CURSOR,
        direction: DEFAULT_DIRECTION,
        sort: sortOption,
      });
    });
  };

  const renderSortButtonProps = (item: SortOptionItem) => ({
    children: item.id,
    className: cx(
      css({
        cursor: "pointer",
        inlineSize: { base: "full", sm: "fit" },
        textAlign: { base: "center", sm: "left" },
      }),
      sort === item.value &&
        css({
          backgroundColor: "primary",
          color: "primary.foreground",
          fontWeight: "medium",
        })
    ),
    onClick: () => handleSortChange(item.value),
    variant: "ghost" as const,
  });

  if (!itemCount) {
    return <div />;
  }

  return (
    <div
      className={cx(
        flex({
          direction: { base: "column", sm: "row" },
          gap: 4,
          sm: {
            alignItems: "center",
            justifyContent: "space-between",
          },
        }),
        css({
          marginBlockEnd: 6,
          maxInlineSize: "100dvw",
        }),
        className
      )}
    >
      <ViewTransition
        default="none"
        name={chromeViewTransitionName.sortableTitle}
        share={fadeSlideTransition}
        update={fadeSlideTransition}
      >
        <h3
          className={css({
            color: "foreground",
            fontSize: "lg",
            fontWeight: "bold",
          })}
        >
          {title} (<span className={tabularNums}>{itemCount}</span>)
        </h3>
      </ViewTransition>

      <ItemList
        Component={Button}
        className={grid({
          alignItems: "center",
          columns: { base: 2, sm: 4 },
          gap: { base: 2, sm: 4 },
          gridAutoFlow: { sm: "column" },
          overflowX: "auto",
        })}
        items={sortOptions}
        renderProps={renderSortButtonProps}
      />
    </div>
  );
};

export { Sortable };
