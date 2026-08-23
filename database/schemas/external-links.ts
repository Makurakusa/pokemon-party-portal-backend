import {
    integer,
    pgEnum,
    pgTable,
    smallint,
    text,
    timestamp,
    uuid,
    varchar,
} from "drizzle-orm/pg-core";

import { rules } from "./rules.js";
import { users } from "./users.js";

export const linkStatusEnum = pgEnum("link_status", ["draft", "published"]);

export const externalLinks = pgTable("external_links", {
    id: uuid("id").primaryKey().defaultRandom(),
    // prettier-ignore
    applicantId: uuid("applicant_id").references(() => users.id).notNull(),
    title: varchar("title", { length: 255 }).notNull(),
    url: text("url").notNull(),
    thumbnailUrl: text("thumbnail_url"),
    season: varchar("season", { length: 50 }).notNull(),
    // prettier-ignore
    ruleId: smallint("rule_id").references(() => rules.id).notNull(),
    finalRank: integer("final_rank"),
    status: linkStatusEnum("status").notNull().default("draft"),
    publishedAt: timestamp("published_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type ExternalLink = typeof externalLinks.$inferSelect;
export type NewExternalLink = typeof externalLinks.$inferInsert;
