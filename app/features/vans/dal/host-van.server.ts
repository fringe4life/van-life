import type { SQL } from "drizzle-orm";
import { and, asc, desc, eq, gt, lt } from "drizzle-orm";
import type { AppDb } from "~/db/client.server";
import { van } from "~/db/schema/van";
import {
  listingChromeFromRow,
  vanSelectWithChrome,
} from "~/features/vans/dal/listing-chrome.server";
import type { BasePaginationParams } from "~/pagination/types";
import { getCursorMetadata } from "~/pagination/utils/get-cursor-metadata.server";
import type { PhotoKey, UserId, VanId, VanSlug } from "~/types/ids";

export async function getHostVanBySlug(
  db: AppDb,
  userId: UserId,
  vanSlug: VanSlug
) {
  const [result] = await db
    .select(vanSelectWithChrome())
    .from(van)
    .where(and(eq(van.hostId, userId), eq(van.slug, vanSlug)))
    .limit(1);
  return result ?? null;
}

export function getHostVans(
  db: AppDb,
  hostId: UserId,
  { cursor, limit, direction }: BasePaginationParams<VanId>
) {
  const { cursorId, orderBy, take } = getCursorMetadata({
    cursor,
    direction,
    limit,
  });

  const conditions: SQL[] = [eq(van.hostId, hostId)];

  if (cursorId) {
    conditions.push(
      orderBy.id === "desc" ? lt(van.id, cursorId) : gt(van.id, cursorId)
    );
  }

  const idOrder = orderBy.id === "desc" ? desc(van.id) : asc(van.id);

  return db
    .select(vanSelectWithChrome())
    .from(van)
    .where(and(...conditions))
    .orderBy(idOrder)
    .limit(take);
}

export async function setHostVanPhotoKeys(
  db: AppDb,
  hostId: UserId,
  vanId: VanId,
  photoKeys: PhotoKey[]
) {
  const [result] = await db
    .update(van)
    .set({ photoKeys })
    .where(and(eq(van.id, vanId), eq(van.hostId, hostId)))
    .returning();
  if (!result) {
    return null;
  }
  return {
    ...result,
    listingChrome: listingChromeFromRow(result.state, result.createdAt),
  };
}
