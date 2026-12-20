import type { AppDb } from "~/db/client.server";
import type { TransactionType } from "~/db/enums";
import { transaction } from "~/db/schema/van";
import type { UserId } from "~/types/ids";

export async function addMoney(
  db: AppDb,
  userId: UserId,
  amount: number,
  transactionType: TransactionType
) {
  const [created] = await db
    .insert(transaction)
    .values({
      amount,
      type: transactionType,
      userId,
    })
    .returning();
  return created;
}
