// Artist search proxied through Deezer's public catalogue (no key needed).
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.trim().slice(0, 80) ?? "";
  if (q.length < 2) return Response.json([]);
  try {
    const res = await fetch(`https://api.deezer.com/search/artist?limit=8&q=${encodeURIComponent(q)}`, {
      next: { revalidate: 86400 },
    });
    const json = (await res.json()) as { data?: { id: number; name: string; picture_medium?: string; nb_fan?: number }[] };
    const out = (json.data ?? []).sort((x, y) => (y.nb_fan ?? 0) - (x.nb_fan ?? 0)).map((a) => ({ id: a.id, name: a.name, picture: a.picture_medium || null, fans: a.nb_fan ?? 0 }));
    return Response.json(out, { headers: { "Cache-Control": "public, s-maxage=86400" } });
  } catch {
    return Response.json([], { status: 502 });
  }
}
