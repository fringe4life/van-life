import type { LazyExoticComponent, ReactNode } from "react";
import { lazy, Suspense, use, ViewTransition } from "react";
import { browser } from "react-dom";
import { OutcomeState } from "~/components/outcome-state";
import type { CollectionOutcomeProps } from "~/components/types";
import { chromeViewTransitionName } from "~/components/view-transition-names";
import { viewTransitionPage } from "~/components/view-transition-share";
import type { MoneyTimelineData } from "~/features/host/utils/money-timeline";
import type { Maybe, Prettify } from "~/types";
import { getCollectionState } from "~/utils/errors/get-collection-state";
import { MoneyTimelineSkeleton } from "./money-timeline-skeleton";

type LazyMoneyTimelineProps = Prettify<
  CollectionOutcomeProps & {
    data: Maybe<MoneyTimelineData>;
    inflowLabel: string;
    outflowLabel: string;
  }
>;

interface MoneyTimelineChartProps {
  data: MoneyTimelineData;
  inflowLabel: string;
  outflowLabel: string;
}

type MoneyTimelineChart = LazyExoticComponent<
  (props: MoneyTimelineChartProps) => ReactNode
>;

/**
 * Host ComboChart is client-only. `import.meta.env.SSR` is compile-time, so the
 * Worker never `import()`s `@chartlite/react` (same idea as dollar-holler Prism).
 */
const MoneyTimelineComponent: MoneyTimelineChart | null = import.meta.env.SSR
  ? null
  : lazy(() => import("./money-timeline"));

const ClientMoneyTimeline = ({
  data,
  inflowLabel,
  outflowLabel,
}: MoneyTimelineChartProps) => {
  use(browser("host money timeline chart"));

  if (!MoneyTimelineComponent) {
    return <MoneyTimelineSkeleton />;
  }

  return (
    <MoneyTimelineComponent
      data={data}
      inflowLabel={inflowLabel}
      outflowLabel={outflowLabel}
    />
  );
};

/** Shared by both money routes; direction labels are the only difference. */
const LazyMoneyTimeline = ({
  data,
  emptyState,
  errorState,
  inflowLabel,
  noMatchState,
  noMatchWhen,
  outflowLabel,
}: LazyMoneyTimelineProps) => {
  const collectionState = getCollectionState(data?.buckets ?? null, {
    emptyState,
    errorState,
    noMatchState,
    noMatchWhen,
  });

  if (!collectionState.ok) {
    return (
      <ViewTransition
        {...viewTransitionPage}
        name={chromeViewTransitionName.hostChart}
      >
        {collectionState.config ? (
          <OutcomeState
            kind={collectionState.kind}
            {...collectionState.config}
          />
        ) : (
          <div aria-hidden="true" />
        )}
      </ViewTransition>
    );
  }

  if (!data) {
    return null;
  }

  return (
    <Suspense fallback={<MoneyTimelineSkeleton />}>
      <ClientMoneyTimeline
        data={data}
        inflowLabel={inflowLabel}
        outflowLabel={outflowLabel}
      />
    </Suspense>
  );
};

export { LazyMoneyTimeline };
