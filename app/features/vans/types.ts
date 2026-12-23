import type { VanModel } from "~/db/client.server";
import type { VanType } from "~/db/enums";
import { VanState } from "~/db/enums";
import type { Prettify } from "~/types";
import type { VanSlug } from "~/types/ids";

export interface VanFilters {
  excludeInRepair?: boolean;
  onlyOnSale?: boolean;
  types?: string[];
}

export const ListingChrome = {
  ...VanState,
  NEW: "NEW",
} as const;

export type ListingChrome = (typeof ListingChrome)[keyof typeof ListingChrome];

export type VanWithChrome = Prettify<
  VanModel & {
    listingChrome: ListingChrome;
  }
>;

export interface VanProps {
  van: VanWithChrome;
}

export interface PendingVan {
  clientKey: string;
  description: string;
  discount: number;
  id: string;
  name: string;
  photoKeys: [];
  price: number;
  slug: VanSlug;
  status: "pending";
  type: VanType;
}

export type HostVanListItem = VanWithChrome | PendingVan;

export type VanCardProps = Prettify<{
  action: React.ReactElement;
  imageIndex?: number;
  link: string;
  linkCoversCard?: boolean;
  priceTransitionName?: string;
  van: HostVanListItem;
}>;

export function isPendingVan(item: HostVanListItem): item is PendingVan {
  return "status" in item && item.status === "pending";
}

/** Only text fields may be echoed after failed submissions. */
export const VAN_ECHO_FIELDS = [
  "name",
  "price",
  "description",
  "type",
  "discount",
] as const satisfies ReadonlyArray<keyof VanModel>;

export const PHOTO_SLOTS = ["cover", "photo2", "photo3", "photo4"] as const;
export const VAN_FORM_FIELDS = [...VAN_ECHO_FIELDS, ...PHOTO_SLOTS] as const;

export type VanFormFieldKey = (typeof VAN_FORM_FIELDS)[number];

export type VanFormValues = {
  [K in (typeof VAN_ECHO_FIELDS)[number]]?: string;
};

export type VanFormFieldErrors = {
  [K in VanFormFieldKey]?: string;
};
