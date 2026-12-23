import { describe, expect, it } from "bun:test";
import { VanState, VanType } from "~/db/enums";
import type { VanWithChrome } from "~/features/vans/types";
import {
  testPhotoKey,
  testUserId,
  testVanId,
  testVanSlug,
} from "~/test/branded-ids";
import { createVansListCardProps } from "./vans-list-card";

const van = {
  createdAt: new Date("2024-01-01T00:00:00Z"),
  description: "A fine van",
  discount: 0,
  hostId: testUserId("01900000-0000-7000-8000-000000000001"),
  id: testVanId("01900000-0000-7000-8000-000000000010"),
  photoKeys: [
    testPhotoKey("vans/01900000-0000-7000-8000-000000000010/cover.avif"),
  ],
  isRented: false,
  listingChrome: VanState.AVAILABLE,
  name: "Test Van",
  price: 80,
  slug: testVanSlug("test-van"),
  state: VanState.AVAILABLE,
  type: VanType.SIMPLE,
} satisfies VanWithChrome;

const queryState = {
  cursor: testVanId("01900000-0000-7000-8000-000000000099"),
  excludeInRepair: true,
  limit: 20,
  onlyOnSale: false,
  search: "explorer",
  types: ["SIMPLE"],
};

describe("createVansListCardProps", () => {
  it("builds card props with the current catalog query state", () => {
    const props = createVansListCardProps(van, 2, queryState);

    expect(props.imageIndex).toBe(2);
    expect(props.link).toContain("/vans/test-van?");
    expect(props.link).toContain("cursor=01900000-0000-7000-8000-000000000099");
    expect(props.link).toContain("limit=20");
    expect(props.link).toContain("types=SIMPLE");
    expect(props.link).toContain("excludeInRepair=true");
    expect(props.link).toContain("search=explorer");
    expect(props.van).toBe(van);
  });
});
