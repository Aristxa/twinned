import { CURRENT_YEAR, FIRST_JOIN_YEAR, MONTHS, SIGNS, TIMES } from "./constants";

export type ParsedCard = {
  city: string | null;      // "Tbilisi"
  place: string | null;     // "Georgia" (country, or a region)
  age: number | null;
  sign: string | null;
  time: string | null;
  month: number | null;     // 1-12
  year: number | null;
};

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

/**
 * Pull Audio Twin card fields out of OCR text. The card is two columns, so labels and
 * values interleave ("Usually listens Joined Spotify / Early February / evening 2025");
 * we search for values after each label instead of relying on line order.
 */
export function parseCardText(raw: string): ParsedCard {
  const text = raw.replace(/\r/g, "").replace(/\b\d{1,2}:\d{2}\b/g, " "); // drop the status-bar clock
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const out: ParsedCard = { city: null, place: null, age: null, sign: null, time: null, month: null, year: null };

  // "Your audio twin is close to" + "Tbilisi, Georgia" (same line or the next one)
  const i = lines.findIndex((l) => /close\s*to/i.test(l));
  if (i >= 0) {
    const after = lines[i].split(/close\s*to/i)[1]?.trim();
    const loc = (after && after.length > 1 ? after : lines[i + 1]) ?? "";
    const [city, ...rest] = loc.replace(/[^\p{L}\p{M}\s,.'-]/gu, "").split(",").map((s) => s.trim()).filter(Boolean);
    out.city = city || null;
    out.place = rest.join(", ") || null;
  }

  const low = text.toLowerCase();
  const tail = (label: RegExp) => { const m = label.exec(low); return m ? low.slice(m.index) : ""; };

  const ageZone = tail(/\bage\b/);
  const age = ageZone.match(/\b(1[89]|[2-9]\d)\b/);
  if (age) out.age = +age[1];

  const signZone = tail(/star\s*sign/) || low;
  const sign = SIGNS.find((s) => signZone.includes(s.toLowerCase()));
  if (sign) out.sign = sign;

  const joinZone = tail(/joined/);
  const month = MONTHS.findIndex((m) => joinZone.includes(m.toLowerCase()));
  if (month >= 0) out.month = month + 1;
  const year = [...joinZone.matchAll(/\b(20\d{2})\b/g)].map((m) => +m[1]).find((y) => y >= FIRST_JOIN_YEAR && y <= CURRENT_YEAR);
  if (year) out.year = year;

  // Time words can be split across lines by the other column, so match on tokens.
  const listenZone = tail(/usually\s*listens/);
  if (listenZone) {
    const has = (w: string) => new RegExp(`\\b${w}\\b`).test(listenZone);
    const base = ["morning", "afternoon", "evening", "night"].find(has);
    const mod = ["early", "late"].find(has);
    const label = base && cap(`${mod && (mod === "early" ? base !== "night" : base === "night") ? `${mod} ` : ""}${base}`);
    if (label && (TIMES as readonly string[]).includes(label)) out.time = label;
  }
  return out;
}
