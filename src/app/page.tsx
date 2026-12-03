import Link from "next/link";
import type { CSSProperties } from "react";
import { popularCities, stats } from "@/lib/queries";
import { SITE_URL } from "@/lib/site";
import { countVisit } from "@/lib/visits";

export const dynamic = "force-dynamic";

const steps = [
  { t: "Screenshot your twin card", b: "Upload your Audio Twin screenshot and it fills itself in, right on your phone. Or type it. About a minute.", bg: "#3a4bff", fg: "#f2eee6", shape: "#ff8fd0" },
  { t: "Tell us about you", b: "Your twin saw the same facts about you. When both cards line up, you find each other.", bg: "#d8f35b", fg: "#0e0d12", shape: "#ff4632" },
  { t: "Don't wait alone", b: "Add your top artists and meet near-twins: people who listen like you, anywhere you search.", bg: "#ff8fd0", fg: "#0e0d12", shape: "#3a4bff" },
];

function Word({ children, i }: { children: string; i: number }) {
  return <span className="word" style={{ "--i": i } as CSSProperties}>{children}&nbsp;</span>;
}

export default async function Home() {
  const [s, cities] = await Promise.all([stats(), popularCities(), countVisit("home")]);
  return (
    <div className="pb-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebApplication",
        name: "Twinned",
        url: SITE_URL,
        description: "Free, independent site to find the Audio Twin that Spotify Wrapped 2026 matched you with. Not affiliated with Spotify.",
        applicationCategory: "LifestyleApplication",
        operatingSystem: "Any",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        creator: { "@type": "Person", name: "aristxa", url: "https://github.com/aristxa" },
      }) }} />
      <section className="relative mt-2 overflow-hidden rounded-[32px] bg-cobalt px-6 pb-10 pt-12 text-paper sm:px-12 sm:pb-16 sm:pt-16">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="drift absolute -right-20 -top-24 h-80 w-80 rounded-full bg-bubble sm:h-[28rem] sm:w-[28rem]" />
          <div className="drift-2 absolute -bottom-24 right-1/4 h-60 w-60 rotate-12 rounded-[38%] bg-lime" />
          <svg className="spin-slow absolute bottom-10 right-6 h-28 w-28 sm:h-40 sm:w-40" viewBox="0 0 100 100"><path fill="#ff4632" d="M50 0 L61 39 L100 50 L61 61 L50 100 L39 61 L0 50 L39 39 Z" /></svg>
        </div>
        <div className="relative max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-widest">Wrapped 2026 · Free · No Spotify login</p>
          <h1 className="mega mt-5 text-[15vw] sm:text-8xl lg:text-9xl" aria-label="Wrapped gave you a twin. Go find them.">
            {"Wrapped gave you a twin.".split(" ").map((w, i) => <Word key={i} i={i}>{w}</Word>)}
            <br />
            <span className="text-lime">{"Go find them.".split(" ").map((w, i) => <Word key={i} i={i + 5}>{w}</Word>)}</span>
          </h1>
          <p className="mt-7 max-w-md text-lg">Your Audio Twin is in another country, playing the same songs. Post your card, get found, and meet people who listen like you while you wait.</p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link href="/find" className="btn bg-paper px-7 text-lg text-ink hover:bg-white">Find my twin</Link>
            <Link href="/audio-twin" className="font-semibold underline underline-offset-4">How does it work?</Link>
            {s.cards > 0 && <span className="rounded-full bg-ink px-3 py-1.5 text-sm font-semibold"><span className="tabular-nums">{s.cards.toLocaleString()}</span> cards posted{s.reunited > 0 && <> · <span className="tabular-nums">{s.reunited.toLocaleString()}</span> {s.reunited === 1 ? "twin" : "twins"} found</>}</span>}
          </div>
        </div>
      </section>

      <section className="mt-4 grid gap-4 sm:grid-cols-3">
        {steps.map((x, i) => (
          <div key={x.t} className="relative overflow-hidden rounded-[28px] p-7" style={{ background: x.bg, color: x.fg }}>
            <div aria-hidden className="breathe absolute -right-10 -top-10 h-32 w-32 rounded-full" style={{ background: x.shape }} />
            <span className="mega relative text-7xl tabular-nums">{i + 1}</span>
            <h2 className="mega relative mt-6 text-3xl">{x.t}</h2>
            <p className="relative mt-3 font-medium opacity-80">{x.b}</p>
          </div>
        ))}
      </section>

      <section className="relative mt-4 grid gap-8 overflow-hidden rounded-[32px] bg-flame p-7 sm:p-12 lg:grid-cols-[1.3fr_1fr]">
        <div aria-hidden className="drift absolute -bottom-24 -left-20 h-72 w-72 rounded-full border-[36px] border-lilac" />
        <div className="relative">
          <h2 className="mega text-5xl sm:text-6xl">Your twin might never search. So we make you findable.</h2>
          <p className="mt-5 max-w-md text-lg font-medium">Every card gets a story image and a spot on its city&apos;s board. When your twin scrolls past “Looking for my twin in Lisbon, 24, Leo”, they&apos;ll know.</p>
        </div>
        <ul className="relative grid content-center gap-3 font-medium">
          <li className="rounded-2xl bg-ink p-5"><b>Private until you both say yes.</b> Contact stays hidden until you both confirm.</li>
          <li className="rounded-2xl bg-ink p-5"><b>No Spotify login.</b> We store only the fields you type.</li>
          <li className="rounded-2xl bg-ink p-5"><b>Delete in one tap.</b> Card, matches, waves. All gone.</li>
        </ul>
      </section>

      {cities.length > 0 && (
        <section className="mt-4 rounded-[32px] bg-lilac p-7 text-ink sm:p-12">
          <h2 className="mega text-4xl">City boards</h2>
          <p className="mt-2 font-medium opacity-75">See who&apos;s looking for someone in your city.</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {cities.map((c) => (
              <Link key={c.id} href={`/city/${c.id}`} className="rounded-full bg-ink px-4 py-2 font-semibold text-paper transition-transform hover:-rotate-2 hover:scale-105">
                {c.name} <span className="opacity-60 tabular-nums">{c.n}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
