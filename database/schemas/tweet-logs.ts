import { pgEnum, pgTable, timestamp, uuid, varchar } from "drizzle-orm/pg-core";

import { externalLinks } from "./external-links.js";

export const tweetTypeEnum = pgEnum("tweet_type", ["auto", "manual"]);

export const tweetLogs = pgTable("tweet_logs", {
    id: uuid("id").primaryKey().defaultRandom(),
    // prettier-ignore
    linkId: uuid("link_id").references(() => externalLinks.id).notNull(),
    tweetId: varchar("tweet_id", { length: 100 }).notNull(),
    type: tweetTypeEnum("type").notNull(),
    tweetedAt: timestamp("tweeted_at").notNull(),
});

export type TweetLog = typeof tweetLogs.$inferSelect;
export type NewTweetLog = typeof tweetLogs.$inferInsert;
