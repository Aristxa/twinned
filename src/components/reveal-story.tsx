"use client";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { PALETTES, StoryFrame, Words } from "./story";

export type RevealData = {
  cards: number;
  twinCity: string;
  match: { nickname: string | null; city: string; country: string; age: number; sign: string; pct: number } | null;
  near: { nickname: string | null; city: string; pct: number; shared: string[] }[];
  shareUrl: string;
  storyId: string;
};

const DUR = 5200;

function CountUp({ to }: { to: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setN(to); return; }
    const t0 = performance.now(); let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / 1400);
      setN(Math.round(to * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <>{n.toLocaleString()}</>;
}

/** Wrapped-style results story shown right after posting a card. */
export function RevealStory({ d }: { d: RevealData }) {
  const router = useRouter();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const holdAt = useRef(0);

  const slides: { p: number; v: number; body: React.ReactNode }[] = [
    { p: 0, v: 1, body: (
      <div className="flex flex-1 flex-col justify-end">
        <p className="text-sm font-semibold uppercase tracking-widest opacity-80">You&apos;re on the board</p>
        <h1 className="mega mt-4 text-6xl"><Words text={`Somewhere in ${d.twinCity}, someone listens like you.`} /></h1>
      </div>
    ) },
    { p: 1, v: 3, body: (
      <div className="flex flex-1 flex-col justify-center">
        <p className="text-lg font-semibold">We checked</p>
        <p className="mega pop mt-2 text-[28vw] tabular-nums sm:text-[150px]"><CountUp to={d.cards} /></p>
        <p className="text-lg font-semibold">{d.cards === 1 ? "card. Yours. You're early." : "cards from around the world."}</p>
      </div>
    ) },
    d.match ? { p: 3, v: 0, body: (
      <div className="flex flex-1 flex-col justify-end">
        <p className="text-lg font-semibold">Your Audio Twin is…</p>
        <p className="mega pop mt-4 text-7xl" style={{ "--d": "500ms" } as CSSProperties}>{d.match.nickname ?? "found."}</p>
        <p className="pop mt-5 text-2xl font-bold" style={{ "--d": "900ms" } as CSSProperties}>
          {d.match.city}, {d.match.country}<br />{d.match.age} · {d.match.sign}
        </p>
        <p className="pop mt-6 inline-flex w-fit rounded-full bg-black/25 px-4 py-2 font-bold tabular-nums" style={{ "--d": "1300ms" } as CSSProperties}>{d.match.pct}% match</p>
      </div>
    ) } : { p: 3, v: 2, body: (
      <div className="flex flex-1 flex-col justify-end">
        <h2 className="mega text-6xl"><Words text="Your twin isn't here. Yet." /></h2>
        <p className="mt-5 text-lg">The second they post their card, you&apos;ll see them on your page. Help them find you.</p>
      </div>
    ) },
    { p: 2, v: 1, body: d.near.length ? (
      <div className="flex flex-1 flex-col">
        <h2 className="mega text-5xl"><Words text="Meanwhile, your near-twins." /></h2>
        <ol className="mt-8 grid gap-4">
          {d.near.slice(0, 4).map((n, k) => (
            <li key={k} className="pop flex items-baseline gap-4" style={{ "--d": `${400 + k * 180}ms` } as CSSProperties}>
              <span className="mega text-4xl tabular-nums">{k + 1}</span>
              <span className="min-w-0">
                <span className="block truncate text-xl font-bold">{n.nickname ?? "Someone"} · {n.city}</span>
                <span className="block truncate text-sm opacity-70">{n.pct}% · {n.shared.slice(0, 3).join(", ")}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    ) : (
      <div className="flex flex-1 flex-col justify-end">
        <h2 className="mega text-5xl"><Words text="Your taste is rare." /></h2>
        <p className="mt-5 text-lg">Nobody shares your artists yet. Near-twins show up as more people join.</p>
      </div>
    ) },
    { p: 4, v: 3, body: (
      <div className="flex flex-1 flex-col justify-end">
        <h2 className="mega text-6xl"><Words text="Post it. Get found." /></h2>
        <p className="mt-5 text-lg">Your story image is ready. Put it on your story so your twin scrolls straight into it.</p>
      </div>
    ) },
  ];
  const last = slides.length - 1;

  const done = useCallback(() => router.replace("/me"), [router]);
  const next = useCallback(() => setI((x) => Math.min(x + 1, last)), [last]);
  const prev = () => setI((x) => Math.max(x - 1, 0));

  useEffect(() => {
    if (paused || i === last) return;
    const t = setTimeout(next, DUR);
    return () => clearTimeout(t);
  }, [i, paused, last, next]);

  async function share() {
    await fetch("/api/share", { method: "POST" });
    const text = `Wrapped matched me with an Audio Twin in ${d.twinCity}. Is it you?`;
    if (navigator.share) await navigator.share({ url: d.shareUrl, text }).catch(() => {});
    else await navigator.clipboard.writeText(`${text} ${d.shareUrl}`);
  }

  const s = slides[i];
  return (
    <div
      onPointerDown={() => { holdAt.current = Date.now(); setPaused(true); }}
      onPointerUp={() => setPaused(false)}
      onPointerCancel={() => setPaused(false)}
    >
      <StoryFrame p={PALETTES[s.p]} variant={s.v} total={slides.length} current={i} running={i !== last} dur={DUR} paused={paused}
        closeHref="/me" onTapPrev={prev} onTapNext={i === last ? undefined : () => { const held = holdAt.current && Date.now() - holdAt.current > 300; holdAt.current = 0; if (!held) next(); }}
        footer={i === last ? (
          <div className="grid gap-3">
            <a className="btn btn-primary w-full" href={`/api/story/${d.storyId}`} download="twinned-story.png">Download story image</a>
            <div className="grid grid-cols-2 gap-3">
              <button className="btn btn-ghost" onClick={share}>Share link</button>
              <button className="btn btn-ghost" onClick={done}>My page</button>
            </div>
          </div>
        ) : <p className="text-center text-xs font-semibold opacity-60">Tap to continue · hold to pause</p>}>
        <div key={i} className="flex flex-1 flex-col">{s.body}</div>
      </StoryFrame>
    </div>
  );
}
