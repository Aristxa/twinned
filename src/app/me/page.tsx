import Link from "next/link";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { sql } from "@/lib/db";
import { currentCardId, currentToken } from "@/lib/session";
import { nearTwins, stats, twinMatches, type Person } from "@/lib/queries";
import { RevealStory } from "@/components/reveal-story";
import { joinedLabel } from "@/lib/format";
import { BlockButton, CopyButton, DeleteButton, MatchActions, ShareButton, WaveButton } from "@/components/actions";
import { NearFilter } from "@/components/near-filter";

export const metadata = { title: "My twins", robots: { index: false } };

const NEAR_TONES = ["tone-light bg-lilac", "tone-dark bg-flame", "tone-light bg-lime", "tone-light bg-bubble", "tone-dark bg-cobalt"];

const facts = (p: Pick<Person, "age" | "sign" | "time" | "joined" | "joined_month">) =>
  [p.age, p.sign, p.time && `listens: ${p.time.toLowerCase()}`, p.joined && `joined ${joinedLabel(p.joined, p.joined_month, true)}`].filter(Boolean).join(" · ");

export default async function MePage({ searchParams }: PageProps<"/me">) {
  const id = await currentCardId();
  if (!id) redirect("/find");
  const sp = await searchParams;
  const isNew = sp.new === "1";
  const scope = typeof sp.scope === "string" ? sp.scope : "all";
  const cityId = typeof sp.city === "string" && /^\d+$/.test(sp.city) ? +sp.city : undefined;

  const [card] = await sql`
    select c.*, s.name s_name, s.country s_cc, t.id t_id, t.name t_name, t.region t_region, t.country t_cc, t.country_name t_country
    from cards c join cities s on s.id = c.self_city_id join cities t on t.id = c.twin_city_id where c.id = ${id}`;
  const [filterCity] = cityId ? await sql`select id, name, region, country, country_name from cities where id = ${cityId}` : [];
  const country = cityId ? undefined : scope === "mine" ? card.s_cc : scope === "twin" ? card.t_cc : undefined;

  const [matches, near, [{ n: searching }], token, h, st] = await Promise.all([
    twinMatches(id),
    nearTwins(id, { cityId, country }),
    sql`select count(*)::int n from cards c join cities t on t.id = c.self_city_id where t.country = ${card.t_cc}`,
    currentToken(),
    headers(),
    stats(),
  ]);
  const origin = `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
  const privateLink = `${origin}/k/${token}`;
  const shareUrl = `${origin}/s/${id}`;

  const top = matches[0];
  return (
    <div className="grid gap-14 pb-10 pt-4">
      {isNew && <RevealStory d={{
        cards: st.cards, twinCity: card.t_name, shareUrl, storyId: id,
        match: top ? { nickname: top.nickname, city: top.city, country: top.country, age: top.age, sign: top.sign, pct: Math.round(top.score * 100) } : null,
        near: near.slice(0, 4).map((n) => ({ nickname: n.nickname, city: n.city, pct: n.pct, shared: n.shared })),
      }} />}
      <section className="relative overflow-hidden rounded-[32px] bg-cobalt p-7 text-paper sm:p-12">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="drift absolute -right-16 -top-20 h-64 w-64 rounded-full bg-bubble" />
          <svg className="spin-slow absolute -bottom-8 right-8 h-32 w-32" viewBox="0 0 100 100"><path fill="#d8f35b" d="M50 0 L61 39 L100 50 L61 61 L50 100 L39 61 L0 50 L39 39 Z" /></svg>
        </div>
        <p className="relative text-sm font-semibold uppercase tracking-widest">Looking for</p>
        <h1 className="mega relative mt-3 text-5xl sm:text-7xl">
          Someone in <span className="text-lime">{card.t_name}</span>,<br />
          {card.twin_age}, {card.twin_sign}.
        </h1>
        <p className="relative mt-5 max-w-xl font-medium opacity-90">
          {[card.twin_time && `Usually listens: ${card.twin_time.toLowerCase()}`, card.twin_joined && `joined Spotify ${joinedLabel(card.twin_joined, card.twin_joined_month)}`, card.connection && `you share “${card.connection}”`].filter(Boolean).join(" · ") || "Add more details to sharpen your match."}
          {" "}<Link href="/me/edit" className="font-bold underline underline-offset-2">Edit card</Link>
        </p>
      </section>

      <section aria-labelledby="twin-h">
        <h2 id="twin-h" className="mega text-4xl">Your Audio Twin</h2>
        {matches.length === 0 ? (
          <div className="tone-light relative mt-5 overflow-hidden rounded-[28px] bg-lime p-7 sm:p-10">
            <div aria-hidden className="breathe absolute -right-12 -top-12 h-40 w-40 rounded-full bg-flame" />
            <p className="mega relative text-5xl">Not here. Yet.</p>
            <p className="relative mt-3 max-w-prose font-medium text-mute">
              Your twin needs to add their card too. {searching > 0 ? `${searching.toLocaleString()} people in ${card.t_country} have already joined.` : `You're one of the first from ${card.t_country}'s side.`}{" "}
              The fastest way to find them is to put your search where they&apos;ll see it.
            </p>
            <div className="relative mt-6 flex flex-wrap gap-3">
              <ShareButton url={shareUrl} text={`Looking for my Wrapped Audio Twin in ${card.t_name} (${card.twin_age}, ${card.twin_sign}). Is it you?`} />
              <a className="btn btn-ghost" href={`/api/story/${id}`} download="twinned-story.png">Download story image</a>
              {card.public_board && <Link className="btn btn-ghost" href={`/city/${card.t_id}`}>See the {card.t_name} board</Link>}
            </div>
            {!card.public_board && <p className="mt-4 text-sm text-mute">Tip: turn on the city board in <Link href="/me/edit" className="underline">your card</Link> so your twin can spot you on {card.t_name}&apos;s page.</p>}
            <p className="mt-4 text-sm text-mute">We&apos;ll show them here the moment they join. Bookmark this page.</p>
          </div>
        ) : (
          <ul className="mt-5 grid gap-4">
            {matches.map((m) => (
              <li key={m.id} className="tone-light pop relative overflow-hidden rounded-[28px] bg-bubble p-7 sm:p-10">
                <div aria-hidden className="drift absolute -bottom-16 -right-10 h-48 w-48 rounded-full bg-cobalt" />
                <span className="relative inline-flex rounded-full bg-ink px-3 py-1 text-sm font-bold tabular-nums text-paper">{Math.round(m.score * 100)}% match</span>
                <p className="mega relative mt-4 text-5xl">{m.nickname ?? "Someone"} in {m.city}</p>
                <p className="relative mt-2 font-medium text-mute">{[m.region, m.country].filter(Boolean).join(", ")} · {facts(m)}</p>
                <div className="relative mt-6">
                  {m.mine && m.theirs ? (
                    <div className="rounded-2xl bg-ink-3 p-4">
                      <p className="font-medium">It&apos;s official, you found each other.</p>
                      <p className="mt-1 text-mute">{m.contact ? <>Reach them at <span className="select-all text-paper">{m.contact}</span></> : "They didn't leave contact details. Add yours so they can reach you."}</p>
                    </div>
                  ) : (
                    <>
                      {m.theirs && <p className="mb-3 text-sm text-coral">They already said you&apos;re their twin.</p>}
                      <MatchActions other={m.id} mine={m.mine} />
                    </>
                  )}
                  <div className="mt-4"><BlockButton other={m.id} /></div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section id="near" aria-labelledby="near-h" className="scroll-mt-6">
        <h2 id="near-h" className="mega text-4xl">Near-twins</h2>
        <p className="mt-2 max-w-prose text-mute">People here who listen like you. Rare artists you share count the most. Wave at someone, and if they wave back you&apos;ll both see how to reach each other.</p>
        <div className="mt-5"><NearFilter scope={scope} city={(filterCity as unknown as import("@/components/city-picker").City) ?? null} /></div>
        {near.length === 0 ? (
          <p className="card mt-5 p-6 text-mute">
            {cityId || country ? "Nobody with your taste here yet. Try everywhere." : "No overlaps yet. Add more artists to your card, especially smaller ones."}
          </p>
        ) : (
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {near.map((p, k) => (
              <li key={p.id} className={`flex flex-col rounded-[24px] p-6 ${NEAR_TONES[k % NEAR_TONES.length]}`}>
                <div className="flex items-start justify-between gap-3">
                  <p className="mega text-2xl">{p.nickname ?? "Someone"} · {p.city}</p>
                  <span className="mega text-3xl tabular-nums">{p.pct}%</span>
                </div>
                <p className="mt-1 text-sm text-mute">{p.country} · {facts(p)}</p>
                <p className="mt-3 text-sm font-semibold">Both love {p.shared.slice(0, 4).join(", ")}{p.shared.length > 4 ? ` +${p.shared.length - 4}` : ""}</p>
                <div className="mt-4 flex items-center gap-3">
                  {p.contact
                    ? <p className="text-sm">You both waved: <span className="select-all font-medium">{p.contact}</span></p>
                    : <WaveButton other={p.id} waved={p.i_waved} theyWaved={p.they_waved} />}
                  {!p.contact && p.they_waved && <span className="text-xs font-bold">waved at you</span>}
                  <span className="ml-auto"><BlockButton other={p.id} /></span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card p-6">
        <h2 className="font-semibold">Keep your private link</h2>
        <p className="mt-1 text-sm text-mute">There&apos;s no password. This link opens your card on any device, so keep it to yourself.</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <CopyButton text={privateLink} label="Copy private link" />
          <DeleteButton />
        </div>
      </section>
    </div>
  );
}
