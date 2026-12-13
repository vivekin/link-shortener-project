import {
  index,
  integer,
  pgTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

export const linksTable = pgTable(
  "links",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    slug: varchar({ length: 32 }).notNull().unique(),
    url: text().notNull(),
    title: varchar({ length: 255 }),
    // Clerk user id (e.g. "user_...") of the link owner; Clerk remains the source of truth for identity.
    userId: varchar({ length: 255 }).notNull(),
    clickCount: integer().notNull().default(0),
    expiresAt: timestamp(),
    createdAt: timestamp().notNull().defaultNow(),
    updatedAt: timestamp()
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [index("links_user_id_idx").on(table.userId)],
);
