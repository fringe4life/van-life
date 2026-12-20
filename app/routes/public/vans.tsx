import { useTransition } from "react";
import { data } from "react-router";
import { css } from "styled-system/css/css";
import { cx } from "styled-system/css/cx";
import { grid } from "styled-system/patterns";
import { RouteErrorBoundary } from "~/components/route-error-boundary";
import { SearchInput } from "~/components/search-input";
import {
  forwardDataHeaders,
  PUBLIC_SHORT_CACHE_HEADERS,
} from "~/constants/cache-headers";
import { VanFilters } from "~/features/vans/components/van-filters/van-filters";
import { VanHeader } from "~/features/vans/components/van-header";
import { VansList } from "~/features/vans/components/vans-list/vans-list";
import { dbContext } from "~/middleware/contexts/db";
import { SeoHead } from "~/seo/seo-head";
import type { Route } from "./+types/vans";

export const headers = forwardDataHeaders;

export const loader = async ({ request, context }: Route.LoaderArgs) => {
  /**
   * Workaround: `.server` module imported here rather than at module scope, because
   * a static import survives React Router's client export removal and then trips its
   * `.server` resolver, so the route's client bundle never loads.
   *
   * @remarks
   * Still required on `@react-router/dev@8.5.1` with `vite@8.3.5` in `vite serve`.
   * Drop when upstream ships a fix; re-verify this module returns 200 and the page
   * hydrates. Full note: `app/routes/host/rental-activity.tsx`.
   *
   * @see https://github.com/remix-run/react-router/issues/14997 — open
   * @see https://github.com/fringe4life/van-life/issues/402 — tracking
   */
  const { loadVanCatalog } = await import(
    "~/features/vans/services/catalog.server"
  );

  const db = context.get(dbContext);
  const loaderData = await loadVanCatalog(db, request);

  return data(loaderData, { headers: PUBLIC_SHORT_CACHE_HEADERS });
};

const Vans = ({
  loaderData: { items: vans, paginationMetadata, seo },
}: Route.ComponentProps) => {
  const [, startTransition] = useTransition();

  return (
    <section
      className={cx(
        grid({
          gap: "0",
        }),
        css({
          blockSize: "full",
          contain: "content",
          inlineSize: "full",
        })
      )}
    >
      <div
        className={cx(
          grid({
            gap: "6",
            gridTemplateAreas: {
              base: '"header" "filters" "results"',
              // biome-ignore assist/source/noDuplicateClasses: repeated filter area intentionally spans catalog rows
              lg: '"filters header" "filters results"',
            },
            gridTemplateRows: "min-content 1fr",
            lg: {
              alignItems: "start",
              gap: "8",
              gridTemplateColumns: "15rem minmax(0,1fr)",
            },
          }),
          css({
            minBlockSize: "0",
            minInlineSize: "0",
          })
        )}
      >
        <header
          className={cx(
            grid({
              gap: "6",
              lg: {
                gridArea: "header",
              },
            }),
            css({
              minInlineSize: "0",
            })
          )}
        >
          <VanHeader>Explore our van options</VanHeader>
          <SearchInput startTransition={startTransition} />
        </header>

        <div
          className={cx(
            grid({
              gridArea: "filters",
              lg: {
                alignSelf: "stretch",
                justifySelf: "stretch",
              },
            }),
            css({
              minInlineSize: "0",
            })
          )}
        >
          <VanFilters startTransition={startTransition} />
        </div>

        <div
          className={cx(
            grid({
              gridArea: "results",
            }),
            css({
              blockSize: "full",
              minBlockSize: "0",
              minInlineSize: "0",
            })
          )}
        >
          <SeoHead {...seo} />
          <VansList
            items={vans}
            paginationMetadata={paginationMetadata}
            startTransition={startTransition}
          />
        </div>
      </div>
    </section>
  );
};
export default Vans;

export const ErrorBoundary = ({ error }: Route.ErrorBoundaryProps) => (
  <RouteErrorBoundary error={error} />
);
