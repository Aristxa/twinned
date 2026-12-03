"use client";
import { useRef, useState } from "react";
import { parseCardText, type ParsedCard } from "@/lib/parse-card";
import type { City } from "./city-picker";

export type Imported = ParsedCard & { cityMatch: City | null };

async function resolveCity(city: string | null, place: string | null): Promise<City | null> {
  if (!city) return null;
  const res = await fetch(`/api/cities?q=${encodeURIComponent(city)}`).catch(() => null);
  const items: City[] = res?.ok ? await res.json() : [];
  if (!items.length) return null;
  const p = place?.toLowerCase() ?? "";
  const same = (a?: string | null) => !!a && !!p && (a.toLowerCase() === p || a.toLowerCase().includes(p) || p.includes(a.toLowerCase()));
  const exact = items.filter((c) => c.name.toLowerCase() === city.toLowerCase());
  return exact.find((c) => same(c.country_name)) ?? exact.find((c) => same(c.region))
    ?? items.find((c) => same(c.country_name) || same(c.region)) ?? exact[0] ?? null;
}

/**
 * Reads an Audio Twin screenshot on-device (tesseract.js, WebAssembly) and returns the fields.
 * The image itself never leaves the phone.
 */
export function ScreenshotImport({ onImport }: { onImport: (d: Imported) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<"idle" | "reading" | "done" | "fail">("idle");
  const [progress, setProgress] = useState(0);
  const [found, setFound] = useState(0);

  async function read(file: File) {
    setState("reading"); setProgress(0);
    try {
      const { createWorker } = await import("tesseract.js");
      const worker = await createWorker("eng", 1, {
        logger: (m: { status: string; progress: number }) => { if (m.status === "recognizing text") setProgress(Math.round(m.progress * 100)); },
      });
      const { data } = await worker.recognize(file);
      await worker.terminate();
      const parsed = parseCardText(data.text);
      const cityMatch = await resolveCity(parsed.city, parsed.place);
      const n = [cityMatch, parsed.age, parsed.sign, parsed.time, parsed.year].filter(Boolean).length;
      setFound(n);
      if (n === 0) { setState("fail"); return; }
      onImport({ ...parsed, cityMatch });
      setState("done");
    } catch {
      setState("fail");
    }
  }

  return (
    <div className="rounded-2xl border-2 border-dashed border-current/30 p-4">
      <input ref={input} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-hidden
        onChange={(e) => { const f = e.target.files?.[0]; if (f) read(f); e.target.value = ""; }} />
      {state === "reading" ? (
        <div>
          <p className="font-semibold">Reading your card… {progress > 0 && <span className="tabular-nums">{progress}%</span>}</p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-black/15"><div className="h-full bg-current transition-[width]" style={{ width: `${Math.max(8, progress)}%` }} /></div>
          <p className="mt-2 text-xs text-mute">This happens on your phone. Your screenshot isn&apos;t uploaded.</p>
        </div>
      ) : (
        <div className="flex items-center gap-4">
          <div className="min-w-0 flex-1">
            <p className="font-semibold">
              {state === "done" ? `Filled in ${found} of 5. Check them below.` : state === "fail" ? "Couldn't read that one. Try a sharper screenshot, or type it in." : "Have a screenshot of your Audio Twin card?"}
            </p>
            <p className="mt-0.5 text-xs text-mute">{state === "idle" ? "We'll fill this in for you. Read on your phone, never uploaded." : "You can always edit the fields."}</p>
          </div>
          <button type="button" className="btn btn-primary shrink-0 !px-4 !py-2.5 text-sm" onClick={() => input.current?.click()}>
            {state === "idle" ? "Upload" : "Try another"}
          </button>
        </div>
      )}
    </div>
  );
}
