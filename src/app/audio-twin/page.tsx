import Link from "next/link";
import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";

const UPDATED = "2026-12-02";
const SOURCE = "https://newsroom.spotify.com/2026-12-02/wrapped-audio-twin/";

export const metadata: Metadata = {
  title: "How to find your Spotify Audio Twin (Wrapped 2026)",
  description:
    "Spotify Wrapped 2026 shows your Audio Twin's city, age, star sign, listening time and join date, but not who they are. Here's what Audio Twin is and how to actually find yours.",
  alternates: { canonical: "/audio-twin" },
  openGraph: { type: "article", title: "How to find your Spotify Audio Twin", url: "/audio-twin" },
};

const faq: { q: string; a: string }[] = [
  {
    q: "What is a Spotify Audio Twin?",
    a: "Audio Twin is a story in Spotify Wrapped 2026. Spotify anonymously pairs you with one listener in another country who shares your taste, based on an artist that is core to your usual sound and one that is the most distinct from your regular rotation.",
  },
  {
    q: "What does Wrapped tell you about your Audio Twin?",
    a: "Their city, age, star sign, the time of day they usually listen, and when they joined Spotify (month and year). Sometimes also something you have in common, like a shared top genre or a song you both had on repeat, plus a gifted song picked from their top tracks.",
  },
  {
    q: "Can Spotify tell you who your Audio Twin is?",
    a: "No. Spotify says identifying information is not shared, and Wrapped has no way to message, follow or search for your twin.",
  },
  {
    q: "How do I find my Audio Twin?",
    a: "Spotify pairs you, so your twin most likely saw the same kind of card about you. On Twinned you post what Wrapped showed you about your twin, plus the same facts about yourself. When your twin does the same, the two cards line up in both directions and you see each other. Contact details stay hidden until you both confirm.",
  },
  {
    q: "Is my Audio Twin in the same country as me?",
    a: "No. Spotify only matches you with someone in another country, so search for your twin's city, not your own.",
  },
  {
    q: "Who can get an Audio Twin?",
    a: "According to Spotify you need to be 18 or older, and there has to be a match with a listener in another country. Twinned is also 18+.",
  },
  {
    q: "Is Twinned made by Spotify?",
    a: "No. Twinned is a free, independent project and is not affiliated with Spotify. It never asks for your Spotify login.",
  },
];

export default function AudioTwinGuide() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: "How to find your Spotify Audio Twin (Wrapped 2026)",
      datePublished: UPDATED,
      dateModified: UPDATED,
      author: { "@type": "Person", name: "aristxa", url: "https://github.com/aristxa" },
      publisher: { "@type": "Organization", name: "Twinned", url: SITE_URL },
      mainEntityOfPage: `${SITE_URL}/audio-twin`,
      citation: SOURCE,
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: "How to find your Spotify Audio Twin",
      step: [
        { "@type": "HowToStep", name: "Screenshot your Audio Twin card", text: "Open Wrapped 2026 and screenshot the Audio Twin story." },
        { "@type": "HowToStep", name: "Post it on Twinned", text: `Upload the screenshot at ${SITE_URL}/find. It is read on your phone and fills in the city, age, star sign, listening time and join date.` },
        { "@type": "HowToStep", name: "Add the same facts about you", text: "Your twin most likely saw these about you, so their card has to match yours too." },
        { "@type": "HowToStep", name: "Get matched", text: "When your twin posts, both cards line up and you see each other. Share your story image so they find the site." },
      ],
    },
  ];

  return (
    <article className="mx-auto max-w-2xl pb-16 pt-4 leading-relaxed">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <header className="relative overflow-hidden rounded-[32px] bg-cobalt p-7 text-paper sm:p-10">
        <div aria-hidden className="drift pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-bubble" />
        <p className="relative text-sm font-semibold uppercase tracking-widest">Guide · Updated 2 December 2026</p>
        <h1 className="mega relative mt-4 text-5xl sm:text-6xl">How to find your Spotify <span className="text-lime">Audio Twin</span></h1>
        <p className="relative mt-5 text-lg font-medium">
          Wrapped 2026 tells you your Audio Twin&apos;s city, age, star sign, listening time and join date, but not who they are.
          Spotify pairs you with each other, so your twin most likely got a card about you too. If you both post your cards on Twinned, they match up and you find each other.
        </p>
        <Link href="/find" className="btn relative mt-6 bg-paper text-ink hover:bg-white">Find my twin, free</Link>
      </header>

      <div className="mt-10 text-mute [&_h2]:mt-10 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-paper [&_li]:mt-1.5 [&_ol]:mt-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5 [&_b]:text-paper">
        <h2>What is Audio Twin?</h2>
        <p className="mt-3">
          Audio Twin is a new story in Spotify Wrapped 2026. Spotify says it &ldquo;anonymously pairs you with a listener in another country who shares your taste.&rdquo;
          The match is based on two artists: one that&apos;s core to your usual sound, and one that&apos;s the most distinct from your regular rotation.
          Your twin is always in a different country. You need to be 18 or older to get one.{" "}
          <a className="underline underline-offset-2" href={SOURCE} rel="noopener">Spotify&apos;s announcement</a>
        </p>

        <h2>What Wrapped shows you about your twin</h2>
        <ul>
          <li><b>City</b> (&ldquo;Your audio twin is close to Tbilisi, Georgia&rdquo;)</li>
          <li><b>Age</b> and <b>star sign</b></li>
          <li><b>When they usually listen</b>, like &ldquo;Early evening&rdquo;</li>
          <li><b>When they joined Spotify</b>, month and year</li>
          <li>Sometimes <b>something you have in common</b>, like a top genre or a song you both had on repeat</li>
          <li>A <b>gifted song</b> picked from your twin&apos;s top tracks</li>
        </ul>
        <p className="mt-3">There&apos;s no name, username or photo, and no way to message or search for your twin inside Spotify.</p>

        <h2>How to actually find them</h2>
        <p className="mt-3">The trick: Spotify <b>pairs</b> you, so your twin most likely saw a card about you. If both of you write down what Wrapped said, the two cards fit together like a key and a lock.</p>
        <ol>
          <li><b>Screenshot your Audio Twin card</b> in Wrapped.</li>
          <li><b>Upload it on <Link className="underline underline-offset-2" href="/find">Twinned</Link>.</b> It&apos;s read on your phone (the image never leaves it) and fills in your twin&apos;s city, age, star sign, listening time and join date. You can also type it in.</li>
          <li><b>Add the same facts about you.</b> That&apos;s what your twin&apos;s card should say.</li>
          <li><b>Share your story image.</b> Your twin has to post too, so the more people see &ldquo;Looking for my twin in Tbilisi&rdquo;, the faster they show up.</li>
        </ol>
        <p className="mt-3">Matching checks both directions: your twin&apos;s city (within 100 km), age, star sign and join date have to fit what you saw, and your facts have to fit what they saw. Contact details stay hidden until you both tap &ldquo;yes, that&apos;s them&rdquo;.</p>

        <h2>While you wait: near-twins</h2>
        <p className="mt-3">If you add up to 10 top artists and opt in, you can also meet near-twins: people anywhere who listen like you. You can filter them by city.</p>

        <h2>Questions</h2>
        <dl className="mt-3 space-y-5">
          {faq.map((f) => (
            <div key={f.q}>
              <dt className="font-semibold text-paper">{f.q}</dt>
              <dd className="mt-1">{f.a}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-12 text-sm">
          Written by <a className="underline underline-offset-2" href="https://github.com/aristxa" rel="noopener">@aristxa</a>, who made Twinned.
          Twinned is free and independent, not affiliated with Spotify. Spotify and Wrapped are trademarks of Spotify AB.
        </p>
      </div>
    </article>
  );
}
