import "server-only";
import { sql } from "./db";
import type { CardInput } from "./card-schema";
import { normalise } from "./match";

export async function cityCountries(ids: number[]) {
  const rows = await sql`select id, country from cities where id = any(${ids})`;
  return new Map(rows.map((r) => [r.id as number, r.country as string]));
}

/** Validate things zod can't: cities exist, and Spotify always pairs you across borders. */
export async function checkCities(c: CardInput): Promise<string | null> {
  const m = await cityCountries([c.self.cityId, c.twin.cityId]);
  const a = m.get(c.self.cityId), b = m.get(c.twin.cityId);
  if (!a || !b) return "Pick both cities from the list.";
  if (a === b) return "Spotify always matches you with someone in another country. Check the two cities.";
  return null;
}

export async function saveArtists(cardId: string, artists: CardInput["artists"]) {
  await sql`delete from card_artists where card_id = ${cardId}`;
  if (!artists.length) return;
  await sql.query(
    `insert into artists (id, name, picture)
     select * from unnest($1::bigint[], $2::text[], $3::text[])
     on conflict (id) do update set name = excluded.name, picture = coalesce(excluded.picture, artists.picture)`,
    [artists.map((a) => a.id), artists.map((a) => a.name), artists.map((a) => a.picture)],
  );
  await sql.query(
    `insert into card_artists (card_id, artist_id, rank)
     select $1, * from unnest($2::bigint[], $3::smallint[]) on conflict do nothing`,
    [cardId, artists.map((a) => a.id), artists.map((_, i) => i + 1)],
  );
}

export function cardValues(c: CardInput) {
  return [
    c.self.cityId, c.self.age, c.self.sign, c.self.time, c.self.joined,
    c.twin.cityId, c.twin.age, c.twin.sign, c.twin.time, c.twin.joined,
    normalise(c.connection) ? c.connection : null, c.giftSong, c.nickname, c.contact,
    c.publicBoard, c.nearTwins,
    c.self.joinedMonth, c.twin.joinedMonth,
  ];
}

export async function loadCardForEdit(id: string) {
  const [c] = await sql`
    select c.*, s.name s_name, s.region s_region, s.country_name s_country, t.name t_name, t.region t_region, t.country_name t_country
    from cards c join cities s on s.id = c.self_city_id join cities t on t.id = c.twin_city_id where c.id = ${id}`;
  if (!c) return null;
  const artists = await sql`
    select a.id, a.name, a.picture from card_artists ca join artists a on a.id = ca.artist_id
    where ca.card_id = ${id} order by ca.rank`;
  return { c, artists };
}
