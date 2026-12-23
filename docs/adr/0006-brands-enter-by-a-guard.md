---
status: accepted
---

# Brands enter by a guard

Entity ids, van slugs, and van photo keys are Valibot `brand()` markers. A value becomes `UserId`, `VanId`, `VanSlug`, `RentId`, `ReviewId`, `TransactionId`, or `PhotoKey` only by parsing a schema (or a mint that parses). Do not `as VanId` in production. Closed unions (van type/state, theme, sort, direction, limit) stay catalogs — they already exclude arbitrary `string`.

Parent: [#677](https://github.com/fringe4life/van-life/issues/677).

## Inventory

| Brand           | Schema                                                               | Guard                                                          | Mint / seam                                                                                                                                                                                                                                      |
| --------------- | -------------------------------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `UserId`        | [`user-id.ts`](../../app/dal/brand-schemas/user-id.ts)               | [`parseUserId`](../../app/dal/guards/user-id.ts)               | Better Auth `generateId` is format-only [`createId`](../../app/lib/id.server.ts); session [`parseUserIdOrThrow`](../../app/middleware/utils/get-user-with-headers.ts). FKs `hostId` / `renterId` / `userId`.                                     |
| `VanId`         | [`van-id.ts`](../../app/dal/brand-schemas/van-id.ts)                 | [`parseVanId`](../../app/dal/guards/van-id.ts)                 | [`createVanId`](../../app/lib/id.server.ts); list cursors                                                                                                                                                                                        |
| `VanSlug`       | [`van-slug.ts`](../../app/dal/brand-schemas/van-slug.ts)             | [`parseVanSlug`](../../app/dal/guards/van-slug.ts)             | [`getSlug`](../../app/utils/get-slug.ts); `:vanSlug` loaders → 404                                                                                                                                                                               |
| `RentId`        | [`rent-id.ts`](../../app/dal/brand-schemas/rent-id.ts)               | [`parseRentId`](../../app/dal/guards/rent-id.ts)               | [`createRentId`](../../app/lib/id.server.ts); `:rentId` → 404; rental cursors                                                                                                                                                                    |
| `ReviewId`      | [`review-id.ts`](../../app/dal/brand-schemas/review-id.ts)           | [`parseReviewId`](../../app/dal/guards/review-id.ts)           | [`createReviewId`](../../app/lib/id.server.ts); review cursors                                                                                                                                                                                   |
| `TransactionId` | [`transaction-id.ts`](../../app/dal/brand-schemas/transaction-id.ts) | [`parseTransactionId`](../../app/dal/guards/transaction-id.ts) | [`createTransactionId`](../../app/lib/id.server.ts); wallet/activity cursors                                                                                                                                                                     |
| `PhotoKey`      | [`photo-key.ts`](../../app/dal/brand-schemas/photo-key.ts)           | [`parsePhotoKey`](../../app/dal/guards/photo-key.ts)           | [`createPhotoKey`](../../app/lib/id.server.ts) at ingest; seed `parsePhotoKeyOrThrow`; photos action `key` field → "Photograph not found". Canonical 1000px key only; the `-400` thumbnail key stays a derived `string`. Column `van.photoKeys`. |
| `UUIDv7`        | [`uuid-v7.ts`](../../app/dal/brand-schemas/uuid-v7.ts)               | [`parseUuidV7`](../../app/dal/guards/uuid-v7.ts)               | Format receipt for `session` / `account` / `verification` PKs and Better Auth `generateId`. Not a DAL/route parameter.                                                                                                                           |

Shared format pipe: [`app/dal/uuid-v7.ts`](../../app/dal/uuid-v7.ts). Type aliases: [`app/types/ids.ts`](../../app/types/ids.ts). Columns: [`uuidv7Column<T>`](../../app/db/columns.ts) / `uuidv7PrimaryKey(name, mint)`.

Tests mint with [`app/test/branded-ids.ts`](../../app/test/branded-ids.ts) (`parseXOrThrow`). Zero-cast: [`brand-cast-ban.test.ts`](../../app/dal/guards/brand-cast-ban.test.ts).

## Seams

- **URL params:** `parseVanSlug` / `parseRentId`; undefined → `notFound` (404), not 400.
- **nuqs:** [`parseAsUuidBrand`](../../app/pagination/parse-as-uuid-brand.ts) factory; per-list parsers in [`parsers.ts`](../../app/pagination/parsers.ts). Sort/direction/limit stay `parseAsStringLiteral` / `parseAsNumberLiteral`. Absent/malformed cursor is `null` (no empty-string default). Shared pager widgets validate v7 as unbranded `string`.
- **Pending host cards:** [`VanCard`](../../app/features/vans/components/van-card.tsx) takes [`HostVanListItem`](../../app/features/vans/types.ts). Pending `slug` is a real `getSlug` mint; pending `id` stays `clientKey` (not `VanId`). View-transition names use `clientKey` vs `van.id`. [`VanBadge`](../../app/features/vans/components/van-badge.tsx) is `VanWithChrome` only.
- **Photo routes:** the media Worker ([`serve-van-photo.ts`](../../workers/serve-van-photo.ts)) maps a `-400` thumbnail path back to its canonical key and runs `parsePhotoKey`; no second key regex.
- **Do not brand:** `VanType`, `VanState`, theme, sort, direction, limit, email, photo width (`400 | 1000`), thumbnail key, `/photos/…` URL.

## Considered Options

- One `UUIDv7` brand for every table: cheap, but DAL/route params cannot tell a van from a rent.
- Fake `UUIDv7` on pending cards: forces a mapper cast; pending is not a row.
- Brand closed unions: extra vocab and casts; exhaustiveness already works.

## Consequences

- Entity brands are not subtypes of each other (separate `brand("VanId")` pipes). Runtime regex is shared, so a wrong-entity parser can still succeed — types are the contract.
- Catalogs for van type/state live in [`app/db/van-catalog.ts`](../../app/db/van-catalog.ts) so [`van.ts`](../../app/db/schema/van.ts) does not import add-van Valibot.
