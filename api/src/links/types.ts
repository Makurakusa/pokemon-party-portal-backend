import { z } from "@hono/zod-openapi";

export const PartyPokemonSchema = z
    .object({
        id: z.string().uuid(),
        slot: z.number().int().min(1).max(6),
        pokemonName: z.string(),
        item: z.string().nullable(),
        move: z.string().nullable(),
        isKey: z.boolean(),
    })
    .openapi("PartyPokemon");

export const LinkTagSchema = z
    .object({
        tag: z.string(),
        sortOrder: z.number().int(),
    })
    .openapi("LinkTag");

export const ExternalLinkSummarySchema = z
    .object({
        id: z.string().uuid(),
        title: z.string(),
        url: z.string().url(),
        thumbnailUrl: z.string().nullable(),
        season: z.string(),
        ruleId: z.number().int(),
        finalRank: z.number().int().nullable(),
        publishedAt: z.string().nullable(),
    })
    .openapi("ExternalLinkSummary");

export const ExternalLinkDetailSchema = ExternalLinkSummarySchema.extend({
    partyPokemons: z.array(PartyPokemonSchema),
    tags: z.array(LinkTagSchema),
}).openapi("ExternalLinkDetail");

export const LinksListResponseSchema = z
    .object({ links: z.array(ExternalLinkSummarySchema) })
    .openapi("LinksListResponse");

export const LinksErrorResponseSchema = z
    .object({ error: z.string() })
    .openapi("LinksErrorResponse");

export type ExternalLinkSummaryDto = z.infer<typeof ExternalLinkSummarySchema>;
export type ExternalLinkDetailDto = z.infer<typeof ExternalLinkDetailSchema>;
