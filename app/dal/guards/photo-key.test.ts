import { describe, expect, it } from "bun:test";
import { parsePhotoKey } from "./photo-key";

const VAN = "01a29b28-5846-7674-9a44-fb46fca4bb52";

describe("parsePhotoKey", () => {
  it("accepts seed names and uploaded uuid names", () => {
    const seed = `vans/${VAN}/cover.avif`;
    const uploaded = `vans/${VAN}/019b4a2e-1c3d-7abc-8def-0123456789ab.avif`;
    expect(String(parsePhotoKey(seed))).toBe(seed);
    expect(String(parsePhotoKey(uploaded))).toBe(uploaded);
  });

  it("rejects thumbnails, missing van ids, and traversal", () => {
    expect(parsePhotoKey(`vans/${VAN}/cover-400.avif`)).toBeUndefined();
    expect(parsePhotoKey("vans/cover.avif")).toBeUndefined();
    expect(parsePhotoKey(`vans/${VAN}/../cover.avif`)).toBeUndefined();
    expect(parsePhotoKey(`vans/${VAN}/cover.png`)).toBeUndefined();
  });
});
