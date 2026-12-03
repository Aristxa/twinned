import Link from "next/link";
import { notFound } from "next/navigation";
import { shareCard } from "@/lib/share";
import { joinedLabel } from "@/lib/format";

export async function generateMetadata({ params }: PageProps<"/s/[id]">) {
  const c = await shareCard((await params).id);
  if (!c) return {};
  return {
    title: `Looking for my Audio Twin in ${c.city}`,
    description: `${c.age}, ${c.sign}, in ${c.city}. Is it you? Add your card and find each other.`,
    // People share these links on purpose, but they shouldn't show up in search results.
    robots: { index: false, follow: true },
  };
}

export default async function SharePage({ params }: PageProps<"/s/[id]">) {
  const c = await shareCard((await params).id);
  if (!c) notFound();
  return (
    <div className="relative mx-auto mt-2 max-w-3xl overflow-hidden rounded-[32px] bg-flame px-6 pb-12 pt-14 text-center sm:px-12">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="drift absolute -left-16 -top-16 h-56 w-56 rounded-full bg-lilac" />
        <div className="drift-2 absolute -bottom-20 -right-10 h-64 w-64 rounded-[38%] bg-ink" />
      </div>
      <p className="relative font-semibold">Someone in {c.from_city}, {c.from_country} was matched with an Audio Twin in</p>
      <h1 className="mega pop relative mt-5 text-7xl sm:text-9xl">{c.city}</h1>
      <p className="relative mt-6 text-2xl font-bold">{[c.age, c.sign, c.time && `usually listens: ${c.time.toLowerCase()}`, c.joined && `joined ${joinedLabel(c.joined, c.joined_month)}`].filter(Boolean).join(" · ")}</p>
      {c.connection && <p className="relative mt-3 font-medium">They share “{c.connection}”</p>}
      <div className="relative mx-auto mt-10 max-w-md rounded-[24px] bg-ink p-7 text-left">
        <p className="mega text-3xl">Does that sound like you?</p>
        <p className="mt-2 text-mute">Check your own Wrapped. If your Audio Twin is in {c.from_city}, add your card. If it all lines up, you&apos;ll both see each other right away.</p>
        <Link href="/find" className="btn btn-primary mt-5 w-full">Add my card</Link>
      </div>
      <p className="relative mt-8 text-sm font-semibold"><Link className="underline" href={`/city/${c.city_id}`}>Everyone looking for a twin in {c.city}</Link></p>
    </div>
  );
}
