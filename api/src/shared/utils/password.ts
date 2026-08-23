import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt);

const SALT_LENGTH_BYTES = 32;
const KEY_LENGTH_BYTES = 64;

export async function hashPassword(plainPassword: string): Promise<string> {
    const salt = randomBytes(SALT_LENGTH_BYTES).toString("hex");
    const derivedKey = (await scryptAsync(plainPassword, salt, KEY_LENGTH_BYTES)) as Buffer;
    return `${salt}:${derivedKey.toString("hex")}`;
}

export async function verifyPassword(plainPassword: string, storedHash: string): Promise<boolean> {
    const [salt, hashedPassword] = storedHash.split(":");
    const derivedKey = (await scryptAsync(plainPassword, salt, KEY_LENGTH_BYTES)) as Buffer;
    const storedBuffer = Buffer.from(hashedPassword, "hex");
    return timingSafeEqual(derivedKey, storedBuffer);
}
