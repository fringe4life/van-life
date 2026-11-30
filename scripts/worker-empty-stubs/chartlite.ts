// fallow-ignore-file unused-file -- Vite SSR resolveId loads this so @chartlite stays off the Worker; fallow does not follow alias strings.
/**
 * SSR stand-in for `@chartlite/react` / `@chartlite/core`. Host money charts
 * hydrate on the client; ComboChart must not pull the plotter into workerd.
 */
export const ComboChart = (): null => null;
