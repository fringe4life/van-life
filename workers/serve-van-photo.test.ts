import { describe, expect, it } from "bun:test";
import { serveVanPhoto } from "./serve-van-photo";

const VAN = "01a29b28-5846-7674-9a44-fb46fca4bb52";

const bucket = {
  get: () => Promise.resolve({ body: "avif", httpEtag: '"e"' }),
  head: () => Promise.resolve({ httpEtag: '"e"' }),
} as unknown as R2Bucket;

function status(path: string) {
  return serveVanPhoto(
    new Request(`https://van.life/photos/${path}`),
    bucket
  ).then((response) => response?.status);
}

describe("serveVanPhoto", () => {
  it("serves canonical and thumbnail keys", async () => {
    expect(await status(`vans/${VAN}/cover.avif`)).toBe(200);
    expect(await status(`vans/${VAN}/cover-400.avif`)).toBe(200);
  });

  it("answers HEAD from object metadata without a body", async () => {
    const response = await serveVanPhoto(
      new Request(`https://van.life/photos/vans/${VAN}/cover.avif`, {
        method: "HEAD",
      }),
      bucket
    );
    expect(response?.status).toBe(200);
    expect(response?.headers.get("ETag")).toBe('"e"');
  });

  it("404s keys outside the photo key shape", async () => {
    expect(await status("vans/cover.avif")).toBe(404);
    expect(await status(`vans/${VAN}/cover.png`)).toBe(404);
    expect(await status(`vans/${VAN}/cover-400-400.avif`)).toBe(404);
  });
});
