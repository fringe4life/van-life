import { createParser } from "nuqs";

/** nuqs seam: malformed/absent cursor is `null`; serialize is identity. */
export function parseAsUuidBrand<T extends string>(
  parse: (value: string) => T | undefined
) {
  return createParser<T>({
    parse: (value) => parse(value) ?? null,
    serialize: (value) => value,
  });
}
