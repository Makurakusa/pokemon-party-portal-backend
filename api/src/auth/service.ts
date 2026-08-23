import { ConflictError, NotFoundError, UnauthorizedError } from "../shared/errors/index.js";
import { signJwt } from "../shared/utils/jwt.js";
import { hashPassword, verifyPassword } from "../shared/utils/password.js";
import { findUserByEmail, findUserById, insertUser } from "./repository.js";
import type { AuthUserDto, LoginBody, LoginResponseDto, RegisterBody } from "./types.js";

function toAuthUserDto(user: {
    id: string;
    name: string;
    email: string;
    role: "user" | "admin";
}): AuthUserDto {
    return { id: user.id, name: user.name, email: user.email, role: user.role };
}

export async function register(body: RegisterBody): Promise<AuthUserDto> {
    const existingUser = await findUserByEmail(body.email);
    if (existingUser) {
        throw new ConflictError("このメールアドレスは既に使用されています");
    }

    const passwordHash = await hashPassword(body.password);
    const createdUser = await insertUser({
        name: body.name,
        email: body.email,
        passwordHash,
    });
    return toAuthUserDto(createdUser);
}

export async function login(body: LoginBody): Promise<LoginResponseDto> {
    // 存在確認とパスワード検証を同一メッセージで返すことで、メールアドレス列挙攻撃を防ぐ
    const user = await findUserByEmail(body.email);
    if (!user) {
        throw new UnauthorizedError("メールアドレスまたはパスワードが正しくありません");
    }

    const isPasswordValid = await verifyPassword(body.password, user.passwordHash);
    if (!isPasswordValid) {
        throw new UnauthorizedError("メールアドレスまたはパスワードが正しくありません");
    }

    const token = await signJwt(user.id, user.role);
    return { token, user: toAuthUserDto(user) };
}

export async function fetchAuthenticatedUser(userId: string): Promise<AuthUserDto> {
    const user = await findUserById(userId);
    if (!user) {
        throw new NotFoundError("ユーザーが見つかりません");
    }

    return toAuthUserDto(user);
}
