---
status: accepted
---

# `suppressHydrationWarning` on native `<dialog>`

Native invokers / `showModal()` set the live `open` content attribute. React’s uncontrolled `<dialog>` has no `open` prop, so hydrate warns. Put `suppressHydrationWarning` on the `<dialog>` in [`app/components/ui/dialog`](../../app/components/ui/dialog) — React will not patch the mismatch, and the modal stays open. That is correct.

Do **not** rename the module to `*.client.tsx` to “fix” the warning. React Router `.client` strips the module from the server bundle and makes exports `undefined` on the server; it is not Next `"use client"`. SSR would omit the dialog, break invoker `commandfor` before JS, and remove progressive enhancement.

## Considered Options

- Controlled `open={false}` / strip the attribute from React: can leave the document blocked; JSX `open` is the non-modal path.
- Move dialog behind `*.client`: no SSR markup for the invoker to open.

## Consequences

- Uncontrolled dialog + invoker attributes stay the contract.
- Hydration warnings for browser-owned `open` are silenced at one level only.
- Close with `.close()` / invoker `command="close"`, never by fighting the attribute from React.

**Revisit when:** React ships first-class dialog / invoker props that make the attribute match VDOM without silencing.

Tracking: [#674](https://github.com/fringe4life/van-life/issues/674).
