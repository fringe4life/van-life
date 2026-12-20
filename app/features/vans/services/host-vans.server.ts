import type { InferOutput } from "valibot";
import type { AppDb } from "~/db/client.server";
import { getHostVans } from "~/features/vans/dal/host-van.server";
import { listingChromeFromRow } from "~/features/vans/dal/listing-chrome.server";
import { createVan } from "~/features/vans/dal/van.server";
import type { addVanSchema } from "~/features/vans/schema";
import { loadHostVanSearchParams } from "~/pagination/loaders.server";
import { toPagination } from "~/pagination/utils/to-pagination.server";
import type { UserId } from "~/types/ids";
import { tryCatch } from "~/utils/errors/try-catch.server";
import { getSlug } from "~/utils/get-slug";

type AddVanInput = InferOutput<typeof addVanSchema>;

export async function loadHostVansPage(
  db: AppDb,
  userId: UserId,
  request: Request
) {
  const { cursor, limit, direction } = loadHostVanSearchParams(request);
  const brandedCursor = cursor ?? undefined;

  const { data: vans } = await tryCatch(() =>
    getHostVans(db, userId, {
      cursor: brandedCursor,
      direction,
      limit,
    })
  );

  return toPagination({
    cursor: brandedCursor,
    direction,
    items: vans,
    limit,
  });
}

export function createHostVan(
  db: AppDb,
  userId: UserId,
  validated: AddVanInput
) {
  const resultWithHostId = {
    ...validated,
    discount: validated.discount,
    hostId: userId,
    slug: getSlug(validated.name),
    state: validated.state ?? null,
  };

  return tryCatch(async () => {
    const created = await createVan(db, resultWithHostId);
    return {
      ...created,
      listingChrome: listingChromeFromRow(created.state, created.createdAt),
    };
  });
}
