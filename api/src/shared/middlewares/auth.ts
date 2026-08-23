import { createMiddleware } from "hono/factory";

import { UnauthorizedError } from "../errors/index.js";
import { verifyJwt, type JwtPayload } from "../utils/jwt.js";

// 認証済みユーザー情報を Context に持たせる環境型
export type AuthEnv = {
    Variables: {
        authenticatedUser: JwtPayload;
    };
};

// Authorization: Bearer <token> を検証し、ペイロードを Context にセットする
export const authMiddleware = createMiddleware<AuthEnv>(async (c, next) => {
    const authHeader = c.req.header("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
        throw new UnauthorizedError("認証が必要です");
    }

    const token = authHeader.slice("Bearer ".length);

    try {
        const payload = await verifyJwt(token);
        c.set("authenticatedUser", payload);
        await next();
    } catch {
        throw new UnauthorizedError("トークンが無効または期限切れです");
    }
});
