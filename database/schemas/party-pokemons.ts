import { boolean, integer, pgTable, timestamp, uuid, varchar } from "drizzle-orm/pg-core";

import { externalLinks } from "./external-links.js";

export const partyPokemons = pgTable("party_pokemons", {
    id: uuid("id").primaryKey().defaultRandom(),
    // prettier-ignore
    linkId: uuid("link_id").references(() => externalLinks.id).notNull(),
    slot: integer("slot").notNull(),
    pokemonName: varchar("pokemon_name", { length: 100 }).notNull(),
    item: varchar("item", { length: 100 }),
    move: varchar("move", { length: 100 }),
    isKey: boolean("is_key").notNull().default(false),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type PartyPokemon = typeof partyPokemons.$inferSelect;
export type NewPartyPokemon = typeof partyPokemons.$inferInsert;
