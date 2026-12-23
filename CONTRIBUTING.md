## Setup

Scripts live in [`package.json`](./package.json); Bun runs them. `bun install` runs `prepare` (Husky + `panda codegen`). If `@styled-system/*` imports fail, re-run `bunx panda codegen` ([DESIGN.md](./DESIGN.md)).

Environment: [`.env.schema`](./.env.schema) declares every name; override in `.env.local`. Non-test envs resolve secrets through Bitwarden (`.env.bitwarden`), so `dev`, `build`, and `typecheck` need network. Offline, `bunx tsc` checks types against the last generated types. Read env through `ENV` from `varlock/env`.

## Database (D1)

The app reads the Worker binding `env.DB`, not a connection string.

1. Create the database. Put its id on `DB` in [`cloudflare.config.ts`](./cloudflare.config.ts) **and** in the `db:migrate:*` / `db:optimize:*` scripts, which hardcode it.
2. `bun run db:generate`, then `bun run db:migrate:local`.
3. Sign up at least three users in the app, then `bun run db:seed:local`. The first three become hosts; seed refuses with fewer.

## Gates

Pre-commit runs [`lint-staged.config.ts`](./lint-staged.config.ts). CI: [`.github/workflows/README.md`](./.github/workflows/README.md). Deploy goes through `varlock-cf` (`deploy:*` scripts).

## Where the detail lives

Vocabulary: [`GLOSSARY.md`](./GLOSSARY.md). Styling: [`DESIGN.md`](./DESIGN.md). Decisions and why: [`docs/adr/`](./docs/adr).
