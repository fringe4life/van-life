# Seed van photos

These 1000 × 1000 AVIFs were generated outside the app using only the van type, name, and description from [`vans.ts`](../vans.ts). They are seed inputs for the R2 upload in [#714](https://github.com/fringe4life/van-life/issues/714), not public app assets. Use the van ID and photo ID for R2 keys; the filenames here only identify the seed inputs. The `*.avif` files are gitignored; clones get keys from `vans.ts` (`seedPhotos`) and objects already in the `van-life-photos` bucket.

Each seed van has a `<name>-cover.avif`, where `<name>` is lowercase and hyphenated with apostrophes removed (`nomads-haven` for Nomad's Haven). Modest Explorer and Luxury Van also have `-rear.avif` and `-interior.avif` shots referencing their respective covers. Their order is cover, rear, interior.

The `400/` directory mirrors those filenames with 400 × 400 AVIFs. Cards and thumbnails use the `-400.avif` R2 variants.

Local `bun run db:seed:local` reads files from this directory then `VAN_PHOTOS.put`. Remote seed uses `bunx cf r2 objects put`. If the AVIFs are missing, seed still writes D1 and skips the puts (R2 may already hold the objects). Re-upload from a machine that has the files when the bucket is empty.
