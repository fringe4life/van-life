# Agent notes

Setup, database, and gates: [CONTRIBUTING.md](./CONTRIBUTING.md).

Read the ADR before touching its area; each one records a decision whose obvious "fix" is wrong.

| ADR                                                    | Read when                                                         | Why                                                                                                            |
| ------------------------------------------------------ | ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| [0001](./docs/adr/0001-custom-icons-over-packs.md)     | adding or changing an icon                                        | Packs and sprites block per-part CSS animation. Hand-author SVG.                                               |
| [0002](./docs/adr/0002-theme-cookie-and-light-dark.md) | touching theme, colour tokens, or `<html>`                        | The Worker must paint the right theme on first HTML. No `next-themes`, no bootstrap script.                    |
| [0003](./docs/adr/0003-system-font-stacks.md)          | touching fonts or typography                                      | Zero font bytes shipped. No `@font-face` or font packages.                                                     |
| [0004](./docs/adr/0004-dialog-suppress-hydration.md)   | touching `<dialog>` or a hydration warning on it                  | `suppressHydrationWarning` is correct. Renaming to `*.client` breaks SSR.                                      |
| [0005](./docs/adr/0005-invokers-in-entry-client.md)    | touching invoker buttons or the polyfill                          | The polyfill crashes SSR from anywhere but `entry.client`.                                                     |
| [0006](./docs/adr/0006-brands-enter-by-a-guard.md)     | handling an id, slug, or photo key, or a `VanId`-style type error | Brands come only from a guard, never `as VanId`. A cast hides the bug a guard turns into a 404 or field error. |

## Agent skills

Skills such as `/triage`, `/to-tickets` and `/to-spec` take these as context; the files hold the detail.

| Topic         | Summary                                            | Detail                                             |
| ------------- | -------------------------------------------------- | -------------------------------------------------- |
| Issue tracker | GitHub Issues on `fringe4life/van-life`, via `gh`  | [issue-tracker.md](./docs/agents/issue-tracker.md) |
| Triage labels | Default five names, no renames                     | [triage-labels.md](./docs/agents/triage-labels.md) |
| Domain docs   | Single-context: root `GLOSSARY.md` and `docs/adr/` | [domain.md](./docs/agents/domain.md)               |
