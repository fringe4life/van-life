// fallow-ignore-file unused-file -- Vite resolve.alias / worker-empty-stubs plugin load this into the Worker graph; fallow does not follow alias strings.
/**
 * Workaround: Better Auth drizzle-adapter `createSchema` is CLI codegen. It
 * dynamically imports this module (`node:fs` / `node:path`) even though the
 * Worker never calls it. Vite aliases the hashed generate-drizzle-schema chunk
 * here so workerd does not ship the generator.
 *
 * @remarks
 * Still required on `@better-auth/drizzle-adapter@1.7.28` with `better-auth@1.7.28`.
 * Drop when the adapter tree-shakes `createSchema` or ships a Worker entry
 * without `node:fs`; re-verify `build/server` has no generate-drizzle-schema /
 * `node:fs`.
 *
 * @see https://github.com/drizzle-team/drizzle-orm/issues/4301 — open
 * @see https://github.com/fringe4life/van-life/issues/548 — tracking
 */
export const generateDrizzleSchema = (): never => {
  throw new Error("Drizzle schema codegen is not shipped to the Worker");
};
