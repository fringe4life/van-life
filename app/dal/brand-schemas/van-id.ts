import type { InferOutput } from "valibot";
import { brandedUuidv7 } from "~/dal/uuid-v7";

export const vanIdSchema = brandedUuidv7("VanId");

export type VanId = InferOutput<typeof vanIdSchema>;
