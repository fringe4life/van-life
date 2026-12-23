import { describe, expect, it } from "bun:test";
import { file, Glob } from "bun";

const BRAND_CAST =
  /\bas (?:UserId|VanId|VanSlug|RentId|ReviewId|TransactionId|UUIDv7|PhotoKey)\b/u;

describe("branded ids", () => {
  it("does not use production `as Brand` casts in app/", async () => {
    const glob = new Glob("app/**/*.{ts,tsx}");
    const hits: string[] = [];

    for await (const path of glob.scan(".")) {
      if (path.includes(".test.")) {
        continue;
      }
      if (path.startsWith("app/test/")) {
        continue;
      }

      const text = await file(path).text();
      if (BRAND_CAST.test(text)) {
        hits.push(path);
      }
    }

    expect(hits).toEqual([]);
  });
});
