import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { sql } from "@/lib/db";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const pages: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/audio-twin`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/find`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/privacy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/terms`, changeFrequency: "yearly", priority: 0.2 },
  ];
  // City boards that have at least one public card.
  const cities = (await sql`
    select t.id, max(c.created_at) updated from cards c join cities t on t.id = c.twin_city_id
    where c.public_board group by t.id order by count(*) desc limit 5000`.catch(() => [])) as { id: number; updated: Date }[];
  return pages.concat(cities.map((c) => ({ url: `${SITE_URL}/city/${c.id}`, lastModified: c.updated ?? now, changeFrequency: "daily" as const, priority: 0.6 })));
}
