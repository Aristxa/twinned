"use client";
import { useRef, useState } from "react";
import { MAX_ARTISTS } from "@/lib/constants";

export type Artist = { id: number; name: string; picture: string | null };

export function ArtistPicker({ value, onChange }: { value: Artist[]; onChange: (a: Artist[]) => void }) {
  const [q, setQ] = useState("");
  const [items, setItems] = useState<Artist[]>([]);
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const full = value.length >= MAX_ARTISTS;

  function search(text: string) {
    setQ(text);
    clearTimeout(timer.current);
    if (text.trim().length < 2) { setItems([]); return; }
    setLoading(true);
    timer.current = setTimeout(async () => {
      const res = await fetch(`/api/artists?q=${encodeURIComponent(text)}`).catch(() => null);
      setItems(res?.ok ? await res.json() : []);
      setLoading(false);
    }, 200);
  }

  const add = (a: Artist) => {
    if (full || value.some((v) => v.id === a.id)) return;
    onChange([...value, { id: a.id, name: a.name, picture: a.picture }]);
    setQ(""); setItems([]);
  };

  return (
    <div>
      {value.length > 0 && (
        <ol className="mb-4 flex flex-wrap gap-2">
          {value.map((a, i) => (
            <li key={a.id} className="flex items-center gap-2 rounded-full border border-line bg-ink-3 py-1 pl-1 pr-2 text-sm">
              {a.picture ? <img src={a.picture} alt="" className="h-7 w-7 rounded-full object-cover" /> : <span className="h-7 w-7 rounded-full bg-ink" />}
              <span className="text-mute tabular-nums">{i + 1}</span>
              <span>{a.name}</span>
              <button type="button" aria-label={`Remove ${a.name}`} className="ml-1 text-mute hover:text-paper"
                onClick={() => onChange(value.filter((v) => v.id !== a.id))}>×</button>
            </li>
          ))}
        </ol>
      )}
      <input className="field" value={q} disabled={full}
        placeholder={full ? `That's ${MAX_ARTISTS}, nice` : "Search an artist"}
        onChange={(e) => search(e.target.value)} />
      {q.trim().length >= 2 && (
        <ul className="mt-2 grid gap-1">
          {loading && items.length === 0 && <li className="px-3 py-2 text-sm text-mute">Searching…</li>}
          {items.map((a) => {
            const picked = value.some((v) => v.id === a.id);
            return (
              <li key={a.id}>
                <button type="button" disabled={picked} onClick={() => add(a)}
                  className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-ink-3 disabled:opacity-40">
                  {a.picture ? <img src={a.picture} alt="" className="h-9 w-9 rounded-full object-cover" /> : <span className="h-9 w-9 rounded-full bg-ink-3" />}
                  <span className="font-medium">{a.name}</span>
                  <span className="ml-auto text-sm text-mute">{picked ? "Added" : "Add"}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
