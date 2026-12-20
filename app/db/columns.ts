import { text } from "drizzle-orm/sqlite-core";

/** Canonical string length of a hyphenated UUID (8-4-4-4-12). */
const UUID_V7_LENGTH = 36;

/** Branded UUID v7 text column (no default — Better Auth / callers supply id). */
export function uuidv7Column<T extends string>(name: string) {
  return text(name, { length: UUID_V7_LENGTH }).$type<T>();
}

/** Primary key with app-side UUID v7 default from the entity mint. */
export function uuidv7PrimaryKey<T extends string>(
  name: string,
  mint: () => T
) {
  return uuidv7Column<T>(name).primaryKey().$defaultFn(mint);
}
