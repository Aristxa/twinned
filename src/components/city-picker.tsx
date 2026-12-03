"use client";
import { useEffect, useId, useRef, useState } from "react";

export type City = { id: number; name: string; region: string | null; country: string; country_name: string };

export const cityLabel = (c: Pick<City, "name" | "region" | "country_name">) =>
  [c.name, c.region && c.region !== c.name ? c.region : null, c.country_name].filter(Boolean).join(", ");

export function CityPicker({ value, onChange, placeholder }: {
  value: City | null; onChange: (c: City | null) => void; placeholder?: string;
}) {
  const [q, setQ] = useState(value ? cityLabel(value) : "");
  const [items, setItems] = useState<City[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const listId = useId();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => { if (value) setQ(cityLabel(value)); }, [value]);

  function search(text: string) {
    setQ(text);
    if (value) onChange(null);
    clearTimeout(timer.current);
    if (text.trim().length < 2) { setItems([]); return; }
    timer.current = setTimeout(async () => {
      const res = await fetch(`/api/cities?q=${encodeURIComponent(text)}`);
      setItems(res.ok ? await res.json() : []);
      setActive(0); setOpen(true);
    }, 150);
  }

  function pick(c: City) { onChange(c); setQ(cityLabel(c)); setOpen(false); }

  return (
    <div className="relative">
      <input
        className="field" value={q} placeholder={placeholder ?? "Start typing a city"}
        role="combobox" aria-expanded={open} aria-controls={listId} aria-autocomplete="list"
        onChange={(e) => search(e.target.value)}
        onFocus={() => items.length && setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onKeyDown={(e) => {
          if (!open || !items.length) return;
          if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, items.length - 1)); }
          if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
          if (e.key === "Enter") { e.preventDefault(); pick(items[active]); }
        }}
      />
      {value && <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-coral">✓</span>}
      {open && items.length > 0 && (
        <ul id={listId} role="listbox" className="absolute z-30 mt-2 w-full overflow-hidden rounded-2xl border border-black/10 bg-paper p-1 text-ink shadow-2xl">
          {items.map((c, i) => (
            <li key={c.id} role="option" aria-selected={i === active}
              onMouseDown={(e) => { e.preventDefault(); pick(c); }}
              className={`cursor-pointer rounded-xl px-3 py-2.5 ${i === active ? "bg-black/10" : ""}`}>
              <span className="font-medium">{c.name}</span>
              <span className="opacity-60">{c.region && c.region !== c.name ? `, ${c.region}` : ""}, {c.country_name}</span>
            </li>
          ))}
        </ul>
      )}
      {open && q.trim().length >= 2 && items.length === 0 && (
        <p className="mt-2 text-sm text-mute">No city found. Small towns may be missing, so pick the nearest bigger city.</p>
      )}
    </div>
  );
}
