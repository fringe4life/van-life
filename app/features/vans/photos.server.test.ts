import { describe, expect, it } from "bun:test";
import { thumbnailKey } from "~/dal/brand-schemas/photo-key";
import { testVanId } from "~/test/branded-ids";
import { ingestPhoto, PhotoError } from "./photos-ingest.server";

const VAN_ID = testVanId("01900000-0000-7000-8000-000000000010");
const KEY_PATTERN = new RegExp(`^vans/${VAN_ID}/[0-9a-f-]+\\.avif$`, "u");

const JPEG = Uint8Array.of(
  0xff,
  0xd8,
  0xff,
  0xe0,
  0x00,
  0x10,
  0x4a,
  0x46,
  0x49,
  0x46,
  0x00,
  0x01,
  0x01,
  0x00,
  0x00,
  0x01,
  0x00,
  0x01,
  0x00,
  0x00,
  0xff,
  0xd9
);

function fakeBindings(format = "image/jpeg") {
  const stored = new Map<string, Uint8Array>();
  const images = {
    info: () =>
      Promise.resolve({
        fileSize: JPEG.byteLength,
        format,
        height: 10,
        width: 10,
      }),
    input: () => ({
      transform() {
        return this;
      },
      output: () =>
        Promise.resolve({
          image: () => new Blob([new Uint8Array([1, 2, 3])]).stream(),
        }),
    }),
  } as unknown as ImagesBinding;
  const bucket = {
    delete: (keys: string[]) => {
      for (const key of keys) {
        stored.delete(key);
      }
      return Promise.resolve();
    },
    put: (key: string, _value: unknown) => {
      stored.set(key, new Uint8Array([1]));
      return Promise.resolve();
    },
  } as unknown as R2Bucket;
  return { bucket, images, stored };
}

describe("ingestPhoto", () => {
  it("stores both AVIF sizes and returns the canonical key", async () => {
    const { bucket, images, stored } = fakeBindings();
    const file = new File([JPEG], "cover.jpg", { type: "image/png" });
    const key = await ingestPhoto(file, VAN_ID, images, bucket);

    expect(key).toMatch(KEY_PATTERN);
    expect(stored.has(key)).toBe(true);
    expect(stored.has(thumbnailKey(key))).toBe(true);
  });

  it("rejects SVG bytes even when labeled jpeg", async () => {
    const { bucket, images } = fakeBindings();
    const file = new File(
      ["<svg xmlns='http://www.w3.org/2000/svg'></svg>"],
      "x.svg",
      {
        type: "image/jpeg",
      }
    );
    await expect(
      ingestPhoto(file, VAN_ID, images, bucket)
    ).rejects.toBeInstanceOf(PhotoError);
  });

  it("rejects files over 2 MiB", async () => {
    const { bucket, images } = fakeBindings();
    const file = new File([new Uint8Array(2 * 1024 * 1024 + 1)], "big.jpg", {
      type: "image/jpeg",
    });
    await expect(
      ingestPhoto(file, VAN_ID, images, bucket)
    ).rejects.toMatchObject({
      message: "Each photograph must be 2 MiB or smaller",
    });
  });

  it("rejects decode results that are not jpeg/png/webp", async () => {
    const { bucket, images } = fakeBindings("image/gif");
    const file = new File([JPEG], "cover.jpg", { type: "image/jpeg" });
    await expect(
      ingestPhoto(file, VAN_ID, images, bucket)
    ).rejects.toBeInstanceOf(PhotoError);
  });
});
