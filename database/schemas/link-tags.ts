import { integer, pgTable, uuid, varchar } from "drizzle-orm/pg-core";

import { externalLinks } from "./external-links.js";

export const linkTags = pgTable("link_tags", {
    // prettier-ignore
    linkId: uuid("link_id").references(() => externalLinks.id).notNull(),
    tag: varchar("tag", { length: 100 }).notNull(),
    sortOrder: integer("sort_order").notNull(),
});

export type LinkTag = typeof linkTags.$inferSelect;
export type NewLinkTag = typeof linkTags.$inferInsert;
