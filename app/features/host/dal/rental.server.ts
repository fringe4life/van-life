import type { SQL } from "drizzle-orm";
import { and, asc, desc, eq, gt, isNull, lt } from "drizzle-orm";
import type { AppDb } from "~/db/client.server";
import { rent, van } from "~/db/schema/van";
import { vanSelectWithChrome } from "~/features/vans/dal/listing-chrome.server";
import type { BasePaginationParams } from "~/pagination/types";
import { getCursorMetadata } from "~/pagination/utils/get-cursor-metadata.server";
import type { RentId, UserId, VanSlug } from "~/types/ids";

/** Lean van lookup for rent creation — ownership + availability fields. */
export async function getVanForRentBySlug(db: AppDb, slug: VanSlug) {
  const [result] = await db
    .select({
      hostId: van.hostId,
      id: van.id,
      isRented: van.isRented,
      state: van.state,
    })
    .from(van)
    .where(eq(van.slug, slug))
    .limit(1);
  return result ?? null;
}

export async function getHostRentedVan(
  db: AppDb,
  rentId: RentId,
  renterId: UserId
) {
  const rows = await db
    .select({
      rent,
      van: vanSelectWithChrome(),
    })
    .from(rent)
    .innerJoin(van, eq(rent.vanId, van.id))
    .where(
      and(
        eq(rent.id, rentId),
        eq(rent.renterId, renterId),
        isNull(rent.rentedTo)
      )
    )
    .limit(1);

  const [row] = rows;
  if (!row) {
    return;
  }
  return { ...row.rent, van: row.van };
}

export async function getHostRentedVans(
  db: AppDb,
  renterId: UserId,
  { cursor, limit, direction }: BasePaginationParams<RentId>
) {
  const { cursorId, orderBy, take } = getCursorMetadata({
    cursor,
    direction,
    limit,
  });

  const conditions: SQL[] = [
    eq(rent.renterId, renterId),
    isNull(rent.rentedTo),
  ];

  if (cursorId) {
    conditions.push(
      orderBy.id === "desc" ? lt(rent.id, cursorId) : gt(rent.id, cursorId)
    );
  }

  const idOrder = orderBy.id === "desc" ? desc(rent.id) : asc(rent.id);

  const rows = await db
    .select({
      rent,
      van: vanSelectWithChrome(),
    })
    .from(rent)
    .innerJoin(van, eq(rent.vanId, van.id))
    .where(and(...conditions))
    .orderBy(idOrder)
    .limit(take);

  return rows.map((row) => ({ ...row.rent, van: row.van }));
}
