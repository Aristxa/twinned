import "server-only";
import { sql } from "./db";

export type Person = {
  id: string; nickname: string | null; city: string; region: string | null; country: string;
  age: number; sign: string; time: string | null; joined: number | null; joined_month: number | null; contact: string | null;
};

/** Spotify-twin candidates for me, best first. Contact only once both said "that's me". */
export async function twinMatches(me: string) {
  const rows = await sql`
    select m.score, c.id, c.nickname, ci.name city, ci.region, ci.country_name country,
      c.self_age age, c.self_sign sign, c.self_time "time", c.self_joined joined, c.self_joined_month joined_month, c.gift_song,
      case when m.a_id = ${me} then m.a_confirmed else m.b_confirmed end mine,
      case when m.a_id = ${me} then m.b_confirmed else m.a_confirmed end theirs,
      case when m.a_confirmed and m.b_confirmed then c.contact end contact
    from matches m
    join cards c on c.id = case when m.a_id = ${me} then m.b_id else m.a_id end
    join cities ci on ci.id = c.self_city_id
    where (m.a_id = ${me} or m.b_id = ${me}) and not m.rejected
      and not exists (select 1 from blocks where (from_id = ${me} and to_id = c.id) or (from_id = c.id and to_id = ${me}))
    order by m.score desc limit 10`;
  return rows as (Person & { score: number; mine: boolean; theirs: boolean; gift_song: string | null })[];
}

/**
 * People with the closest taste. Shared artists count more when fewer people picked them,
 * so two people who both love a 2k-listener band score higher than two Taylor Swift fans.
 */
export async function nearTwins(me: string, opts: { cityId?: number; country?: string } = {}) {
  const rows = await sql.query(
    `with mine as (select artist_id from card_artists where card_id = $1),
     total as (select greatest(count(*), 2)::float n from cards),
     df as (
       select artist_id, count(*)::float df from card_artists
       where artist_id in (select artist_id from mine) group by artist_id
     ),
     w as (select artist_id, ln((select n from total) / df) + 1 weight from df),
     my_total as (select coalesce(sum(weight), 1) t from w),
     scored as (
       select ca.card_id, sum(w.weight) s, array_agg(a.name order by w.weight desc) shared
       from card_artists ca join w using (artist_id) join artists a on a.id = ca.artist_id
       where ca.card_id <> $1 group by ca.card_id
     )
     select c.id, c.nickname, ci.name city, ci.region, ci.country_name country,
       c.self_age age, c.self_sign sign, c.self_time "time", c.self_joined joined, c.self_joined_month joined_month,
       least(99, round(100 * scored.s / (select t from my_total)))::int pct, scored.shared,
       exists(select 1 from waves where from_id = $1 and to_id = c.id) i_waved,
       exists(select 1 from waves where from_id = c.id and to_id = $1) they_waved,
       case when exists(select 1 from waves where from_id = $1 and to_id = c.id)
             and exists(select 1 from waves where from_id = c.id and to_id = $1) then c.contact end contact
     from scored
     join cards c on c.id = scored.card_id and c.near_twins
     join cities ci on ci.id = c.self_city_id
     left join cities f on f.id = $2
     where not exists (select 1 from blocks where (from_id = $1 and to_id = c.id) or (from_id = c.id and to_id = $1))
       and ($2::int is null or (abs(ci.lat - f.lat) < 1 and abs(ci.lng - f.lng) < 1.5))
       and ($3::text is null or ci.country = $3)
     order by scored.s desc, c.created_at desc
     limit 30`,
    [me, opts.cityId ?? null, opts.country ?? null],
  );
  return rows as (Person & { pct: number; shared: string[]; i_waved: boolean; they_waved: boolean })[];
}

/** Public "searching from here" board: opted-in cards whose twin lives in/near this city. */
export async function boardForCity(cityId: number) {
  const [city] = await sql`select id, name, region, country, country_name, lat, lng from cities where id = ${cityId}`;
  if (!city) return null;
  const rows = await sql`
    select c.id, s.name from_city, s.country_name from_country,
      c.twin_age age, c.twin_sign sign, c.twin_time "time", c.twin_joined joined, c.twin_joined_month joined_month, c.created_at
    from cards c join cities t on t.id = c.twin_city_id join cities s on s.id = c.self_city_id
    where c.public_board and abs(t.lat - ${city.lat}) < 0.9 and abs(t.lng - ${city.lng}) < 1.3
    order by c.created_at desc limit 60`;
  return { city, rows };
}

export async function stats() {
  const [r] = await sql`select count(*)::int cards, (select count(*)::int from matches where a_confirmed and b_confirmed) reunited from cards`;
  return r as { cards: number; reunited: number };
}

export async function popularCities() {
  return await sql`
    select t.id, t.name, t.country_name, count(*)::int n from cards c join cities t on t.id = c.twin_city_id
    where c.public_board group by t.id order by n desc limit 12`;
}
