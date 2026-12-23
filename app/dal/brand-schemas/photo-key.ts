import type { InferOutput } from "valibot";
import { brand, pipe, regex, string } from "valibot";
import { UUID_V7_REGEX } from "~/dal/uuid-v7";

const VAN_ID_SEGMENT = UUID_V7_REGEX.source.slice(1, -1);
const NAME_SEGMENT = "[a-z0-9]+(?:-[a-z0-9]+)*";

/** Canonical 1000px R2 key `vans/{vanId}/{name}.avif`. A `-400` name is the derived thumbnail, never stored. */
const PHOTO_KEY_REGEX = new RegExp(
  `^vans/${VAN_ID_SEGMENT}/(?!${NAME_SEGMENT}-400\\.avif$)${NAME_SEGMENT}\\.avif$`,
  "u"
);

export const photoKeySchema = pipe(
  string(),
  regex(PHOTO_KEY_REGEX, "A canonical van photo key"),
  brand("PhotoKey")
);

export type PhotoKey = InferOutput<typeof photoKeySchema>;

const AVIF_SUFFIX = /\.avif$/u;

export function thumbnailKey(canonicalKey: PhotoKey): string {
  return canonicalKey.replace(AVIF_SUFFIX, "-400.avif");
}
