import type { InferOutput } from "valibot";
import { brandedUuidv7 } from "~/dal/uuid-v7";

export const transactionIdSchema = brandedUuidv7("TransactionId");

export type TransactionId = InferOutput<typeof transactionIdSchema>;
