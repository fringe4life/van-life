import type { AppDb } from "~/db/client.server";
import { getVanBySlug } from "~/features/vans/dal/van.server";
import type { VanSlug } from "~/types/ids";
import { tryCatch } from "~/utils/errors/try-catch.server";

export function loadVanBySlug(db: AppDb, slug: VanSlug) {
  return tryCatch(() => getVanBySlug(db, slug));
}
