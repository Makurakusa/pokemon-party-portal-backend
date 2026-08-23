import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";

import { fetchPublishedLinkById, fetchPublishedLinks } from "./service.js";
import {
    ExternalLinkDetailSchema,
    LinksErrorResponseSchema,
    LinksListResponseSchema,
} from "./types.js";

const listLinksRoute = createRoute({
    method: "get",
    path: "/",
    tags: ["Links"],
    responses: {
        200: {
            content: { "application/json": { schema: LinksListResponseSchema } },
            description: "公開済み外部リンク一覧",
        },
    },
});

const getLinkRoute = createRoute({
    method: "get",
    path: "/{id}",
    tags: ["Links"],
    request: {
        params: z.object({ id: z.string().uuid() }),
    },
    responses: {
        200: {
            content: { "application/json": { schema: ExternalLinkDetailSchema } },
            description: "外部リンク詳細（パーティ・タグ含む）",
        },
        404: {
            content: { "application/json": { schema: LinksErrorResponseSchema } },
            description: "リンクが存在しない",
        },
    },
});

const linksRoutes = new OpenAPIHono();

linksRoutes.openapi(listLinksRoute, async (c) => {
    const links = await fetchPublishedLinks();
    return c.json({ links }, 200);
});

linksRoutes.openapi(getLinkRoute, async (c) => {
    const { id } = c.req.valid("param");
    const link = await fetchPublishedLinkById(id);
    return c.json(link, 200);
});

export default linksRoutes;
