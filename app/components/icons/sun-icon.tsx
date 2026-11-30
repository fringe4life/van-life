import type { ReactElement } from "react";
import { css } from "styled-system/css/css";
import type { IconProps } from "./icon";
import { IconShell } from "./icon";

/*
 * Light. All eight rays are always drawn — four rays around a disc reads as a
 * crosshair, not a sun. The states then separate on hue and mass:
 *
 *   rest     currentColor outline
 *   hover    amber, disc lit, rays bloom (`icon-shine`)
 *   held     amber, disc lit, rays settled — a selected sun states its colour
 *            and stops. A spin inside a three-way segmented control would
 *            compete with the selection (#426).
 *            `_held`: the header trigger wears this glyph too, and a
 *            button holds a value without containing the radio that set it.
 *   dark     amber and lit at rest, because it is the way back out
 *
 * Rays run from r6.9 to r9.9 against a r4.6 disc, so the glyph fills the box
 * at nav size instead of floating in the middle of it.
 */

const sunRays = css({
  _dark: { color: "glyph.amber", scale: "1.06" },
  _foc: {
    animationDuration: "slowest",
    animationName: "icon-shine",
    animationTimingFunction: "spring",
    color: "glyph.amber",
  },
  _held: {
    color: "glyph.amber",
  },
  _hov: {
    animationDuration: "slowest",
    animationName: "icon-shine",
    animationTimingFunction: "spring",
    color: "glyph.amber",
  },
  color: "inherit",
  transformBox: "fill-box",
  transformOrigin: "center",
  transitionDuration: "normal",
  transitionProperty: "color",
  transitionTimingFunction: "spring",
});

const sunCore = css({
  _dark: { color: "glyph.amber", fillOpacity: 1 },
  _foc: { color: "glyph.amber", fillOpacity: 1 },
  _held: { color: "glyph.amber", fillOpacity: 1 },
  _hov: { color: "glyph.amber", fillOpacity: 1 },
  color: "inherit",
  fill: "currentColor",
  fillOpacity: 0,
  transitionDuration: "normal",
  transitionProperty: "fill-opacity,color",
  transitionTimingFunction: "air",
});

const SunIcon = ({ className, size, ...rest }: IconProps): ReactElement => (
  <IconShell className={className} size={size} {...rest}>
    <circle className={sunCore} cx="12" cy="12" r="4.6" />
    <g className={sunRays} strokeWidth={2}>
      <path d="M12 2.1v3" />
      <path d="M12 18.9v3" />
      <path d="M2.1 12h3" />
      <path d="M18.9 12h3" />
      <path d="m5.1 5.1 2.1 2.1" />
      <path d="M18.9 18.9l-2.1-2.1" />
      <path d="M18.9 5.1l-2.1 2.1" />
      <path d="M7.2 16.8l-2.1 2.1" />
    </g>
  </IconShell>
);

export { SunIcon };
