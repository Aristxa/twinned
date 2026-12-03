"use client";
import Link from "next/link";
import { useEffect, type CSSProperties, type ReactNode } from "react";

export type Palette = { bg: string; tone: "light" | "dark"; a: string; b: string };

/** Slide palettes: flat, loud colour blocks with two contrasting shape colours. */
export const PALETTES: Palette[] = [
  { bg: "#3a4bff", tone: "dark", a: "#ff8fd0", b: "#d8f35b" },
  { bg: "#d8f35b", tone: "light", a: "#3a4bff", b: "#ff4632" },
  { bg: "#ff8fd0", tone: "light", a: "#ff4632", b: "#3a4bff" },
  { bg: "#ff4632", tone: "dark", a: "#b9a8ff", b: "#0e0d12" },
  { bg: "#b9a8ff", tone: "light", a: "#d8f35b", b: "#ff4632" },
  { bg: "#0e0d12", tone: "dark", a: "#ff4632", b: "#b9a8ff" },
];

/** Big animated shapes behind the slide content. `variant` changes the composition. */
export function Shapes({ p, variant = 0 }: { p: Palette; variant?: number }) {
  const v = variant % 4;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {v === 0 && <>
        <div className="drift absolute -right-24 -top-24 h-72 w-72 rounded-full" style={{ background: p.a }} />
        <div className="drift-2 absolute -bottom-44 -left-20 h-64 w-64 rotate-12 rounded-[38%]" style={{ background: p.b }} />
      </>}
      {v === 1 && <>
        <svg className="spin-slow absolute -right-20 top-10 h-80 w-80" viewBox="0 0 100 100">
          <path fill={p.a} d="M50 0 L61 39 L100 50 L61 61 L50 100 L39 61 L0 50 L39 39 Z" />
        </svg>
        <div className="breathe absolute -bottom-40 -left-10 h-48 w-96 -rotate-12 rounded-full" style={{ background: p.b }} />
      </>}
      {v === 2 && <>
        <div className="drift absolute -left-20 top-1/4 h-40 w-[140%] -rotate-[14deg]" style={{ background: p.a }} />
        <div className="drift-2 absolute -right-16 -bottom-40 h-56 w-56 rounded-full" style={{ background: p.b }} />
      </>}
      {v === 3 && <>
        <div className="breathe absolute -right-16 -top-10 h-60 w-60 rounded-full border-[28px]" style={{ borderColor: p.a }} />
        <div className="drift absolute -bottom-44 left-1/4 h-60 w-60 rounded-full" style={{ background: p.b }} />
        <div className="drift-2 absolute -bottom-20 -left-14 h-32 w-32 rounded-full" style={{ background: p.a }} />
      </>}
    </div>
  );
}

/** Headline that rises in word by word. */
export function Words({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className={className} aria-label={text}>
      {text.split(" ").map((w, i) => (
        <span key={i} aria-hidden className="word" style={{ "--i": i } as CSSProperties}>{w}&nbsp;</span>
      ))}
    </span>
  );
}

/**
 * A phone-shaped story frame (full screen on phones): progress segments on top,
 * colour block background, animated shapes, content on top.
 */
export function StoryFrame({
  p, variant, total, current, calm = false, running = false, dur = 5000, paused = false, closeHref = "/", children, footer, onTapPrev, onTapNext,
}: {
  p: Palette; variant: number; total: number; current: number; calm?: boolean; running?: boolean; dur?: number; paused?: boolean;
  closeHref?: string; children: ReactNode; footer?: ReactNode; onTapPrev?: () => void; onTapNext?: () => void;
}) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-ink sm:p-6">
      <div
        className={`tone-${p.tone} relative flex h-full w-full flex-col overflow-hidden transition-colors duration-500 sm:h-[min(860px,94vh)] sm:max-w-[440px] sm:rounded-[28px] sm:shadow-2xl ${paused ? "paused" : ""}`}
        style={{ background: p.bg, color: p.tone === "light" ? "#0e0d12" : "#f2eee6" }}
      >
        {calm
          ? <div aria-hidden key={current} className="pop pointer-events-none absolute -right-14 -top-14 h-40 w-40 rounded-full" style={{ background: p.a }} />
          : <Shapes key={`${current}-${variant}`} p={p} variant={variant} />}
        <div className="relative z-10 flex items-center gap-1.5 px-4 pt-4">
          {Array.from({ length: total }, (_, i) => (
            <span key={i} className="seg" data-state={i < current ? "done" : i === current && running ? "run" : i === current ? "done" : "todo"}
              style={{ "--dur": `${dur}ms` } as CSSProperties}><i /></span>
          ))}
        </div>
        <div className="relative z-10 flex items-center justify-between px-4 pt-3 text-sm font-semibold">
          <span className="flex items-center gap-2">
            <svg width="22" height="22" viewBox="0 0 32 32" aria-hidden><circle cx="12" cy="16" r="9" fill="currentColor" /><circle cx="20" cy="16" r="9" fill="currentColor" opacity="0.45" /></svg>
            Twinned
          </span>
          <Link href={closeHref} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-full text-xl hover:bg-black/10">×</Link>
        </div>
        {onTapPrev && <button aria-label="Previous" className="absolute inset-y-0 left-0 z-10 w-1/4" onClick={onTapPrev} />}
        {onTapNext && <button aria-label="Next" className="absolute inset-y-0 right-0 z-10 w-3/4" onClick={onTapNext} />}
        <div className="relative z-20 flex min-h-0 flex-1 flex-col overflow-y-auto px-6 pb-4 pt-6 [scrollbar-width:none] [&_a]:pointer-events-auto [&_button]:pointer-events-auto [&_input]:pointer-events-auto" style={onTapNext ? { pointerEvents: "none" } : undefined}>
          {children}
        </div>
        {footer && <div className="relative z-20 px-6 pb-6 pt-3" style={calm ? { background: p.bg, boxShadow: `0 -16px 16px ${p.bg}` } : undefined}>{footer}</div>}
      </div>
    </div>
  );
}
