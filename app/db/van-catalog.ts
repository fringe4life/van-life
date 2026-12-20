import { VanState, VanType } from "~/db/enums";
import { defineCatalog } from "~/literals/catalog";

export const vanType = defineCatalog([
  VanType.SIMPLE,
  VanType.RUGGED,
  VanType.LUXURY,
] as const);

export const vanState = defineCatalog([
  VanState.AVAILABLE,
  VanState.IN_REPAIR,
  VanState.ON_SALE,
] as const);

export const VAN_TYPE_VALUES = vanType.values;
