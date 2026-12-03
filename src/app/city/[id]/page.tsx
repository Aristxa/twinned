import Link from "next/link";
import { notFound } from "next/navigation";
import { boardForCity } from "@/lib/queries";
import { joinedLabel } from "@/lib/format";

async function load(id: string) {
  return /^\d+$/.test(id) ? boardForCity(+id) : null;
}

export async function generateMetadata({ params }: PageProps<"/city/[id]">) {
  const b = await load((await params).id);
  if (!b) return {};
  return {
    title: `Audio Twin in ${b.city.name}? People looking for their twin`,
    description: `${b.rows.length || "No"} ${b.rows.length === 1 ? "person whose" : "people whose"} Spotify Wrapped Audio Twin lives in or near ${b.city.name}, ${b.city.country_name}. Is one of them looking for you?`,
    alternates: { canonical: `/city/${b.city.id}` },
    robots: b.rows.length ? undefined : { index: false },
  };
}

export default async function CityPage({ params }: PageProps<"/city/[id]">) {
  const b = await load((await params).id);
  if (!b) notFound();
  const { city, rows } = b;
  return (
    <div className="pb-16">
      <section className="tone-light relative mt-2 overflow-hidden rounded-[32px] bg-lime p-7 sm:p-12">
      <div aria-hidden className="spin-slow pointer-events-none absolute -right-16 -top-16 h-64 w-64"><svg viewBox="0 0 100 100"><path fill="#3a4bff" d="M50 0 L61 39 L100 50 L61 61 L50 100 L39 61 L0 50 L39 39 Z" /></svg></div>
      <p className="relative text-sm font-semibold uppercase tracking-widest">The {city.name} board</p>
      <h1 className="mega relative mt-3 max-w-3xl text-5xl sm:text-7xl">
        {rows.length === 0 ? "Nobody's posted yet." : <>{rows.length} {rows.length === 1 ? "person is" : "people are"} looking for someone in {city.name}.</>}
      </h1>
      <p className="relative mt-5 max-w-prose font-medium text-mute">Each of these people was matched by Wrapped with an Audio Twin who lives in or near {city.name}. If one of them looks like you, add your card. If it lines up, you&apos;ll find each other.</p>
      <Link href="/find" className="btn btn-primary relative mt-6">Add my card</Link>
      </section>

      {rows.length > 0 && (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((r, k) => (
            <li key={r.id} className={`rounded-[24px] p-6 ${["tone-dark bg-cobalt", "tone-light bg-bubble", "tone-light bg-lilac", "tone-dark bg-flame"][k % 4]}`}>
              <p className="text-sm text-mute">From {r.from_city}, {r.from_country}, looking for</p>
              <p className="mega mt-3 text-4xl">{r.age} · {r.sign}</p>
              <p className="mt-1 text-sm text-mute">{[r.time && `listens: ${String(r.time).toLowerCase()}`, r.joined && `joined ${joinedLabel(r.joined, r.joined_month, true)}`].filter(Boolean).join(" · ") || " "}</p>
              <Link href={`/s/${r.id}`} className="mt-4 inline-block font-bold underline underline-offset-2">Is this me?</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
