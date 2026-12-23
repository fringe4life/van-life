import { ViewTransition } from "react";
import { css } from "styled-system/css/css";
import { cx } from "styled-system/css/cx";
import { viewTransition } from "styled-system/css/view-transition";
import { cq, grid } from "styled-system/patterns";
import { listImagePriorityProps } from "~/components/image/list-image-priority-props";
import { ProgressiveImage } from "~/components/image/progressive-image";
import { CustomLink } from "~/components/links/custom-link";
import { scrollReveal } from "~/components/scroll-reveal-recipe";
import { Badge } from "~/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { viewTransitionShare } from "~/components/view-transition-share";
import { photoUrl } from "~/features/vans/photo-url";
import type { VanCardProps } from "~/features/vans/types";
import { isPendingVan } from "~/features/vans/types";
import { usePaginationSliceLock } from "~/pagination/components/pagination-page-epoch";
import { bgSkeleton } from "~/styles";
import { VanBadge } from "./van-badge";
import { vanCard } from "./van-card-recipe";
import { vanViewTransitionName } from "./van-view-transitions";

// gridMax fits two 300px tracks plus a 2rem gap. The 15rem filter rail
// starts at lg; once a card reaches 26rem its image track is fixed at 200px.
const CARD_SIZES = [
  "(min-width: 77rem) 200px",
  "(min-width: 64rem) calc(50vw - 15.5rem - 2px)",
  "(min-width: 55.5rem) 200px",
  "(min-width: calc(600px + 3.5rem)) calc(50vw - 4.75rem - 2px)",
  "(min-width: 27.5rem) 200px",
  "calc(100vw - 4.5rem - 2px)",
].join(", ");

const coverClass = css({
  aspectRatio: "square",
  borderRadius: "md",
  inlineSize: "full",
});

const enter = viewTransition({
  new: {
    "--slide-distance-y": "4rem",
    animationName: "fade-in, slide-in-y",
  },
});

const exit = viewTransition({
  old: {
    "--slide-distance-y": "4rem",
    animationName: "fade-out, slide-out-y",
  },
});

const VanCard = ({
  van,
  link,
  action,
  imageIndex = 0,
  linkCoversCard = true,
  priceTransitionName,
}: VanCardProps) => {
  const { type, name, photoKeys } = van;
  const pending = isPendingVan(van);
  const transitionId = pending ? van.clientKey : van.id;
  const listingChrome = pending ? undefined : van.listingChrome;
  const mutePagerEnterExit = usePaginationSliceLock();

  const [cover] = photoKeys;
  const thumbnail = cover && photoUrl(cover, 400);
  const priority = listImagePriorityProps(imageIndex);

  return (
    <ViewTransition
      {...viewTransitionShare}
      enter={{
        backward: "none",
        default: mutePagerEnterExit ? "none" : enter,
        forward: "none",
      }}
      exit={{
        backward: "none",
        default: mutePagerEnterExit ? "none" : exit,
        forward: "none",
      }}
      name={`card-${transitionId}`}
    >
      <div
        className={cx(
          cq({ name: "card" }),
          scrollReveal({ variant: "lift" }),
          css({
            contain: "content",
            // biome-ignore assist/source/noDuplicateClasses: css
            containIntrinsicSize: "auto 300px auto 200px",
            contentVisibility: "auto",
          })
        )}
      >
        <Card
          className={cx(
            vanCard({
              state: listingChrome,
            }),
            css({
              position: "relative",
            }),
            grid({
              "@card/md": { gap: "4" },
              gap: "0",
              gridTemplateAreas: {
                "@card/md": '"image details"',
                base: '"image" "details"',
              },
              gridTemplateColumns: {
                "@card/md": "200px minmax(0, 1fr)",
              },
            })
          )}
        >
          <CardHeader
            className={css({
              gridArea: "image",
              position: "relative",
            })}
          >
            {pending ? null : <VanBadge van={van} />}
            <ViewTransition
              {...viewTransitionShare}
              name={vanViewTransitionName.image(transitionId)}
            >
              {thumbnail ? (
                <ProgressiveImage
                  alt={name}
                  className={coverClass}
                  height="400"
                  key={thumbnail}
                  sizes={
                    priority.loading === "lazy"
                      ? `auto, ${CARD_SIZES}`
                      : CARD_SIZES
                  }
                  src={thumbnail}
                  srcSet={`${thumbnail} 400w, ${photoUrl(cover)} 1000w`}
                  width="400"
                  {...priority}
                />
              ) : (
                <div
                  aria-hidden="true"
                  className={cx(coverClass, bgSkeleton)}
                />
              )}
            </ViewTransition>
          </CardHeader>

          <CardContent
            className={grid({
              alignContent: "center",
              gap: "0",
              gridArea: "details",
              gridTemplateAreas: '"title" "action" "type"',
              minInlineSize: "0",
            })}
          >
            <CardTitle
              className={css({
                fontSize: "2xl",
                gridArea: "title",
              })}
            >
              <CustomLink title={name} to={link}>
                <ViewTransition
                  {...viewTransitionShare}
                  name={vanViewTransitionName.title(transitionId)}
                >
                  <span>{name}</span>
                </ViewTransition>

                <span
                  className={
                    linkCoversCard
                      ? css({
                          blockSize: "full",
                          inlineSize: "full",
                          inset: 0,
                          overflow: "hidden",
                          position: "absolute",
                        })
                      : undefined
                  }
                />
              </CustomLink>
            </CardTitle>
            <div
              className={css({
                gridArea: "action",
                justifySelf: "end",
                maxInlineSize: "full",
                minInlineSize: "0",
                position: "relative",
                textAlign: "end",
                zIndex: "1",
              })}
            >
              {priceTransitionName ? (
                <ViewTransition
                  {...viewTransitionShare}
                  name={priceTransitionName}
                >
                  {action}
                </ViewTransition>
              ) : (
                action
              )}
            </div>
            <ViewTransition
              {...viewTransitionShare}
              name={vanViewTransitionName.type(transitionId)}
            >
              <Badge
                className={css({
                  gridArea: "type",
                  justifySelf: "start",
                  textTransform: "lowercase",
                })}
                variant={type}
              >
                {type}
              </Badge>
            </ViewTransition>
          </CardContent>
        </Card>
      </div>
    </ViewTransition>
  );
};

export { VanCard };
