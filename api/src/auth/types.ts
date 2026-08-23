import { z } from "@hono/zod-openapi";

// --- リクエストスキーマ ---

export const RegisterBodySchema = z
    .object({
        name: z.string().min(1).max(255),
        email: z.string().email().max(255),
        password: z.string().min(8).max(100),
    })
    .openapi("RegisterBody");

export const LoginBodySchema = z
    .object({
        email: z.string().email(),
        password: z.string().min(1),
    })
    .openapi("LoginBody");

// --- レスポンススキーマ ---

export const AuthUserSchema = z
    .object({
        id: z.string().uuid(),
        name: z.string(),
        email: z.string().email(),
        role: z.enum(["user", "admin"]),
    })
    .openapi("AuthUser");

export const RegisterResponseSchema = z
    .object({ user: AuthUserSchema })
    .openapi("RegisterResponse");

export const LoginResponseSchema = z
    .object({
        token: z.string(),
        user: AuthUserSchema,
    })
    .openapi("LoginResponse");

export const MessageResponseSchema = z.object({ message: z.string() }).openapi("MessageResponse");

export const AuthErrorResponseSchema = z.object({ error: z.string() }).openapi("AuthErrorResponse");

// --- 型エクスポート ---

export type RegisterBody = z.infer<typeof RegisterBodySchema>;
export type LoginBody = z.infer<typeof LoginBodySchema>;
export type AuthUserDto = z.infer<typeof AuthUserSchema>;
export type LoginResponseDto = z.infer<typeof LoginResponseSchema>;
