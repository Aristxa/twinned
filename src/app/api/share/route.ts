import { sql } from "@/lib/db";
import { currentCardId } from "@/lib/session";

/** The owner chose to share their search: make /s/[id] public. */
export async function POST() {
  const id = await currentCardId();
  if (!id) return Response.json({ error: "No card on this device." }, { status: 401 });
  await sql`update cards set shared = true where id = ${id}`;
  return Response.json({ ok: true });
}
