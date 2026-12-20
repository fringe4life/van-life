---
status: accepted
---

# Custom icons over packs

Interactive glyphs are hand-authored SVG under [`app/components/icons`](../../app/components/icons). Packs (`lucide-react` and peers) are out of `package.json`. Packs ship static path nodes with no per-part `className`, so CSS that animates barbs, streaks, or wheels against ancestor state cannot target them. A legal or compliance requirement is the only reason to reintroduce a pack or an icon font.

## Considered Options

- Keep Lucide / Phosphor / Tabler / Heroicons for tree-shake: barrels still tax build parse; none expose animatable inner nodes.
- `unplugin-icons` / Iconify / SVGR from a sprite: `<use>` clones into a shadow tree where host selectors do not match, which kills per-part motion.
- SVGO / SVGR pipeline on generated path data: `preset-default` merges paths, flattens animation groups, and can rename classes the stylesheet keys on.

## Consequences

- Each glyph is a file we own; optical review at 16/18/24 is on us.
- Motion stays CSS on ancestor state (`:hover`, `:focus-visible`, `[data-pulse]`, …) via [`theme/conditions.ts`](../../theme/conditions.ts) and [`theme/keyframes.ts`](../../theme/keyframes.ts).
- Masks (`public/rv-mask.min.svg`, `public/cloud-5.svg`) stay files; they are not 24×24 UI glyphs.
- `IconShell` owns the stroke contract; callers own size.

**Revisit when:** a brand or legal source forces a third-party set, or motion no longer needs per-part classes (then a pack or sprite can earn its place).

Parent: [#413](https://github.com/fringe4life/van-life/issues/413). Tracking: [#674](https://github.com/fringe4life/van-life/issues/674).
