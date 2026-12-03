import "server-only";
import { sql } from "./db";

/** Max distance between "the city Spotify showed" and "the city the twin picked". */
const CITY_KM = 100;
const MIN_CONFIDENCE = 0.55;

type Side = { city: number; lat: number; lng: number; age: number; sign: string; time: string | null; joined: number | null; month: number | null };
type Card = { id: string; self: Side; twin: Side; connection: string | null };

function km(aLat: number, aLng: number, bLat: number, bLng: number) {
  const r = Math.PI / 180;
  const h = Math.sin(((bLat - aLat) * r) / 2) ** 2 +
    Math.cos(aLat * r) * Math.cos(bLat * r) * Math.sin(((bLng - aLng) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

export const normalise = (s: string | null | undefined) =>
  (s ?? "").toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ").trim() || null;

/**
 * Does what `a` saw about their twin describe `b`'s real self? Returns points earned and
 * points possible, or null when something that can't change (sign, place) contradicts.
 */
function oneWay(seen: Side, real: Side): [number, number] | null {
  let got = 0, max = 0;
  const d = seen.city === real.city ? 0 : km(seen.lat, seen.lng, real.lat, real.lng);
  if (d > CITY_KM) return null;
  max += 4; got += d === 0 ? 4 : d < 40 ? 3 : 2;

  if (seen.sign !== real.sign) return null;
  max += 3; got += 3;

  const ageGap = Math.abs(seen.age - real.age);
  if (ageGap > 1) return null; // a birthday since Wrapped is fine, more is not
  max += 3; got += ageGap === 0 ? 3 : 2;

  if (seen.joined && real.joined) {
    if (seen.joined !== real.joined) return null;
    max += 3; got += 3;
    if (seen.month && real.month) {
      if (seen.month !== real.month) return null;
      max += 3; got += 3;
    }
  }
  if (seen.time && real.time) { max += 1; got += seen.time === real.time ? 1 : 0; }
  return [got, max];
}

export function score(a: Card, b: Card): number | null {
  const ab = oneWay(a.twin, b.self);
  const ba = oneWay(b.twin, a.self);
  if (!ab || !ba) return null;
  let got = ab[0] + ba[0], max = ab[1] + ba[1];
  // The "what you have in common" line is identical on both cards.
  const ca = normalise(a.connection), cb = normalise(b.connection);
  if (ca && cb) {
    max += 6;
    if (ca === cb) got += 6;
    else if (ca.includes(cb) || cb.includes(ca)) got += 4;
  }
  const conf = got / max;
  return conf >= MIN_CONFIDENCE ? conf : null;
}

const CARD_SQL = `
  select c.id, c.connection,
    c.self_city_id s_city, s.lat s_lat, s.lng s_lng, s.country s_country, c.self_age s_age, c.self_sign s_sign, c.self_time s_time, c.self_joined s_joined, c.self_joined_month s_month,
    c.twin_city_id t_city, t.lat t_lat, t.lng t_lng, t.country t_country, c.twin_age t_age, c.twin_sign t_sign, c.twin_time t_time, c.twin_joined t_joined, c.twin_joined_month t_month
  from cards c join cities s on s.id = c.self_city_id join cities t on t.id = c.twin_city_id`;

type Row = Record<string, unknown>;
const toCard = (r: Row): Card => ({
  id: r.id as string,
  connection: r.connection as string | null,
  self: { city: r.s_city as number, lat: r.s_lat as number, lng: r.s_lng as number, age: r.s_age as number, sign: r.s_sign as string, time: r.s_time as string | null, joined: r.s_joined as number | null, month: r.s_month as number | null },
  twin: { city: r.t_city as number, lat: r.t_lat as number, lng: r.t_lng as number, age: r.t_age as number, sign: r.t_sign as string, time: r.t_time as string | null, joined: r.t_joined as number | null, month: r.t_month as number | null },
});

/** Recompute Spotify-twin matches for one card. Call after create or edit. */
export async function refreshMatches(cardId: string) {
  const [me] = await sql.query(`${CARD_SQL} where c.id = $1`, [cardId]);
  if (!me) return;
  const card = toCard(me);
  // Candidates: they live where my twin lives (same country), my twin's age/sign, and they saw my country.
  const candidates = await sql.query(
    `${CARD_SQL}
     where c.id <> $1 and s.country = $2 and t.country = $3
       and c.self_sign = $4 and c.twin_sign = $5
       and abs(c.self_age - $6) <= 1 and abs(c.twin_age - $7) <= 1
     limit 500`,
    [cardId, me.t_country, me.s_country, card.twin.sign, card.self.sign, card.twin.age, card.self.age],
  );
  const found = candidates.map((r) => [r.id as string, score(card, toCard(r))] as const)
    .filter((x): x is readonly [string, number] => x[1] !== null);

  const keep = found.map(([id]) => id);
  await sql.query(
    `delete from matches where (a_id = $1 and not (b_id = any($2::uuid[]))) or (b_id = $1 and not (a_id = any($2::uuid[])))`,
    [cardId, keep],
  );
  for (const [other, s] of found) {
    const [a, b] = cardId < other ? [cardId, other] : [other, cardId];
    await sql.query(
      `insert into matches (a_id, b_id, score) values ($1, $2, $3)
       on conflict (a_id, b_id) do update set score = excluded.score`,
      [a, b, s],
    );
  }
}
