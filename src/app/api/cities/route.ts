import { sql } from "@/lib/db";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.trim().toLowerCase().slice(0, 60) ?? "";
  if (q.length < 2) return Response.json([]);
  const ascii = q.normalize("NFKD").replace(/[̀-ͯ]/g, "");
  // Prefix matches first, biggest cities first; fall back to fuzzy matches.
  const rows = await sql`
    select id, name, region, country, country_name
    from cities
    where lower(ascii) like ${ascii + "%"} or lower(name) like ${q + "%"} or lower(ascii) % ${ascii}
    order by (lower(ascii) like ${ascii + "%"} or lower(name) like ${q + "%"}) desc, population desc
    limit 8`;
  return Response.json(rows, { headers: { "Cache-Control": "public, s-maxage=86400" } });
}
