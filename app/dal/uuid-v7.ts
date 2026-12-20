import { brand, pipe, regex, string } from "valibot";

/** RFC 9562 UUID v7: version nibble `7`, RFC 4122 variant `8|9|a|b`. */
export const UUID_V7_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;

/** Unbranded v7 string. Entity schemas brand this pipe; they are not subtypes of each other. */
const uuidv7Format = pipe(
  string(),
  regex(UUID_V7_REGEX, "A valid UUID v7 string")
);

export function brandedUuidv7<const Name extends string>(name: Name) {
  return pipe(uuidv7Format, brand(name));
}
