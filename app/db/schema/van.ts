import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  real,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";
import { uuidv7Column, uuidv7PrimaryKey } from "~/db/columns";
import { vanState, vanType } from "~/db/van-catalog";
import {
  createRentId,
  createReviewId,
  createTransactionId,
  createVanId,
} from "~/lib/id.server";
import type { PhotoKey, RentId, UserId, VanId, VanSlug } from "~/types/ids";
import { user } from "./auth";

function sqliteTextEnum<T extends string>(
  values: readonly [T, ...T[]]
): [T, ...T[]] {
  return [values[0], ...values.slice(1)];
}

export const van = sqliteTable(
  "van",
  {
    createdAt: integer("createdAt", { mode: "timestamp_ms" })
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .notNull(),
    description: text("description").notNull(),
    discount: integer("discount").default(0),
    hostId: uuidv7Column<UserId>("hostId")
      .notNull()
      .references(() => user.id),
    id: uuidv7PrimaryKey(createVanId),
    isRented: integer("isRented", { mode: "boolean" }).default(false).notNull(),
    name: text("name").notNull().unique(),
    photoKeys: text("photoKeys", { mode: "json" })
      .$type<PhotoKey[]>()
      .notNull(),
    price: integer("price").notNull(),
    slug: text("slug").notNull().unique().$type<VanSlug>(),
    state: text("state", {
      enum: sqliteTextEnum(vanState.values),
    }).default("AVAILABLE"),
    type: text("type", { enum: sqliteTextEnum(vanType.values) }).notNull(),
  },
  (table) => [
    check(
      "Van_photoKeys_count",
      sql`json_type(${table.photoKeys}) = 'array' AND json_array_length(${table.photoKeys}) BETWEEN 1 AND 4`
    ),
    index("Van_hostId_id_idx").on(table.hostId, table.id),
    index("Van_type_id_idx").on(table.type, table.id),
  ]
);

export const rent = sqliteTable(
  "rent",
  {
    hostId: uuidv7Column<UserId>("hostId")
      .notNull()
      .references(() => user.id),
    id: uuidv7PrimaryKey(createRentId),
    rentedAt: integer("rentedAt", { mode: "timestamp_ms" })
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .notNull(),
    rentedTo: integer("rentedTo", { mode: "timestamp_ms" }),
    renterId: uuidv7Column<UserId>("renterId")
      .notNull()
      .references(() => user.id),
    vanId: uuidv7Column<VanId>("vanId")
      .notNull()
      .references(() => van.id),
  },
  (table) => [
    index("Rent_vanId_idx").on(table.vanId),
    index("Rent_hostId_idx").on(table.hostId),
    index("Rent_renterId_rentedTo_id_idx").on(
      table.renterId,
      table.rentedTo,
      table.id
    ),
  ]
);

export const review = sqliteTable(
  "review",
  {
    createdAt: integer("createdAt", { mode: "timestamp_ms" })
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .notNull(),
    id: uuidv7PrimaryKey(createReviewId),
    rating: integer("rating").notNull(),
    rentId: uuidv7Column<RentId>("rentId")
      .notNull()
      .references(() => rent.id),
    text: text("text").notNull(),
    updatedAt: integer("updatedAt", { mode: "timestamp_ms" })
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
    userId: uuidv7Column<UserId>("userId")
      .notNull()
      .references(() => user.id),
  },
  (table) => [
    index("Review_rentId_idx").on(table.rentId),
    index("Review_userId_idx").on(table.userId),
  ]
);

export const transaction = sqliteTable(
  "transaction",
  {
    amount: real("amount").notNull(),
    createdAt: integer("createdAt", { mode: "timestamp_ms" })
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .notNull(),
    description: text("description"),
    id: uuidv7PrimaryKey(createTransactionId),
    rentId: uuidv7Column<RentId>("rentId").references(() => rent.id),
    type: text("type", {
      enum: ["DEPOSIT", "WITHDRAW", "RENTAL_PAYMENT", "RENTAL_RETURN"],
    }).notNull(),
    userId: uuidv7Column<UserId>("userId")
      .notNull()
      .references(() => user.id),
  },
  (table) => [
    index("Transaction_userId_createdAt_idx").on(table.userId, table.createdAt),
    index("Transaction_userId_amount_idx").on(table.userId, table.amount),
    index("Transaction_userId_type_createdAt_idx").on(
      table.userId,
      table.type,
      table.createdAt
    ),
    index("Transaction_userId_type_amount_idx").on(
      table.userId,
      table.type,
      table.amount
    ),
  ]
);
