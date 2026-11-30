// fallow-ignore-file unused-file -- Vite resolve.alias / worker-empty-stubs plugin load this into the Worker graph; fallow does not follow alias strings.
/**
 * Workaround: `getBaseAdapter` dynamically imports `@better-auth/memory-adapter`
 * only when `database` is missing. This app always passes the Drizzle adapter.
 *
 * @remarks
 * Still required on `better-auth@1.7.28`. No upstream Better Auth issue yet.
 * Drop when Better Auth tree-shakes the memory-adapter fallback when `database`
 * is provided; re-verify `build/server` has no real memory-adapter chunk.
 *
 * @see https://github.com/fringe4life/van-life/issues/548 — tracking
 */
export const memoryAdapter = (): never => {
  throw new Error("Better Auth memory adapter is not shipped to the Worker");
};
