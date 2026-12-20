# Agent notes

Setup, commands, and gates: [CONTRIBUTING.md](./CONTRIBUTING.md).

Branded ids (`UserId`, `VanId`, `VanSlug`, `RentId`, `ReviewId`, `TransactionId`) enter only through a guard. Inventory and seams: [docs/adr/0006-brands-enter-by-a-guard.md](./docs/adr/0006-brands-enter-by-a-guard.md). Do not `as VanId` (or sibling brands) in `app/` production code. Closed unions stay catalogs.
