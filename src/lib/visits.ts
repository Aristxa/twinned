import "server-only";
import { headers } from "next/headers";
import { after } from "next/server";
import { sql } from "./db";

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|embed|headless|vercel|lighthouse|curl|wget|python|node-fetch/i;

/** Counts page opens per day. No cookies, no IPs, nothing per person. */
export async function countVisit(page: string) {
  const ua = (await headers()).get("user-agent") ?? "";
  if (!ua || BOT.test(ua)) return;
  after(() =>
    sql`insert into daily_visits (day, page, n) values (current_date, ${page}, 1)
        on conflict (day, page) do update set n = daily_visits.n + 1`.catch(() => {}),
  );
}
