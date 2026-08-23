import { OpenAPIHono, createRoute } from "@hono/zod-openapi";

import { authMiddleware, type AuthEnv } from "../shared/middlewares/auth.js";
import { fetchAuthenticatedUser, login, register } from "./service.js";
import {
    AuthErrorResponseSchema,
    AuthUserSchema,
    LoginBodySchema,
    LoginResponseSchema,
    MessageResponseSchema,
    RegisterBodySchema,
    RegisterResponseSchema,
} from "./types.js";

const registerRoute = createRoute({
    method: "post",
    path: "/register",
    tags: ["Auth"],
    request: {
        body: { content: { "application/json": { schema: RegisterBodySchema } }, required: true },
    },
    responses: {
        201: {
            content: { "application/json": { schema: RegisterResponseSchema } },
            description: "ユーザー登録成功",
        },
        409: {
            content: { "application/json": { schema: AuthErrorResponseSchema } },
            description: "メールアドレスが既に使用済み",
        },
    },
});

const loginRoute = createRoute({
    method: "post",
    path: "/login",
    tags: ["Auth"],
    request: {
        body: { content: { "application/json": { schema: LoginBodySchema } }, required: true },
    },
    responses: {
        200: {
            content: { "application/json": { schema: LoginResponseSchema } },
            description: "ログイン成功",
        },
        401: {
            content: { "application/json": { schema: AuthErrorResponseSchema } },
            description: "認証情報が無効",
        },
    },
});

const meRoute = createRoute({
    method: "get",
    path: "/me",
    tags: ["Auth"],
    security: [{ BearerAuth: [] }],
    responses: {
        200: {
            content: { "application/json": { schema: AuthUserSchema } },
            description: "認証済みユーザー情報",
        },
        401: {
            content: { "application/json": { schema: AuthErrorResponseSchema } },
            description: "未認証",
        },
    },
});

const logoutRoute = createRoute({
    method: "post",
    path: "/logout",
    tags: ["Auth"],
    security: [{ BearerAuth: [] }],
    responses: {
        200: {
            content: { "application/json": { schema: MessageResponseSchema } },
            description: "ログアウト成功（クライアント側でのトークン破棄を促す）",
        },
        401: {
            content: { "application/json": { schema: AuthErrorResponseSchema } },
            description: "未認証",
        },
    },
});

const authRoutes = new OpenAPIHono<AuthEnv>();

authRoutes.openapi(registerRoute, async (c) => {
    const body = c.req.valid("json");
    const user = await register(body);
    return c.json({ user }, 201);
});

authRoutes.openapi(loginRoute, async (c) => {
    const body = c.req.valid("json");
    const result = await login(body);
    return c.json(result, 200);
});

authRoutes.use("/me", authMiddleware);
authRoutes.openapi(meRoute, async (c) => {
    const { sub: userId } = c.get("authenticatedUser");
    const user = await fetchAuthenticatedUser(userId);
    return c.json(user, 200);
});

authRoutes.use("/logout", authMiddleware);
authRoutes.openapi(logoutRoute, (c) => {
    // JWT はステートレス。サーバー側での処理はなく、クライアント側でのトークン破棄でログアウトが完了する
    return c.json({ message: "ログアウトしました" }, 200);
});

export default authRoutes;
