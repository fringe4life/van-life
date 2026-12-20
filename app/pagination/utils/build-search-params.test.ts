import { describe, expect, it } from "bun:test";
import { testVanId } from "~/test/branded-ids";
import { buildVanQueryString, buildVanUrl } from "./build-search-params";

const CURSOR = testVanId("01900000-0000-7000-8000-000000000010");

const baseParams = {
  cursor: CURSOR,
  limit: 20,
} as const;

describe("buildVanQueryString", () => {
  it("serializes required pagination params", () => {
    const query = buildVanQueryString(baseParams);

    expect(query).toContain("limit=20");
  });

  it("omits inactive optional filters", () => {
    const query = buildVanQueryString({
      ...baseParams,
      excludeInRepair: false,
      onlyOnSale: false,
      search: "   ",
      types: [],
    });

    expect(query).not.toContain("types=");
    expect(query).not.toContain("excludeInRepair=");
    expect(query).not.toContain("onlyOnSale=");
    expect(query).not.toContain("search=");
  });

  it("includes active optional filters", () => {
    const query = buildVanQueryString({
      ...baseParams,
      excludeInRepair: true,
      onlyOnSale: true,
      search: "  camper  ",
      types: ["SIMPLE", "RUGGED"],
    });

    expect(query).toContain("types=SIMPLE,RUGGED");
    expect(query).toContain("excludeInRepair=true");
    expect(query).toContain("onlyOnSale=true");
    expect(query).toContain("search=camper");
  });

  it("does not include a leading question mark", () => {
    expect(buildVanQueryString(baseParams).startsWith("?")).toBe(false);
  });
});

describe("buildVanUrl", () => {
  it("joins baseUrl with query string", () => {
    const url = buildVanUrl({
      ...baseParams,
      baseUrl: "/vans",
    });

    expect(url).toBe(`/vans?cursor=${CURSOR}&limit=20`);
  });

  it("returns baseUrl alone when query serializes empty", () => {
    const url = buildVanUrl({
      baseUrl: "/vans",
      cursor: null,
      limit: 10,
    });

    expect(url).toBe("/vans");
  });
});
