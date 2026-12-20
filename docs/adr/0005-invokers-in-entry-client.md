---
status: accepted
---

# Invokers polyfill only in `entry.client`

Import [`invokers-polyfill`](https://github.com/keithamus/invokers-polyfill) at the top of [`app/entry.client.tsx`](../../app/entry.client.tsx) only. Never from `root.tsx`, layouts, or nav components.

The package’s default entry runs `apply()` when `isSupported()` is false. On Cloudflare/Node, `HTMLButtonElement` is missing, so support looks false and `apply()` touches `document` → SSR crash. `entry.client` is the React Router slot that is browser-only and runs before `hydrateRoot`.

## Considered Options

- Import from a layout or the dialog consumer: pulls into the SSR graph.
- Wrap in `*.client.ts` only: also strips from SSR, but `entry.client` keeps listeners ready before hydrate.

## Consequences

- Keep lowercase `command` / `commandfor` and `type="button"` on invoker buttons.
- Supporting browsers get invokers before JS; the polyfill covers older ones after this module.
- Dialog hydration stays [0004](./0004-dialog-suppress-hydration.md) — the polyfill does not replace it.

**Revisit when:** Invoker Commands are Baseline everywhere we care about and the dependency can drop, or React ships typed `commandFor` / `onCommand` we want to adopt.

Tracking: [#674](https://github.com/fringe4life/van-life/issues/674).
