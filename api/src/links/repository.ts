import { and, asc, desc, eq } from "drizzle-orm";

import { db } from "../../../database/index.js";
import { externalLinks, linkTags, partyPokemons } from "../../../database/schemas/index.js";

export async function findPublishedLinks() {
    return db
        .select()
        .from(externalLinks)
        .where(eq(externalLinks.status, "published"))
        .orderBy(desc(externalLinks.publishedAt));
}

export async function findPublishedLinkById(id: string) {
    return db.query.externalLinks.findFirst({
        where: and(eq(externalLinks.id, id), eq(externalLinks.status, "published")),
    });
}

export async function findPartyPokemonsByLinkId(linkId: string) {
    return db
        .select()
        .from(partyPokemons)
        .where(eq(partyPokemons.linkId, linkId))
        .orderBy(asc(partyPokemons.slot));
}

export async function findTagsByLinkId(linkId: string) {
    return db
        .select()
        .from(linkTags)
        .where(eq(linkTags.linkId, linkId))
        .orderBy(asc(linkTags.sortOrder));
}
