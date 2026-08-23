import { eq } from "drizzle-orm";

import { db } from "../../../database/index.js";
import { users } from "../../../database/schemas/index.js";

type InsertableUser = {
    name: string;
    email: string;
    passwordHash: string;
};

export async function findUserByEmail(email: string) {
    return db.query.users.findFirst({ where: eq(users.email, email) });
}

export async function findUserById(id: string) {
    return db.query.users.findFirst({ where: eq(users.id, id) });
}

export async function insertUser(newUser: InsertableUser) {
    const [createdUser] = await db.insert(users).values(newUser).returning();
    return createdUser;
}
