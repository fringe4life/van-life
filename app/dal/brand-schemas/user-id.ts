import type { InferOutput } from "valibot";
import { brandedUuidv7 } from "~/dal/uuid-v7";

export const userIdSchema = brandedUuidv7("UserId");

export type UserId = InferOutput<typeof userIdSchema>;
