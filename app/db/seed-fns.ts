import type { AppDb, VanModel } from "~/db/client.server";
import type { D1HttpDb } from "~/db/d1-http.server";
import { VanState } from "~/db/enums";
import { rent, review, transaction, van } from "~/db/schema/van";
import type { Maybe } from "~/types";
import type { VanId } from "~/types/ids";

type SeedDb = AppDb | D1HttpDb;

/** D1 allows ~100 bound params per statement; chunk so multi-row inserts stay under that. */
const D1_MAX_BOUND_PARAMS = 100;

function chunkSizeForColumns(columnsPerRow: number) {
  return Math.max(1, Math.floor(D1_MAX_BOUND_PARAMS / columnsPerRow));
}

function* chunksOf<T>(rows: T[], columnsPerRow: number): Generator<T[]> {
  const size = chunkSizeForColumns(columnsPerRow);
  for (let i = 0; i < rows.length; i += size) {
    yield rows.slice(i, i + size);
  }
}

function getEndDate(rentedAt: Date) {
  return new Date(
    rentedAt.getFullYear(),
    rentedAt.getMonth(),
    rentedAt.getDate() + getRandomNumber(),
    rentedAt.getHours()
  );
}

/** Completed seed rents must not land after `now` — staggerDates can sit at Date.now(). */
function clampRentalEndToNow(rentedAt: Date, now = new Date()): Date {
  const endDate = getEndDate(rentedAt);
  return endDate.getTime() <= now.getTime() ? endDate : now;
}

/**
 * Keep a few vans occupied; rest of seed rents are history so charts have volume.
 *
 * Agent: `seed.ts` retries `while (vansRented.has(vanId))` with no attempt cap.
 * Hang iff that set covers every seed van (catalog length ≤ this number).
 * `HOST_COUNT` is users, not vans. `findRentableVan` is capped (100) and cannot hang.
 * Safe today because `vans.ts` is larger than this cap. Shrinking the catalog to
 * ≤ this, or raising this above catalog length, makes the hang reachable.
 * Then pick from remaining rentable ids and throw if empty — no unbounded retry.
 */
const MAX_ACTIVE_SEED_RENTS = 8;
const COMPLETED_RENT_PROBABILITY = 0.9;

function shouldCompleteRental(activeCount: number): boolean {
  if (activeCount >= MAX_ACTIVE_SEED_RENTS) {
    return true;
  }
  return Math.random() < COMPLETED_RENT_PROBABILITY;
}

function getRandomNumber(min = 3, max = 21) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function asUnixMs(value: Date | number): number {
  return value instanceof Date ? value.getTime() : value;
}

function getCost(
  rentedAt: Date | number,
  rentedTo: Date | number,
  price: number
) {
  const MillisecondsPerSecond = 1000;
  const SecondsPerMinute = 60;
  const MinutesPerHour = 60;
  const HoursPerDay = 24;
  const MillisecondsPerDay =
    MillisecondsPerSecond * SecondsPerMinute * MinutesPerHour * HoursPerDay;

  const daysDifferent = Math.ceil(
    (asUnixMs(rentedTo) - asUnixMs(rentedAt)) / MillisecondsPerDay
  );
  return price * daysDifferent;
}

function getRandomId<Id extends string>(ids: { id: Id }[]): Id {
  if (ids.length === 0) {
    throw new Error("No ids to get");
  }
  const randomIndex = Math.floor(Math.random() * ids.length);
  return ids[randomIndex].id;
}

function findRentableVan(
  vans: VanModel[],
  vanById: ReadonlyMap<VanId, VanModel>,
  excludedIds: ReadonlySet<VanId>
): VanId {
  const MaxAttempts = 100;
  const isUnavailable = (id: VanId) =>
    !isVanRentable(vanById.get(id)?.state) || excludedIds.has(id);

  let candidateId = getRandomId(vans);
  let attempts = 0;

  while (isUnavailable(candidateId) && attempts < MaxAttempts) {
    candidateId = getRandomId(vans);
    attempts += 1;
  }

  return candidateId;
}

function getRecentDate(monthsBack = 1): Date {
  const now = new Date();
  const start = new Date(
    now.getFullYear(),
    now.getMonth() - monthsBack,
    now.getDate()
  );
  const startMs = start.getTime();
  const endMs = now.getTime();
  const randomTime = startMs + Math.random() * (endMs - startMs);
  return new Date(randomTime);
}

async function clearTables(db: SeedDb) {
  await db.delete(transaction);
  await db.delete(review);
  await db.delete(rent);
  await db.delete(van);
}

function getVanState(): VanState {
  const states: VanState[] = [
    VanState.IN_REPAIR,
    VanState.ON_SALE,
    VanState.AVAILABLE,
  ];
  return states[Math.floor(Math.random() * states.length)];
}

function isVanRentable(state: Maybe<VanState>): boolean {
  return state !== VanState.IN_REPAIR;
}

function getRandomDiscount(min = 5, max = 100): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export {
  chunksOf,
  clampRentalEndToNow,
  clearTables,
  findRentableVan,
  getCost,
  getRandomDiscount,
  getRandomId,
  getRecentDate,
  getVanState,
  isVanRentable,
  shouldCompleteRental,
};
