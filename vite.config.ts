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
