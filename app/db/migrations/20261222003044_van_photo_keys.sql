-- Replace imageUrl with photoKeys. D1 applies each statement separately and
-- does not persist PRAGMA foreign_keys=OFF, so DROP van fails while rent
-- still references it. Dummy catalog data is dropped and restored by seed;
-- user rows stay.
DROP TABLE `transaction`;--> statement-breakpoint
DROP TABLE `review`;--> statement-breakpoint
DROP TABLE `rent`;--> statement-breakpoint
DROP TABLE `van`;--> statement-breakpoint
CREATE TABLE `van` (
	`createdAt` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`description` text NOT NULL,
	`discount` integer DEFAULT 0,
	`hostId` text(36) NOT NULL,
	`id` text(36) PRIMARY KEY,
	`isRented` integer DEFAULT false NOT NULL,
	`name` text NOT NULL UNIQUE,
	`photoKeys` text NOT NULL,
	`price` integer NOT NULL,
	`slug` text NOT NULL UNIQUE,
	`state` text DEFAULT 'AVAILABLE',
	`type` text NOT NULL,
	CONSTRAINT `fk_van_hostId_user_id_fk` FOREIGN KEY (`hostId`) REFERENCES `user`(`id`),
	CONSTRAINT "Van_photoKeys_count" CHECK(json_type("photoKeys") = 'array' AND json_array_length("photoKeys") BETWEEN 1 AND 4)
);
--> statement-breakpoint
CREATE INDEX `Van_hostId_id_idx` ON `van` (`hostId`,`id`);--> statement-breakpoint
CREATE INDEX `Van_type_id_idx` ON `van` (`type`,`id`);--> statement-breakpoint
CREATE TABLE `rent` (
	`hostId` text NOT NULL,
	`id` text PRIMARY KEY,
	`rentedAt` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`rentedTo` integer,
	`renterId` text NOT NULL,
	`vanId` text NOT NULL,
	CONSTRAINT `fk_rent_hostId_user_id_fk` FOREIGN KEY (`hostId`) REFERENCES `user`(`id`),
	CONSTRAINT `fk_rent_renterId_user_id_fk` FOREIGN KEY (`renterId`) REFERENCES `user`(`id`),
	CONSTRAINT `fk_rent_vanId_van_id_fk` FOREIGN KEY (`vanId`) REFERENCES `van`(`id`)
);
--> statement-breakpoint
CREATE INDEX `Rent_vanId_idx` ON `rent` (`vanId`);--> statement-breakpoint
CREATE INDEX `Rent_hostId_idx` ON `rent` (`hostId`);--> statement-breakpoint
CREATE INDEX `Rent_renterId_rentedTo_id_idx` ON `rent` (`renterId`,`rentedTo`,`id`);--> statement-breakpoint
CREATE TABLE `review` (
	`createdAt` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`id` text PRIMARY KEY,
	`rating` integer NOT NULL,
	`rentId` text NOT NULL,
	`text` text NOT NULL,
	`updatedAt` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`userId` text NOT NULL,
	CONSTRAINT `fk_review_rentId_rent_id_fk` FOREIGN KEY (`rentId`) REFERENCES `rent`(`id`),
	CONSTRAINT `fk_review_userId_user_id_fk` FOREIGN KEY (`userId`) REFERENCES `user`(`id`)
);
--> statement-breakpoint
CREATE INDEX `Review_rentId_idx` ON `review` (`rentId`);--> statement-breakpoint
CREATE INDEX `Review_userId_idx` ON `review` (`userId`);--> statement-breakpoint
CREATE TABLE `transaction` (
	`amount` real NOT NULL,
	`createdAt` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`description` text,
	`id` text PRIMARY KEY,
	`rentId` text,
	`type` text NOT NULL,
	`userId` text NOT NULL,
	CONSTRAINT `fk_transaction_rentId_rent_id_fk` FOREIGN KEY (`rentId`) REFERENCES `rent`(`id`),
	CONSTRAINT `fk_transaction_userId_user_id_fk` FOREIGN KEY (`userId`) REFERENCES `user`(`id`)
);
--> statement-breakpoint
CREATE INDEX `Transaction_userId_createdAt_idx` ON `transaction` (`userId`,`createdAt`);--> statement-breakpoint
CREATE INDEX `Transaction_userId_amount_idx` ON `transaction` (`userId`,`amount`);--> statement-breakpoint
CREATE INDEX `Transaction_userId_type_createdAt_idx` ON `transaction` (`userId`,`type`,`createdAt`);--> statement-breakpoint
CREATE INDEX `Transaction_userId_type_amount_idx` ON `transaction` (`userId`,`type`,`amount`);
