import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback);
const passwordKeyLength = 64;

export function createPlainToken(): string {
  return randomBytes(48).toString("base64url");
}

export async function hashToken(token: string): Promise<string> {
  const digest = await scrypt(token, "lifty-token", 32);
  return Buffer.from(digest as Buffer).toString("base64url");
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("base64url");
  const digest = await scrypt(password, salt, passwordKeyLength);

  return `${salt}:${Buffer.from(digest as Buffer).toString("base64url")}`;
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const [salt, digest] = storedHash.split(":");

  if (!salt || !digest) {
    return false;
  }

  const candidate = await scrypt(password, salt, passwordKeyLength);
  const stored = Buffer.from(digest, "base64url");
  const actual = Buffer.from(candidate as Buffer);

  return stored.length === actual.length && timingSafeEqual(stored, actual);
}

export function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60_000);
}
