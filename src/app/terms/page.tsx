import Link from "next/link";
import { CONTACT_EMAIL } from "@/lib/legal";

export const metadata = { title: "Terms" };

export default function Terms() {
  return (
    <article className="mx-auto max-w-2xl pb-16 pt-6 leading-relaxed text-mute [&_h2]:mt-10 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-paper [&_li]:mt-1 [&_ul]:mt-2 [&_ul]:list-disc [&_ul]:pl-5">
      <h1 className="mega text-5xl text-paper">Terms</h1>
      <p className="mt-3 text-sm">Last updated 2 December 2026</p>

      <h2>What Twinned is</h2>
      <p>A free, independent fan project that helps people find the Audio Twin that Spotify Wrapped matched them with, and meet people with similar taste. Twinned is not affiliated with, endorsed by or sponsored by Spotify. Spotify, Wrapped and Audio Twin are trademarks of Spotify AB and are used here only to describe what the site is for.</p>

      <h2>Who can use it</h2>
      <p>You must be 18 or older.</p>

      <h2>Be honest and kind</h2>
      <ul>
        <li>Post only your own card, with true information about yourself.</li>
        <li>Don&apos;t pretend to be someone&apos;s twin to get their contact details.</li>
        <li>Don&apos;t harass, threaten, spam, or contact people who didn&apos;t agree to it.</li>
        <li>Don&apos;t put anyone else&apos;s personal details, or anything illegal, hateful or sexual, in your card.</li>
        <li>Don&apos;t scrape the site or create cards automatically.</li>
      </ul>
      <p className="mt-3">We can remove cards that break these rules, without notice. Use “Block or report” on any person, or write to us{CONTACT_EMAIL ? <> at <a className="underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></> : ""}.</p>

      <h2>Meeting people</h2>
      <p>Matches are based on what people type. We can&apos;t verify who anyone is. Be careful about what you share, and meet people from the internet only in public places. Twinned isn&apos;t responsible for what happens between users.</p>

      <h2>No guarantees</h2>
      <p>Twinned is provided as is, for free. Your twin may never join, and the service may change or stop at any time. To the extent the law allows, we aren&apos;t liable for indirect losses from using it.</p>

      <h2>Your data</h2>
      <p>See the <Link href="/privacy" className="underline">privacy policy</Link>. You can delete your card at any time.</p>
    </article>
  );
}
