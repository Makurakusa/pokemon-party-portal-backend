import { NotFoundError } from "../shared/errors/index.js";
import {
    findPartyPokemonsByLinkId,
    findPublishedLinkById,
    findPublishedLinks,
    findTagsByLinkId,
} from "./repository.js";
import type { ExternalLinkDetailDto, ExternalLinkSummaryDto } from "./types.js";

function toExternalLinkSummaryDto(link: {
    id: string;
    title: string;
    url: string;
    thumbnailUrl: string | null;
    season: string;
    ruleId: number;
    finalRank: number | null;
    publishedAt: Date | null;
}): ExternalLinkSummaryDto {
    return {
        id: link.id,
        title: link.title,
        url: link.url,
        thumbnailUrl: link.thumbnailUrl,
        season: link.season,
        ruleId: link.ruleId,
        finalRank: link.finalRank,
        publishedAt: link.publishedAt?.toISOString() ?? null,
    };
}

export async function fetchPublishedLinks(): Promise<ExternalLinkSummaryDto[]> {
    const links = await findPublishedLinks();
    return links.map(toExternalLinkSummaryDto);
}

export async function fetchPublishedLinkById(id: string): Promise<ExternalLinkDetailDto> {
    const link = await findPublishedLinkById(id);
    if (!link) {
        throw new NotFoundError("リンクが見つかりません");
    }

    const [pokemonList, tagList] = await Promise.all([
        findPartyPokemonsByLinkId(id),
        findTagsByLinkId(id),
    ]);

    return {
        ...toExternalLinkSummaryDto(link),
        partyPokemons: pokemonList.map((p) => ({
            id: p.id,
            slot: p.slot,
            pokemonName: p.pokemonName,
            item: p.item ?? null,
            move: p.move ?? null,
            isKey: p.isKey,
        })),
        tags: tagList.map((t) => ({ tag: t.tag, sortOrder: t.sortOrder })),
    };
}
