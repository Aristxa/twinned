import { sql } from "@/lib/db";
import { cardInput } from "@/lib/card-schema";
import { cardValues, checkCities, saveArtists } from "@/lib/cards";
import { refreshMatches } from "@/lib/match";
import { clearSession, currentCardId, hashToken, newToken, setSession } from "@/lib/session";

const MAX_CARDS_PER_DAY = 5;
const ipHash = (req: Request) =>
  hashToken(`${process.env.IP_SALT ?? process.env.NEON_PROJECT_ID ?? "twinned"}:${(req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim()}`);

async function parse(req: Request) {
  const body = cardInput.safeParse(await req.json().catch(() => null));
  if (!body.success) return { error: "Some fields are missing or invalid." } as const;
  const cityError = await checkCities(body.data);
  if (cityError) return { error: cityError } as const;
  return { data: body.data } as const;
}

/** Create a card (or update it if this browser already has one). */
export async function POST(req: Request) {
  const p = await parse(req);
  if ("error" in p) return Response.json({ error: p.error }, { status: 400 });
  const existing = await currentCardId();
  if (existing) return update(existing, p.data);

  const ip = ipHash(req);
  const [{ n }] = await sql`select count(*)::int n from cards where ip_hash = ${ip} and created_at > now() - interval '1 day'`;
  if (n >= MAX_CARDS_PER_DAY) return Response.json({ error: "Too many cards from this network today. Try again tomorrow." }, { status: 429 });

  const token = newToken();
  const [row] = await sql.query(
    `insert into cards (ip_hash, token_hash,
       self_city_id, self_age, self_sign, self_time, self_joined,
       twin_city_id, twin_age, twin_sign, twin_time, twin_joined,
       connection, gift_song, nickname, contact, public_board, near_twins,
       self_joined_month, twin_joined_month, via_screenshot)
     values ($20,$1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$21) returning id`,
    [hashToken(token), ...cardValues(p.data), ip, p.data.viaScreenshot ?? false],
  );
  const id = row.id as string;
  await saveArtists(id, p.data.artists);
  await refreshMatches(id);
  await setSession(token);
  return Response.json({ id, token });
}

async function update(id: string, data: Parameters<typeof cardValues>[0]) {
  await sql.query(
    `update cards set updated_at = now(),
       self_city_id=$2, self_age=$3, self_sign=$4, self_time=$5, self_joined=$6,
       twin_city_id=$7, twin_age=$8, twin_sign=$9, twin_time=$10, twin_joined=$11,
       connection=$12, gift_song=$13, nickname=$14, contact=$15, public_board=$16, near_twins=$17,
       self_joined_month=$18, twin_joined_month=$19
     where id = $1`,
    [id, ...cardValues(data)],
  );
  await saveArtists(id, data.artists);
  await refreshMatches(id);
  return Response.json({ id });
}

export async function PATCH(req: Request) {
  const id = await currentCardId();
  if (!id) return Response.json({ error: "No card on this device." }, { status: 401 });
  const p = await parse(req);
  if ("error" in p) return Response.json({ error: p.error }, { status: 400 });
  return update(id, p.data);
}

/** Delete everything about this person. */
export async function DELETE() {
  const id = await currentCardId();
  if (id) await sql`delete from cards where id = ${id}`;
  await clearSession();
  return Response.json({ ok: true });
}
