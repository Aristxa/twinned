import { ImageResponse } from "next/og";
import { ShareArt, imageOptions, shareCard } from "@/lib/share";
import { sql } from "@/lib/db";
import { currentCardId } from "@/lib/session";

/** 1080x1920 image for Instagram / TikTok stories. */
export async function GET(_req: Request, ctx: RouteContext<"/api/story/[id]">) {
  const id = (await ctx.params).id;
  const owner = (await currentCardId()) === id;
  // Downloading your own story image is an explicit choice to share your search.
  if (owner) await sql`update cards set shared = true where id = ${id}`;
  const c = await shareCard(id, owner);
  if (!c) return new Response("Not found", { status: 404 });
  return new ImageResponse(<ShareArt c={c} tall />, await imageOptions(1080, 1920, { "Content-Disposition": 'inline; filename="twinned-story.png"', "Cache-Control": "public, max-age=300" }));
}
