import { CONTACT_EMAIL } from "@/lib/legal";

export const metadata = { title: "Privacy" };

const updated = "2 December 2026";

export default function Privacy() {
  return (
    <article className="mx-auto max-w-2xl pb-16 pt-6 leading-relaxed text-mute [&_h2]:mt-10 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-paper [&_li]:mt-1 [&_ul]:mt-2 [&_ul]:list-disc [&_ul]:pl-5">
      <h1 className="mega text-5xl text-paper">Privacy</h1>
      <p className="mt-3 text-sm">Last updated {updated}</p>
      <p className="mt-6">Twinned is a free, independent project. It is not affiliated with, endorsed by or connected to Spotify, and it never connects to your Spotify account.</p>

      <h2>Who is responsible</h2>
      <p>The person running Twinned is the data controller. Contact for anything about your data: {CONTACT_EMAIL ? <a className="underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> : "contact address coming soon"}.</p>

      <h2>What we collect</h2>
      <ul>
        <li><b>Your card:</b> what Wrapped showed you about your Audio Twin (city, age, star sign, listening time, join year, what you have in common, gifted song) and the same facts about you.</li>
        <li><b>Optional:</b> a nickname, a way to reach you, and up to 10 artists.</li>
        <li><b>Your choices:</b> whether you appear as a near-twin, on a city board, and who you confirmed, waved at, blocked or reported.</li>
        <li><b>Security:</b> a one-way hash of your network address, used only to stop mass fake sign-ups. We can&apos;t turn it back into your IP address.</li>
      </ul>
      <p className="mt-3">We don&apos;t ask for your name, email, phone number or Spotify login, and we never store screenshots.</p>

      <h2>Why, and on what legal basis</h2>
      <ul>
        <li>Matching you with your Audio Twin and near-twins, and showing what you chose to share: <b>your consent</b>, given when you post your card. You can withdraw it at any time by deleting your card.</li>
        <li>Preventing spam, abuse and fake cards: <b>our legitimate interest</b> in keeping the service safe.</li>
      </ul>

      <h2>Who sees what</h2>
      <ul>
        <li>Your <b>contact</b> is shown only to your twin after you both confirm, or to a near-twin after you both wave.</li>
        <li>If you turn on <b>near-twins</b>, other users see your nickname, city, age, star sign, listening time, join year and the artists you share.</li>
        <li>If you turn on the <b>city board</b>, or share your search, anyone can see what Wrapped showed you about your twin, plus your city and country.</li>
        <li>Nothing else about you is public. We never sell your data or use it for advertising.</li>
      </ul>

      <h2>Service providers</h2>
      <p>Twinned runs on Vercel (hosting and cookieless, anonymous page-view analytics) and Neon (database, hosted in the United States). They process data only on our instructions. Transfers outside the EU/UK rely on the providers&apos; Standard Contractual Clauses and the EU–US Data Privacy Framework. Artist search is looked up through Deezer&apos;s public catalogue; your search text is sent to Deezer, nothing else. If you use screenshot import, the text is read on your own device; the image is never uploaded. Your browser downloads the free text-reading engine from the jsDelivr CDN to do this.</p>

      <h2>Cookies</h2>
      <p>One strictly necessary cookie keeps your card open on this device. No advertising or tracking cookies. Analytics are cookieless and don&apos;t identify you.</p>

      <h2>How long we keep it</h2>
      <p>Until you delete your card. Deleting removes your card, matches, waves, blocks and artists straight away. Hosting backups expire on their own within a few days.</p>

      <h2>Your rights</h2>
      <p>You can see and change your card on your page, and delete it with one tap. You can also ask us for a copy of your data, a correction, deletion, or restriction, or object to processing. If you&apos;re in the EU, UK or a similar jurisdiction, you can also complain to your data protection authority.</p>

      <h2>Age</h2>
      <p>Twinned is only for people 18 and over, like Audio Twin itself. If we learn a card belongs to someone under 18, we delete it.</p>

      <h2>Changes</h2>
      <p>If this policy changes in a meaningful way, we&apos;ll update the date above and say so on the site.</p>
    </article>
  );
}
