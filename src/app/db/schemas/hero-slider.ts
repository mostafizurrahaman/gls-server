import {
  pgTable,
  serial,
  varchar,
  text,
  boolean,
  integer,
  unique,
  index,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { usersTable } from "./users"; // <-- make sure you have this imported
import { timestamps } from "./utils/helpers";

export const heroSlidersTable = pgTable(
  "hero_sliders",
  {
    id: serial("id").primaryKey().notNull(),

    // slider properties:
    title: varchar("title", { length: 255 }).notNull(),
    subtitle: varchar("subtitle", { length: 255 }),
    buttonText: varchar("button_text", { length: 100 }),
    buttonUrl: varchar("button_url", { length: 255 }),
    imageUrl: text("image_url").notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    orderNumber: integer("order_number").notNull(),

    // relations with users :
    userId: varchar("user_id").references(() => usersTable.id, {
      onDelete: "set null",
    }),

    modifiedBy: varchar("modified_by").references(() => usersTable.id, {
      onDelete: "set null",
    }),

    ...timestamps,
  },
  (table) => ({
    // Unique constraint for active sliders only
    // This prevents duplicate order numbers for active sliders
    activeOrderUnique: unique("active_order_unique").on(table.orderNumber),

    // Indexes for performance
    orderNumberIdx: index("hero_sliders_order_number_idx").on(
      table.orderNumber
    ),
    isActiveIdx: index("hero_sliders_is_active_idx").on(table.isActive),
    orderActiveIdx: index("hero_sliders_order_active_idx").on(
      table.orderNumber,
      table.isActive
    ),
  })
);

export const heroSlidersRelations = relations(heroSlidersTable, ({ one }) => ({
  createdByUser: one(usersTable, {
    fields: [heroSlidersTable.userId],
    references: [usersTable.id],
  }),
  modifiedByUser: one(usersTable, {
    fields: [heroSlidersTable.modifiedBy],
    references: [usersTable.id],
  }),
}));
