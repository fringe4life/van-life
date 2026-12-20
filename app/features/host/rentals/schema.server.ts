import { object } from "valibot";
import { userIdSchema } from "~/dal/brand-schemas/user-id";
import { vanSlugSchema } from "~/dal/brand-schemas/van-slug";

/**
 * Schema for renting a van (vanSlug, renterId).
 * hostId is derived server-side from the van record.
 */
export const rentVanSchema = object({
  renterId: userIdSchema,
  vanSlug: vanSlugSchema,
});
