import { describe, expect, it } from "bun:test";
import { testVanId } from "~/test/branded-ids";
import { hostPaginationParsers, vanIdCursorParser } from "./parsers";

const VAN_CURSOR = testVanId("01900000-0000-7000-8000-000000000010");

describe("nuqs pagination parsers", () => {
  it("parses allowlisted query literals", () => {
    expect(hostPaginationParsers.limit.parse("20")).toBe(20);
    expect(hostPaginationParsers.direction.parse("backward")).toBe("backward");
    expect(hostPaginationParsers.sort.parse("oldest")).toBe("oldest");
  });

  it("returns null for values outside the allowlist", () => {
    expect(hostPaginationParsers.limit.parse("99")).toBeNull();
    expect(hostPaginationParsers.direction.parse("sideways")).toBeNull();
    expect(hostPaginationParsers.sort.parse("price")).toBeNull();
  });

  it("treats malformed cursors as null", () => {
    expect(vanIdCursorParser.parse("abc123")).toBeNull();
    expect(vanIdCursorParser.parse("")).toBeNull();
    expect(vanIdCursorParser.parse(VAN_CURSOR)).toBe(VAN_CURSOR);
  });
});
