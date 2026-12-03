# Twinned

**Find the Audio Twin that Spotify Wrapped 2026 matched you with.** Live at [gettwinned.vercel.app](https://gettwinned.vercel.app).

Wrapped 2026 tells you your Audio Twin's city, age, star sign, listening time and join date, but not who they are. Spotify pairs you with each other, so your twin most likely saw the same kind of card about you. On Twinned you post what Wrapped showed you about your twin, plus the same facts about yourself. When your twin does the same, the two cards line up in both directions and you find each other.

Free, independent, and not affiliated with Spotify. It never asks for your Spotify login.

## Features

- **Screenshot import:** upload your Audio Twin card and the fields fill themselves in. The text is read on your phone with [tesseract.js](https://github.com/naptha/tesseract.js); the image is never uploaded.
- **Two-way matching:** city (within 100 km), star sign, age (±1 for birthdays) and join date must fit in both directions. See [`src/lib/match.ts`](src/lib/match.ts).
- **Private until both confirm:** contact details are only revealed after both twins tap "yes, that's them".
- **Near-twins:** add up to 10 artists and meet people anywhere who listen like you.
- **City boards and story images:** share "Looking for my twin in Tbilisi" so your twin finds the site.

## Stack

Next.js 16 (App Router) · React 19 · Tailwind CSS 4 · Neon Postgres · zod · Vercel. City data from [GeoNames](https://www.geonames.org/) (CC BY 4.0), artist search via Deezer's public API.

## Run it locally

```bash
npm install
# .env.local needs: DATABASE_URL (Postgres), optional CONTACT_EMAIL, IP_SALT
node --env-file=.env.local db/migrate.mjs
# cities: download cities15000.txt, admin1CodesASCII.txt (as admin1.txt) and countryInfo.txt from GeoNames
node --env-file=.env.local db/seed-cities.mjs <geonames-dir>
npm run dev
```

## License

MIT. Spotify and Wrapped are trademarks of Spotify AB.
