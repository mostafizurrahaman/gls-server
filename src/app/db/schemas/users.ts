import { varchar, pgEnum, pgTable } from "drizzle-orm/pg-core";
import { newId, timestamps } from "./utils/helpers";
import { relations } from "drizzle-orm";
import { heroSlidersTable } from "./hero-slider";

// define role enum:
export const roleEnum = pgEnum("role", ["user", "admin", "superadmin"]);
export const userStatusEnum = pgEnum("userStatus", [
  "active",
  "blocked",
  "pending",
]);

export const usersTable = pgTable("users", {
  id: varchar("id").primaryKey().$defaultFn(newId("USER", 6)),
  name: varchar({ length: 255 }).notNull(),
  email: varchar({ length: 255 }).notNull().unique(),
  profileUrl: varchar({ length: 255 }),
  role: roleEnum("role").default("user").notNull(),
  userStatus: userStatusEnum("user_status").notNull().default("pending"),
  password: varchar({ length: 255 }).notNull(),
  ...timestamps,
});

export type User = typeof usersTable.$inferSelect;
export type NewUser = typeof usersTable.$inferInsert;
export type UserRole = "user" | "admin" | "superadmin";
export type UserRoleEnum = typeof roleEnum;

export const userRelations = relations(usersTable, ({ many }) => {
  return {
    //user relation with sliders :
    createdSliders: many(heroSlidersTable),
  };
});
