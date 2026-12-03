"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { CityPicker, type City } from "./city-picker";
import { ArtistPicker, type Artist } from "./artist-picker";
import { JOIN_YEARS, MONTHS, SIGNS, TIMES } from "@/lib/constants";
import { PALETTES, StoryFrame, Words } from "./story";
import { ScreenshotImport } from "./screenshot-import";

type Side = { city: City | null; age: string; sign: string; time: string; joined: string; month: string };
export type FormState = {
  twin: Side; self: Side; connection: string; giftSong: string;
  artists: Artist[]; nickname: string; contact: string;
  publicBoard: boolean; nearTwins: boolean; over18: boolean;
};

const emptySide: Side = { city: null, age: "", sign: "", time: "", joined: "", month: "" };
export const emptyForm: FormState = {
  twin: emptySide, self: emptySide, connection: "", giftSong: "", artists: [],
  nickname: "", contact: "", publicBoard: false, nearTwins: false, over18: false,
};

const STEPS = ["Your twin", "You", "Your taste", "Privacy"] as const;

function Label({ children, hint }: { children: React.ReactNode; hint?: string }) {
  return (
    <div className="mb-2 flex items-baseline justify-between gap-3">
      <span className="text-sm font-medium">{children}</span>
      {hint && <span className="text-xs text-mute">{hint}</span>}
    </div>
  );
}

function Chips({ options, value, onChange }: { options: readonly (string | number)[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button key={o} type="button" className="chip" aria-pressed={value === String(o)}
          onClick={() => onChange(value === String(o) ? "" : String(o))}>{o}</button>
      ))}
    </div>
  );
}

function SideFields({ side, onChange, who }: { side: Side; onChange: (s: Side) => void; who: "twin" | "self" }) {
  const set = (k: keyof Side) => (v: unknown) => onChange({ ...side, [k]: v });
  const twin = who === "twin";
  return (
    <div className="grid gap-6">
      <div>
        <Label hint={twin ? "The city on your Audio Twin card" : "Where you are, roughly"}>{twin ? "Their city" : "Your city"}</Label>
        <CityPicker value={side.city} onChange={set("city")} />
      </div>
      <div>
        <Label>{twin ? "Their age" : "Your age"}</Label>
        <input className="field max-w-32" inputMode="numeric" value={side.age} placeholder="24"
          onChange={(e) => set("age")(e.target.value.replace(/\D/g, "").slice(0, 2))} />
      </div>
      <div>
        <Label>{twin ? "Their star sign" : "Your star sign"}</Label>
        <Chips options={SIGNS} value={side.sign} onChange={set("sign")} />
      </div>
      <div>
        <Label hint="Optional">{twin ? "They usually listen" : "You usually listen"}</Label>
        <Chips options={TIMES} value={side.time} onChange={set("time")} />
      </div>
      <div>
        <Label hint={twin ? "Optional, but it makes matches much stronger" : "Check Account → Account overview if unsure"}>{twin ? "They joined Spotify" : "You joined Spotify"}</Label>
        <div className="flex gap-2">
          <select className="field max-w-44" aria-label="Month" value={side.month} onChange={(e) => set("month")(e.target.value)}>
            <option value="">Month</option>
            {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
          </select>
          <select className="field max-w-32" aria-label="Year" value={side.joined} onChange={(e) => set("joined")(e.target.value)}>
            <option value="">Year</option>
            {JOIN_YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>
    </div>
  );
}

const sideOk = (s: Side) => !!s.city && +s.age >= 18 && +s.age <= 99 && !!s.sign;

export function CardForm({ initial = emptyForm, mode = "create" }: { initial?: FormState; mode?: "create" | "edit" }) {
  const router = useRouter();
  const [f, setF] = useState<FormState>(initial);
  const [step, setStep] = useState(mode === "edit" ? 0 : -1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = <K extends keyof FormState>(k: K) => (v: FormState[K]) => setF((p) => ({ ...p, [k]: v }));

  const sameCountry = f.twin.city && f.self.city && f.twin.city.country === f.self.city.country;
  const canNext = step < 0 || [
    sideOk(f.twin),
    sideOk(f.self) && !sameCountry,
    true,
    f.over18,
  ][step];

  const [viaScreenshot, setViaScreenshot] = useState(false);
  async function submit() {
    setBusy(true); setError(null);
    const side = (s: Side) => ({
      cityId: s.city!.id, age: +s.age, sign: s.sign,
      time: s.time || null, joined: s.joined ? +s.joined : null,
      joinedMonth: s.joined && s.month ? +s.month : null,
    });
    const res = await fetch("/api/card", {
      method: mode === "edit" ? "PATCH" : "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        twin: side(f.twin), self: side(f.self),
        connection: f.connection, giftSong: f.giftSong, nickname: f.nickname, contact: f.contact,
        publicBoard: f.publicBoard, nearTwins: f.nearTwins, over18: f.over18, artists: f.artists, viaScreenshot,
      }),
    }).catch(() => null);
    const json = await res?.json().catch(() => null);
    if (!res?.ok) { setBusy(false); setError(json?.error ?? "Something went wrong. Try again."); return; }
    router.push(mode === "edit" ? "/me" : "/me?new=1");
    router.refresh();
  }

  const p = PALETTES[(step + 1) % PALETTES.length];
  const slide = step + 1; // slide 0 is the intro
  const next = () => setStep((s) => s + 1);
  return (
    <StoryFrame p={step < 0 ? PALETTES[0] : p} variant={slide} total={STEPS.length + 1} current={slide} calm={step >= 0} closeHref={mode === "edit" ? "/me" : "/"}
      footer={step < 0 ? (
        <button type="button" className="btn btn-primary w-full text-lg" onClick={next}>Let&apos;s go</button>
      ) : (
        <div className="flex items-center justify-between gap-3">
          <button type="button" className="btn btn-ghost" onClick={() => setStep((s) => s - 1)} disabled={mode === "edit" && step === 0}>Back</button>
          {error && <p className="flex-1 text-center text-sm font-semibold" role="alert">{error}</p>}
          {step < STEPS.length - 1
            ? <button type="button" className="btn btn-primary" disabled={!canNext} onClick={next}>Continue</button>
            : <button type="button" className="btn btn-primary" disabled={!canNext || busy} onClick={submit}>
                {busy ? "Searching…" : mode === "edit" ? "Save" : "Find my twin"}
              </button>}
        </div>
      )}>
      <div key={step} className="slide-in">
        {step < 0 && (
          <section className="flex min-h-[55vh] flex-col justify-end">
            <p className="text-sm font-semibold uppercase tracking-widest opacity-80">Wrapped 2026</p>
            <h1 className="mega mt-4 text-6xl"><Words text="Wrapped gave you a twin." /></h1>
            <p className="mt-6 text-lg">Let&apos;s go find them. Drop in a screenshot of your Audio Twin card and we&apos;ll do the typing.</p>
          </section>
        )}

        {step === 0 && (
          <section>
            <h1 className="mega text-4xl"><Words text="What did Wrapped tell you about your twin?" /></h1>
            <p className="mt-3 text-mute">Upload a screenshot of your Audio Twin card, or type it in. We match it against what your twin says about themselves.</p>
            <div className="mt-7 grid gap-6">
              <ScreenshotImport onImport={(d) => { setViaScreenshot(true); setF((p) => ({
                ...p,
                twin: {
                  city: d.cityMatch ?? p.twin.city,
                  age: d.age ? String(d.age) : p.twin.age,
                  sign: d.sign ?? p.twin.sign,
                  time: d.time ?? p.twin.time,
                  joined: d.year ? String(d.year) : p.twin.joined,
                  month: d.month ? String(d.month) : p.twin.month,
                },
              })); }} />
              <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-widest opacity-60" aria-hidden>
                <span className="h-px flex-1 bg-current" />or fill it in yourself<span className="h-px flex-1 bg-current" />
              </div>
              <SideFields who="twin" side={f.twin} onChange={set("twin")} />
              <div>
                <Label hint="Optional. Your twin sees the same line">What you have in common</Label>
                <input className="field" value={f.connection} maxLength={160} placeholder="e.g. Indie pop, or a song you both had on repeat"
                  onChange={(e) => set("connection")(e.target.value)} />
              </div>
              <div>
                <Label hint="Optional">The song Wrapped gifted you</Label>
                <input className="field" value={f.giftSong} maxLength={160} placeholder="Song title, artist"
                  onChange={(e) => set("giftSong")(e.target.value)} />
              </div>
            </div>
          </section>
        )}

        {step === 1 && (
          <section>
            <h1 className="mega text-5xl"><Words text="Now, you." /></h1>
            <p className="mt-3 text-mute">Your twin was shown these things about you. Fill them in honestly, so their card can find yours.</p>
            <div className="mt-7"><SideFields who="self" side={f.self} onChange={set("self")} /></div>
            {sameCountry && <p className="mt-4 text-sm font-semibold">Spotify always pairs you with someone in another country. Check the two cities.</p>}
          </section>
        )}

        {step === 2 && (
          <section>
            <h1 className="mega text-5xl"><Words text="Who's on repeat?" /></h1>
            <p className="mt-3 text-mute">Add up to 10 top artists, the less mainstream the better. They find you near-twins while your real twin is on the way.</p>
            <div className="mt-7"><ArtistPicker value={f.artists} onChange={set("artists")} /></div>
          </section>
        )}

        {step === 3 && (
          <section>
            <h1 className="mega text-5xl"><Words text="You decide what's shared." /></h1>
            <div className="mt-7 grid gap-5">
              <div>
                <Label hint="Optional">Nickname</Label>
                <input className="field" value={f.nickname} maxLength={40} placeholder="What your twin calls you"
                  onChange={(e) => set("nickname")(e.target.value)} />
              </div>
              <div>
                <Label hint="Optional. Hidden until you both agree">How to reach you</Label>
                <input className="field" value={f.contact} maxLength={120} placeholder="@instagram, or anything you like"
                  onChange={(e) => set("contact")(e.target.value)} />
                <p className="mt-2 text-xs text-mute">Only shown to your twin after you both tap “That’s my twin”, or to a near-twin after you both wave.</p>
              </div>
              <Toggle checked={f.nearTwins} onChange={set("nearTwins")} title="Show me as a near-twin"
                body="People with similar taste see your city, age, sign and shared artists. Never your contact." />
              <Toggle checked={f.publicBoard} onChange={set("publicBoard")} title="Post my search on the city board"
                body="Your twin can spot you on their city's page, even if they never search. Shows only what Wrapped already showed them." />
              <Toggle checked={f.over18} onChange={set("over18")} title="I’m 18 or older" body="Audio Twin is 18+ on Spotify, and here too." />
              <p className="text-xs text-mute">By posting you agree to the <a href="/terms" target="_blank" className="underline">Terms</a> and the <a href="/privacy" target="_blank" className="underline">Privacy policy</a>. You can delete your card any time.</p>
            </div>
          </section>
        )}
      </div>
    </StoryFrame>
  );
}

function Toggle({ checked, onChange, title, body }: { checked: boolean; onChange: (v: boolean) => void; title: string; body: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-4 rounded-2xl border border-current/20 p-4 hover:bg-black/5">
      <input type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span aria-hidden className={`mt-0.5 flex h-6 w-10 shrink-0 items-center rounded-full p-0.5 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-current ${checked ? "bg-current" : "bg-black/20"}`}>
        <span className={`h-5 w-5 rounded-full bg-white transition-transform ${checked ? "translate-x-4" : ""}`} />
      </span>
      <span>
        <span className="block font-medium">{title}</span>
        <span className="mt-1 block text-sm text-mute">{body}</span>
      </span>
    </label>
  );
}
