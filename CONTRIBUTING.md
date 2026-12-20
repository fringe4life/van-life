# Contributing

Setup, commands and gates. The [README](./README.md) is the front door; this file keeps only what a config, an ADR or a vendor doc does not say.

## Runtime

Bun drives install, scripts and tests. React Router framework mode + Vite; the Worker entry is [`workers/app.ts`](./workers/app.ts).

## Setup

`bun install` runs `prepare` (Husky + `panda codegen`). If `@styled-system/*` imports fail, re-run `bunx panda codegen` ([DESIGN.md](./DESIGN.md)).

Environment: [`.env.schema`](./.env.schema) declares every name. Use `.env.local` for overrides. Non-test envs may resolve secrets via Bitwarden (`.env.bitwarden`). Typed access: `ENV` from `varlock/env`. Runtime DB is the Worker D1 binding `env.DB`, not a connection string.

D1: create the database, set `id` on `DB` in [`cloudflare.config.ts`](./cloudflare.config.ts), then `bun run db:generate` and `bun run db:migrate:local`. Seed after you have users: `bun run db:seed:local`.

## Commands

Every script is in [`package.json`](./package.json). Common ones: `dev`, `build`, `preview`, `typecheck`, `test`, `check` / `fix`, `db:*`, `deploy:project` / `deploy:upload` / `deploy:versions`.

## Gates

Pre-commit ([`lint-staged.config.ts`](./lint-staged.config.ts)): Biome, React Doctor, typecheck, tests, fallow on staged TS; dedupe + audit when the lockfile moves; `readme:check` when README or CONTRIBUTING changes.

CI: [`.github/workflows/README.md`](./.github/workflows/README.md). Deploy: `varlock-cf` (`deploy:*` scripts).

## Where the detail lives

Vocabulary: [`CONTEXT.md`](./CONTEXT.md). Styling: [`DESIGN.md`](./DESIGN.md). Icons, theme, fonts, dialog hydration, invokers, branded ids: [`docs/adr/`](./docs/adr) ([ADR-0006](./docs/adr/0006-brands-enter-by-a-guard.md)).
