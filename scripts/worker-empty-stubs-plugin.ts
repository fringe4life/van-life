import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";

const stubFile = (file: string): string =>
  fileURLToPath(new URL(`./worker-empty-stubs/${file}`, import.meta.url));

const GENERATE_SCHEMA_STUB = readFileSync(
  stubFile("generate-drizzle-schema.ts"),
  "utf8"
);
const MEMORY_ADAPTER_STUB = readFileSync(stubFile("memory-adapter.ts"), "utf8");
const CHARTLITE_STUB = readFileSync(stubFile("chartlite.ts"), "utf8");

const posixId = (id: string): string =>
  id.split("?")[0]?.replaceAll("\\", "/") ?? id;

const isGenerateSchema = (id: string): boolean =>
  posixId(id).includes("generate-drizzle-schema") &&
  !posixId(id).includes("worker-empty-stubs");

const isMemoryAdapter = (id: string): boolean => {
  const path = posixId(id);
  return (
    path === "@better-auth/memory-adapter" ||
    (path.includes("/@better-auth/memory-adapter") &&
      !path.includes("worker-empty-stubs"))
  );
};

const isChartlite = (id: string): boolean => {
  const path = posixId(id);
  return (
    path === "@chartlite/react" ||
    path === "@chartlite/core" ||
    path.includes("/node_modules/@chartlite/")
  );
};

const RESOLVE_STUB_IDS =
  /generate-drizzle-schema|@better-auth\/memory-adapter|@chartlite\//u;
const LOAD_STUB_IDS = /generate-drizzle-schema|memory-adapter|chartlite/u;

/**
 * Stub unused Better Auth codegen and keep Chartlite off the Worker graph.
 *
 * Relative hashed imports skip string aliases (Rolldown `builtin:vite-alias`
 * does `find.replace(importee, replacement)` and leaves a `../` prefix —
 * rolldown#5417). `resolveId`/`load` on the resolved path is the same seam
 * as dollar-holler's Worker stubs.
 *
 * @see https://github.com/fringe4life/van-life/issues/548 — tracking
 */
export const workerEmptyStubs = (): Plugin => ({
  enforce: "pre",
  load: {
    filter: {
      id: LOAD_STUB_IDS,
    },
    handler(id: string) {
      const path = posixId(id);
      if (
        isGenerateSchema(path) ||
        path.endsWith("/generate-drizzle-schema.ts")
      ) {
        return GENERATE_SCHEMA_STUB;
      }
      if (isMemoryAdapter(path) || path.endsWith("/memory-adapter.ts")) {
        return MEMORY_ADAPTER_STUB;
      }
      if (
        path.endsWith("/chartlite.ts") &&
        path.includes("worker-empty-stubs")
      ) {
        return CHARTLITE_STUB;
      }
      return null;
    },
  },
  name: "worker-empty-stubs",
  resolveId: {
    filter: {
      id: RESOLVE_STUB_IDS,
    },
    handler(source: string, _importer: string | undefined, options) {
      const id = posixId(source);
      if (isMemoryAdapter(id)) {
        return stubFile("memory-adapter.ts");
      }
      if (isGenerateSchema(id)) {
        return stubFile("generate-drizzle-schema.ts");
      }
      if (options.ssr && isChartlite(id)) {
        return stubFile("chartlite.ts");
      }
      return null;
    },
  },
});
