import { z } from "zod";
import { sql } from "@/lib/db";
import { currentCardId } from "@/lib/session";

const body = z.object({
  kind: z.enum(["confirm", "reject", "wave", "unwave", "block", "report"]),
  other: z.string().uuid(),
});

/** confirm/reject a Spotify-twin match, or wave at a near-twin. */
export async function POST(req: Request) {
  const me = await currentCardId();
  if (!me) return Response.json({ error: "No card on this device." }, { status: 401 });
  const p = body.safeParse(await req.json().catch(() => null));
  if (!p.success || p.data.other === me) return Response.json({ error: "Bad request" }, { status: 400 });
  const { kind, other } = p.data;

  if (kind === "block" || kind === "report") {
    await sql`insert into blocks (from_id, to_id, reported) values (${me}, ${other}, ${kind === "report"})
              on conflict (from_id, to_id) do update set reported = blocks.reported or excluded.reported`;
    await sql`delete from waves where (from_id = ${me} and to_id = ${other}) or (from_id = ${other} and to_id = ${me})`;
    return Response.json({ ok: true });
  }
  if (kind === "wave") {
    await sql`insert into waves (from_id, to_id) select ${me}, id from cards where id = ${other} and near_twins on conflict do nothing`;
  } else if (kind === "unwave") {
    await sql`delete from waves where from_id = ${me} and to_id = ${other}`;
  } else {
    const [a, b] = me < other ? [me, other] : [other, me];
    const col = me === a ? "a_confirmed" : "b_confirmed";
    if (kind === "reject") await sql`update matches set rejected = true where a_id = ${a} and b_id = ${b}`;
    else await sql.query(`update matches set ${col} = true where a_id = $1 and b_id = $2`, [a, b]);
  }
  return Response.json({ ok: true });
}
