import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

export const users = sqliteTable("users", {
  id: integer("id").primaryKey({autoIncrement: true}),
  email: text("email").unique().notNull(),
  password: text("password").notNull(),
  created_at: text("timestamp").notNull().default(sql`CURRENT_TIMESTAMP`)
})
