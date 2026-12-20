import type { RentId } from "~/dal/brand-schemas/rent-id";
import { rentIdSchema } from "~/dal/brand-schemas/rent-id";
import { parseBrand, parseBrandOrThrow } from "~/dal/guards/parse-brand";

export function parseRentId(value: string): RentId | undefined {
  return parseBrand(rentIdSchema, value);
}

export function parseRentIdOrThrow(value: string): RentId {
  return parseBrandOrThrow(rentIdSchema, value, "Invalid rental id");
}
