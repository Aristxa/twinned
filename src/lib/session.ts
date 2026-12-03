import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { sql } from "./db";

export const COOKIE = "tw_key";
const YEAR = 60 * 60 * 24 * 365;

export const newToken = () => randomBytes(24).toString("base64url");
export const hashToken = (t: string) => createHash("sha256").update(t).digest("hex");

export async function setSession(token: string) {
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, secure: process.env.NODE_ENV === "production",
    sameSite: "lax", path: "/", maxAge: YEAR,
  });
}

export async function clearSession() {
  (await cookies()).delete(COOKIE);
}

/** Returns the current user's card id, or null. */
export async function currentCardId(): Promise<string | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const rows = await sql`select id from cards where token_hash = ${hashToken(token)}`;
  return (rows[0]?.id as string) ?? null;
}

export async function currentToken() {
  return (await cookies()).get(COOKIE)?.value ?? null;
}
