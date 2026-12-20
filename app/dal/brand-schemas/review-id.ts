import type { InferOutput } from "valibot";
import { brandedUuidv7 } from "~/dal/uuid-v7";

export const reviewIdSchema = brandedUuidv7("ReviewId");

export type ReviewId = InferOutput<typeof reviewIdSchema>;
