import { bindings, defineConfig } from "cf/config";

/**
 * Worker config for `@cloudflare/vite-plugin` v2 / `cf` / `varlock-cf deploy`.
 *
 * `cf workers types` infers `Env` from `worker.env` here (`VAN_PHOTOS`, `IMAGES`,
 * `DB`). Those names do not appear as identifiers in gitignored `.cloudflare/types`.
 *
 * D1 SQL migrations live in `app/db/migrations`. Pass that path on the CLI
 * (`cf d1 migrations apply … --dir app/db/migrations`); it is not expressible
 * on `bindings.d1()` the way Wrangler’s `migrations_dir` was.
 *
 * @see https://developers.cloudflare.com/cf/wrangler/migrate/#d1-migrations
 * @see https://github.com/fringe4life/van-life/issues/673 — tracking
 */
export default defineConfig({
  worker: {
    name: "van-life",
    compatibilityDate: "2026-09-30",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "./workers/app.ts",
    cache: {
      enabled: true,
    },
    observability: {
      enabled: true,
    },
    assets: {
      notFoundHandling: "single-page-application",
    },
    env: {
      VAN_PHOTOS: bindings.r2({ name: "van-life-photos" }),
      IMAGES: bindings.images(),
      DB: bindings.d1({
        name: "van-life",
        id: "72a2a3ad-7768-4a39-99de-ce609c8c79b8",
      }),
    },
  },
});
