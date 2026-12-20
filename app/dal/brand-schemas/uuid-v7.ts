import type { InferOutput } from "valibot";
import { brandedUuidv7 } from "~/dal/uuid-v7";

/** Format receipt for Better Auth satellite PKs (session, account, verification). */
export const uuidv7Schema = brandedUuidv7("UUIDv7");

export type UUIDv7 = InferOutput<typeof uuidv7Schema>;
