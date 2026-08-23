import { sign, verify } from "hono/jwt";

import type { UserRole } from "../types/index.js";

// sub: ユーザーID、role: 権限、exp: 有効期限（UNIXタイム秒）
export type JwtPayload = {
    sub: string;
    role: UserRole;
    exp: number;
};

const ONE_DAY_IN_SECONDS = 60 * 60 * 24;

function resolveJwtSecret(): string {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error("JWT_SECRET 環境変数が設定されていません");
    return secret;
}

export async function signJwt(userId: string, role: UserRole): Promise<string> {
    const expiresAt = Math.floor(Date.now() / 1000) + ONE_DAY_IN_SECONDS;
    return await sign({ sub: userId, role, exp: expiresAt }, resolveJwtSecret());
}

export async function verifyJwt(token: string): Promise<JwtPayload> {
    return (await verify(token, resolveJwtSecret(), "HS256")) as JwtPayload;
}
