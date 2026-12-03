"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

async function post(kind: string, other: string) {
  const res = await fetch("/api/match", {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ kind, other }),
  });
  return res.ok;
}

export function MatchActions({ other, mine }: { other: string; mine: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const go = (kind: string) => async () => { setBusy(true); await post(kind, other); router.refresh(); setBusy(false); };
  if (mine) return <p className="text-sm text-mute">You said that&apos;s you. Waiting for them to say it too.</p>;
  return (
    <div className="flex flex-wrap gap-2">
      <button className="btn btn-primary" disabled={busy} onClick={go("confirm")}>That&apos;s my twin</button>
      <button className="btn btn-ghost" disabled={busy} onClick={go("reject")}>Not them</button>
    </div>
  );
}

export function WaveButton({ other, waved, theyWaved }: { other: string; waved: boolean; theyWaved: boolean }) {
  const router = useRouter();
  const [on, setOn] = useState(waved);
  const [busy, setBusy] = useState(false);
  async function toggle() {
    setBusy(true);
    if (await post(on ? "unwave" : "wave", other)) { setOn(!on); router.refresh(); }
    setBusy(false);
  }
  return (
    <button className={`chip ${on ? "" : "hover:border-coral"}`} aria-pressed={on} disabled={busy} onClick={toggle}>
      {on ? "Waved 👋" : theyWaved ? "Wave back 👋" : "Wave 👋"}
    </button>
  );
}

export function CopyButton({ text, label, done = "Copied" }: { text: string; label: string; done?: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button className="btn btn-ghost" onClick={async () => { await navigator.clipboard.writeText(text); setOk(true); setTimeout(() => setOk(false), 1800); }}>
      {ok ? done : label}
    </button>
  );
}

export function ShareButton({ url, text }: { url: string; text: string }) {
  const [ok, setOk] = useState(false);
  async function share() {
    await fetch("/api/share", { method: "POST" });
    if (navigator.share) { await navigator.share({ url, text }).catch(() => {}); return; }
    await navigator.clipboard.writeText(`${text} ${url}`); setOk(true); setTimeout(() => setOk(false), 1800);
  }
  return <button className="btn btn-primary" onClick={share}>{ok ? "Link copied" : "Share my search"}</button>;
}

export function BlockButton({ other }: { other: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  async function block(report: boolean) {
    await fetch("/api/match", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ kind: report ? "report" : "block", other }),
    });
    router.refresh();
  }
  if (!open) return <button className="text-xs underline underline-offset-2 opacity-70 hover:opacity-100" onClick={() => setOpen(true)}>Block or report</button>;
  return (
    <span className="flex flex-wrap items-center gap-3 text-xs font-semibold">
      <button className="underline" onClick={() => block(false)}>Block</button>
      <button className="underline" onClick={() => block(true)}>Block and report</button>
      <button className="opacity-70" onClick={() => setOpen(false)}>Cancel</button>
    </span>
  );
}

export function DeleteButton() {
  const router = useRouter();
  const [sure, setSure] = useState(false);
  async function del() {
    await fetch("/api/card", { method: "DELETE" });
    router.push("/"); router.refresh();
  }
  return sure
    ? <span className="flex items-center gap-3 text-sm">Delete everything? <button className="text-coral underline" onClick={del}>Yes, delete</button><button className="underline" onClick={() => setSure(false)}>Cancel</button></span>
    : <button className="text-sm text-mute underline underline-offset-2 hover:text-paper" onClick={() => setSure(true)}>Delete my card</button>;
}
