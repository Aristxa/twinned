import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { COOKIE, hashToken } from "@/lib/session";

/** Private link: restores your card on a new device. */
export async function GET(req: Request, ctx: RouteContext<"/k/[token]">) {
  const { token } = await ctx.params;
  const [row] = await sql`select id from cards where token_hash = ${hashToken(token)}`;
  if (!row) return NextResponse.redirect(new URL("/find?lost=1", req.url));
  const res = NextResponse.redirect(new URL("/me", req.url));
  res.cookies.set(COOKIE, token, {
    httpOnly: true, secure: process.env.NODE_ENV === "production",
    sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365,
  });
  return res;
}
