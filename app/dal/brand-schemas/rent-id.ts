import type { InferOutput } from "valibot";
import { brandedUuidv7 } from "~/dal/uuid-v7";

export const rentIdSchema = brandedUuidv7("RentId");

export type RentId = InferOutput<typeof rentIdSchema>;
