import { readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import reactCompiler from "@acusti/vite-plugin-react-compiler";
import pandacss from "@pandacss/vite";
import { reactRouter } from "@react-router/dev/vite";
import { varlockCloudflareVitePlugin } from "@varlock/cloudflare-integration";
import { defineConfig } from "vite";
import { workerEmptyStubs } from "./scripts/worker-empty-stubs-plugin.ts";

const shouldAnalyze = process.env.VITE_ANALYZE === "true";

const clientOptimizeDepsInclude = ["valibot", "@chartlite/core"] as const;
const ssrOptimizeDepsInclude = ["valibot"] as const;

const require = createRequire(import.meta.url);

/** Absolute path to a Worker-only empty stub (Rolldown `resolve.alias`). */
const workerEmptyStub = (file: string): string =>
  fileURLToPath(
    new URL(`./scripts/worker-empty-stubs/${file}`, import.meta.url)
  );

const generateSchemaStub = workerEmptyStub("generate-drizzle-schema.ts");
const drizzleAdapterDist = dirname(
  dirname(require.resolve("@better-auth/drizzle-adapter/relations-v2"))
);
const generateSchemaAliases = readdirSync(drizzleAdapterDist)
  .filter((name) => name.startsWith("generate-drizzle-schema"))
  .map((name) => ({
    find: join(drizzleAdapterDist, name),
    replacement: generateSchemaStub,
  }));

export default defineConfig({
  build: {
    rolldownOptions: {
      // Vite 8: top-level resolve.alias is not always forwarded to Rolldown
      // (vitejs/vite#22377). Record form is what InputOptions.resolve.alias accepts.
      resolve: {
        alias: {
          "@better-auth/memory-adapter": workerEmptyStub("memory-adapter.ts"),
        },
      },
    },
    target: "esnext",
  },
  environments: {
    client: {
      build: {
        rolldownOptions: {
          output: {
            // One node_modules chunk compresses better than many shared lib
            // files. inlineChunks (Rolldown 1.5) cut requests but grew gzip.
            // @see https://github.com/fringe4life/van-life/issues/687
            codeSplitting: {
              groups: [{ name: "vendor", test: /node_modules/u }],
            },
          },
        },
      },
    },
  },
  devtools: {
    apply: shouldAnalyze ? "all" : "serve",
    build: {
      outDir: "build/devtools",
      withApp: shouldAnalyze,
    },
    environments: ["client", "ssr"],
  },
  optimizeDeps: {
    include: [...clientOptimizeDepsInclude],
  },
  plugins: [
    /**
     * Workaround: pin `@varlock/cloudflare-integration` (and `varlock`) to the
     * pkg.pr.new build of dmno-dev/varlock#1351. Released 1.6.5 injects Wrangler
     * `vars` / returns `undefined` from its Vite `config` hook, which
     * `@cloudflare/vite-plugin@2` Zod-rejects (`expected object` / unrecognized
     * `vars`). The PR detects plugin v2 and writes `worker.env` bindings instead.
     *
     * @remarks
     * Still required until that PR merges and a release lands on npm. Drop the
     * pkg.pr.new URLs and re-verify `bun run build`.
     *
     * @see https://github.com/dmno-dev/varlock/pull/1351 — open (fix in flight)
     * @see https://github.com/fringe4life/van-life/issues/673 — tracking
     */
    varlockCloudflareVitePlugin({ viteEnvironment: { name: "ssr" } }),
    pandacss({ transform: true }),
    /**
     * Workaround: Better Auth still ships unused `createSchema` / memory-adapter
     * dynamic imports into the Worker. Resolve them to local stubs before
     * Cloudflare rebundles SSR deps.
     *
     * @remarks
     * Still required on `@better-auth/drizzle-adapter@1.7.28` with `vite@8.4.0`.
     * Drop when those packages tree-shake unused adapters; re-verify `build/server`.
     *
     * @see https://github.com/drizzle-team/drizzle-orm/issues/4301 — open
     * @see https://github.com/fringe4life/van-life/issues/548 — tracking
     */
    workerEmptyStubs(),
    // React Router owns JSX/HMR — do not add @vitejs/plugin-react's react()
    reactRouter(),
    reactCompiler({
      compiler: { panicThreshold: "critical_errors", reportDiagnostics: true },
    }),
  ],
  resolve: {
    alias: [
      ...generateSchemaAliases,
      {
        // Match the whole specifier. Replacing only the filename leaves `../`
        // and Rolldown warns: rewrote to `..//absolute/stub` (UNLOADABLE).
        find: /(?:\.\.\/)*generate-drizzle-schema-[^/]+\.mjs$/u,
        replacement: generateSchemaStub,
      },
      {
        find: "@better-auth/memory-adapter",
        replacement: workerEmptyStub("memory-adapter.ts"),
      },
    ],
    tsconfigPaths: true,
  },
  server: {
    forwardConsole: true,
  },
  ssr: {
    /**
     * Force Vite to apply aliases before the Cloudflare plugin rebundles SSR
     * dependencies (Workers SSR docs; vite `ssr.noExternal`).
     */
    noExternal: [
      "@better-auth/drizzle-adapter",
      "@better-auth/memory-adapter",
      "@chartlite/core",
      "@chartlite/react",
    ],
    optimizeDeps: {
      include: [...ssrOptimizeDepsInclude],
    },
  },
});
