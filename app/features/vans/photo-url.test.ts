import { describe, expect, it } from "bun:test";
import { thumbnailKey } from "~/dal/brand-schemas/photo-key";
import { testPhotoKey } from "~/test/branded-ids";
import { photoUrl } from "./photo-url";

describe("photoUrl", () => {
  const key = testPhotoKey(
    "vans/01a29b28-5846-7674-9a44-fb46fca4bb52/cover.avif"
  );

  it("serves the canonical 1000px object by default", () => {
    expect(photoUrl(key)).toBe(`/photos/${key}`);
  });

  it("maps 400 to the derived thumbnail key", () => {
    expect(thumbnailKey(key)).toBe(
      "vans/01a29b28-5846-7674-9a44-fb46fca4bb52/cover-400.avif"
    );
    expect(photoUrl(key, 400)).toBe(
      "/photos/vans/01a29b28-5846-7674-9a44-fb46fca4bb52/cover-400.avif"
    );
  });
});
