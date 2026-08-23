import { pgTable, smallint, varchar } from "drizzle-orm/pg-core";

export const rules = pgTable("rules", {
    id: smallint("id").primaryKey(),
    code: varchar("code", { length: 50 }).notNull(),
    label: varchar("label", { length: 100 }).notNull(),
});

export type Rule = typeof rules.$inferSelect;
export type NewRule = typeof rules.$inferInsert;
