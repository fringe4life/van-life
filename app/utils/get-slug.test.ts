import { describe, expect, it } from "bun:test";
import { VAN_SLUG_REGEX } from "~/dal/brand-schemas/van-slug";
import { getSlug } from "./get-slug";

describe("getSlug", () => {
  it("mints slugs that match vanSlugSchema for add-van names", () => {
    const names = ["Beach Bum", "Modest Explorer", "Van99", "a"];

    for (const name of names) {
      const slug = getSlug(name);
      expect(VAN_SLUG_REGEX.test(slug)).toBe(true);
    }
  });
});
