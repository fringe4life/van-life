---
status: accepted
---

# System font stacks instead of webfonts

No `@font-face`, no font packages, no preload. Two role tokens in [`theme/tokens.ts`](../../theme/tokens.ts) are copied verbatim from [Modern Font Stacks](https://github.com/system-fonts/modern-font-stacks): `fonts.sans` (geometric humanist) for everything that is not money, `fonts.mono` (monospace code) for displayed money only. A production build ships zero font bytes.

| Token        | Stack                                                                                              | Role                                  |
| ------------ | -------------------------------------------------------------------------------------------------- | ------------------------------------- |
| `fonts.sans` | `Avenir, Montserrat, Corbel, "URW Gothic", source-sans-pro, sans-serif`                            | body / UI                             |
| `fonts.mono` | `ui-monospace, "Cascadia Code", "Source Code Pro", Menlo, Consolas, "DejaVu Sans Mono", monospace` | money (`displayPrice` / `figures.ts`) |

Evidence render: [`docs/lab/type-lab.html`](../lab/type-lab.html) (static file; serve repo root). Short roles stay in [`DESIGN.md`](../../DESIGN.md).

## Considered Options

- Bundle Inter / a Google pair via `next/font`-style loaders: adds download + swap CLS for a catalog that sells browsing, not brand type.
- One `system-ui` stack for everything: drops the geometric humanist / mono money split.
- Splice names into the Modern Font Stacks lists: changes which face wins per OS; pick another catalogue stack instead.

## Consequences

- Resolution diverges per OS by design.
- Weight coverage is platform-dependent; stick to `normal` / `medium` / `bold` for sans and `normal` / `bold` for money.
- No icon font (see [0001](./0001-custom-icons-over-packs.md)).
- No metric-matched `@font-face` until a download exists to correct.

**Revisit when:** a licensed brand face is required, or money needs a face the mono stack cannot approximate.

Parent: [#476](https://github.com/fringe4life/van-life/issues/476). Tracking: [#674](https://github.com/fringe4life/van-life/issues/674).
