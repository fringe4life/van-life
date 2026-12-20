import type { AppDb } from "~/db/client.server";
import {
  getHostRentedVan,
  getHostRentedVans,
  getVanForRentBySlug,
} from "~/features/host/dal/rental.server";
import {
  executeRentVanTransaction,
  executeReturnVanTransaction,
} from "~/features/host/dal/rental-transaction.server";
import { getAccountSummary } from "~/features/host/dal/wallet-movement.server";
import { getCost } from "~/features/vans/utils/get-cost";
import { isVanRentable } from "~/features/vans/utils/van-state-helpers";
import type { BasePaginationParams } from "~/pagination/types";
import { toPagination } from "~/pagination/utils/to-pagination.server";
import type { RentId, UserId, VanSlug } from "~/types/ids";
import { caughtErrorToServiceResult } from "~/utils/errors/domain-error.server";
import { tryCatch } from "~/utils/errors/try-catch.server";
import { err, ok } from "~/utils/result";

export type HostRentedVan = NonNullable<
  Awaited<ReturnType<typeof getHostRentedVan>>
>;

export async function listActiveRentals(
  db: AppDb,
  renterId: UserId,
  { cursor, limit, direction }: BasePaginationParams<RentId>
) {
  const { data: vans } = await tryCatch(() =>
    getHostRentedVans(db, renterId, { cursor, direction, limit })
  );

  return toPagination({
    cursor,
    direction,
    items: vans,
    limit,
  });
}

export async function rentVan(db: AppDb, vanSlug: VanSlug, renterId: UserId) {
  const { data: van, error: lookupError } = await tryCatch(() =>
    getVanForRentBySlug(db, vanSlug)
  );

  if (lookupError) {
    return caughtErrorToServiceResult(
      lookupError,
      "Something went wrong try again later"
    );
  }

  if (!van) {
    return err({ kind: "not_found", message: "Van not found" });
  }

  if (van.hostId === renterId) {
    return err({
      kind: "forbidden",
      message: "You cannot rent your own van",
    });
  }

  if (!isVanRentable(van)) {
    return err({
      kind: "unavailable",
      message: "This van is not available to rent",
    });
  }

  const { data, error } = await tryCatch(() =>
    executeRentVanTransaction(db, {
      hostId: van.hostId,
      renterId,
      vanId: van.id,
    })
  );

  if (error || !data) {
    return caughtErrorToServiceResult(
      error,
      "Something went wrong try again later"
    );
  }

  return ok(data);
}

export async function loadReturnRentalContext(
  db: AppDb,
  rentId: RentId,
  userId: UserId
) {
  const [{ data: rent }, { data: money }] = await Promise.all([
    tryCatch(() => getHostRentedVan(db, rentId, userId)),
    tryCatch(() => getAccountSummary(db, userId)),
  ]);

  return { money, rent };
}

interface CompleteReturnRentalParams {
  money: number;
  rent: HostRentedVan;
  rentId: RentId;
  userId: UserId;
}
export async function completeReturnRental(
  db: AppDb,
  { rentId, userId, rent, money }: CompleteReturnRentalParams
) {
  const amountToPay = getCost(rent.rentedAt, new Date(), rent.van);

  if (money < amountToPay) {
    return err({
      kind: "insufficient_funds",
      message: "Cannot afford to return this rental",
    });
  }

  const { data, error } = await tryCatch(() =>
    executeReturnVanTransaction(db, rentId, userId, amountToPay, rent.van.id)
  );

  if (error || !data) {
    return caughtErrorToServiceResult(
      error,
      "Something went wrong try again later"
    );
  }

  return ok(data);
}
