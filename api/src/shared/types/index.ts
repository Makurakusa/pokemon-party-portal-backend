export type UserRole = "user" | "admin";

export type AuthenticatedUser = {
    id: string;
    role: UserRole;
};
