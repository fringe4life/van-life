import type { TransactionId } from "~/dal/brand-schemas/transaction-id";
import { transactionIdSchema } from "~/dal/brand-schemas/transaction-id";
import { parseBrand, parseBrandOrThrow } from "~/dal/guards/parse-brand";

export function parseTransactionId(value: string): TransactionId | undefined {
  return parseBrand(transactionIdSchema, value);
}

export function parseTransactionIdOrThrow(value: string): TransactionId {
  return parseBrandOrThrow(
    transactionIdSchema,
    value,
    "Invalid transaction id"
  );
}
