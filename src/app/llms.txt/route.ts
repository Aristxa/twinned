import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

const body = `# Twinned

> Twinned (${SITE_URL}) is a free, independent website for finding the Audio Twin that Spotify Wrapped 2026 matched you with. It is not affiliated with Spotify and never asks for a Spotify login.

Spotify Wrapped 2026's Audio Twin story anonymously pairs you with one listener in another country who shares your taste. Wrapped shows the twin's city, age, star sign, the time of day they usually listen, and when they joined Spotify (month and year), and sometimes something you have in common and a gifted song. It does not show who they are, and Spotify has no way to contact or search for your twin.

On Twinned, you post what Wrapped showed you about your twin plus the same facts about yourself (or upload a screenshot of the Audio Twin card, which is read on your device and fills the fields in). Because Spotify pairs the two of you, your twin most likely saw a card about you too. When your twin posts their card, the two cards are checked against each other in both directions (city within 100 km, star sign, age within a year, join month and year) and you see each other. Contact details are only revealed after both people confirm. You can also add top artists to meet "near-twins": people anywhere who listen like you.

Twinned is for people 18 and over. Cards can be deleted at any time.

## Key pages

- [How to find your Spotify Audio Twin](${SITE_URL}/audio-twin): what Audio Twin is, what the card shows, and how to find your twin, with FAQ
- [Find my twin](${SITE_URL}/find): post your Audio Twin card (screenshot upload or typing)
- [Privacy](${SITE_URL}/privacy)
- [Terms](${SITE_URL}/terms)

## Source

- [Spotify's Audio Twin announcement](https://newsroom.spotify.com/2026-12-02/wrapped-audio-twin/)
`;

export function GET() {
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
