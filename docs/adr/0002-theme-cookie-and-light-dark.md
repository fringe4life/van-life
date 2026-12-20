---
status: accepted
---

# Theme cookie and CSS `light-dark()`

Dark / light / system use a document cookie plus SSR `data-theme` on `<html>`, and semantic colours via CSS `light-dark()` in [`theme/semantic-tokens.ts`](../../theme/semantic-tokens.ts). First visit with no cookie follows `prefers-color-scheme` through `color-scheme: light dark` — no blocking bootstrap script in `entry.server`. Do not port `next-themes` (localStorage-only; Worker cannot paint the right class on first HTML).

| Piece              | Code                                                                                                                                 |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| Cookie + loader    | [`app/theme/theme-cookie.server.ts`](../../app/theme/theme-cookie.server.ts), root loader in [`app/root.tsx`](../../app/root.tsx)    |
| Document attribute | [`htmlThemeAttribute()`](../../app/theme/theme.ts) → `data-theme` only when light/dark is stored                                     |
| Client updates     | [`applyDocumentTheme()`](../../app/theme/theme.ts); toggle in [`theme-toggle.tsx`](../../app/navigation/components/theme-toggle.tsx) |

## Considered Options

- `next-themes` / `remix-themes` + blocking `<head>` script: works, but this app already ships `light-dark()` tokens; restoring stream inject is FOUC insurance we no longer need for system preference.
- Apply theme in `useEffect` on `document.documentElement`: paints wrong, then jumps — the flash.
- Class-only `_dark` without media: first visit without a cookie cannot follow the OS on the Worker.

## Consequences

- SSR HTML and hydrate VDOM match when a cookie exists; system preference needs no cookie.
- Do not restore `theme-bootstrap.server.ts` stream inject for new work.
- Toggle may use View Transition; that is local chrome, not a second theme source of truth.

**Revisit when:** a Client Hint is Baseline and we want Worker-side OS preference without `light-dark()`, or product needs more than light/dark/system.

Shipped: [#372](https://github.com/fringe4life/van-life/issues/372). Tracking: [#674](https://github.com/fringe4life/van-life/issues/674).
