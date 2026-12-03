import "server-only";
import { sql } from "./db";
import { joinedLabel } from "./format";
import { SITE_HOST } from "./site";

let fontCache: Promise<ArrayBuffer | null> | null = null;
/** Bricolage Grotesque 800 as TTF (Satori can't read woff2), fetched once per instance. */
export function displayFont() {
  fontCache ??= (async () => {
    try {
      const css = await (await fetch("https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@800")).text();
      const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
      return url ? await (await fetch(url)).arrayBuffer() : null;
    } catch { return null; }
  })();
  return fontCache;
}

export async function imageOptions(width: number, height: number, headers?: Record<string, string>) {
  const font = await displayFont();
  return { width, height, headers, fonts: font ? [{ name: "Display", data: font, weight: 800 as const, style: "normal" as const }] : undefined };
}

/** Only cards whose owner chose to share them (or posted on the city board) are public. */
export async function shareCard(id: string, owner = false) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const [c] = await sql`
    select c.id, c.twin_age age, c.twin_sign sign, c.twin_time "time", c.twin_joined joined, c.twin_joined_month joined_month, c.connection,
      t.id city_id, t.name city, t.country_name country, s.name from_city, s.country_name from_country
    from cards c join cities t on t.id = c.twin_city_id join cities s on s.id = c.self_city_id where c.id = ${id} and (${owner} or c.shared or c.public_board)`;
  return c ?? null;
}

type C = NonNullable<Awaited<ReturnType<typeof shareCard>>>;

const SITE = SITE_HOST;

/** Satori markup for the share image. `tall` = 1080x1920 story, else 1200x630. */
export function ShareArt({ c, tall }: { c: C; tall: boolean }) {
  const big = tall ? 190 : 110;
  const line = [c.age, c.sign, c.joined && `since ${joinedLabel(c.joined, c.joined_month, true)}`].filter(Boolean).join(" · ");
  const W = tall ? 1080 : 1200;
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", position: "relative", background: "#3a4bff", color: "#f2eee6", padding: tall ? 90 : 60, fontFamily: "Display" }}>
      <div style={{ position: "absolute", right: -160, top: -160, width: tall ? 620 : 420, height: tall ? 620 : 420, borderRadius: 9999, background: "#ff8fd0" }} />
      <div style={{ position: "absolute", left: -200, bottom: tall ? -150 : -120, width: W * 1.5, height: tall ? 640 : 300, borderRadius: 9999, background: "#d8f35b", transform: "rotate(-6deg)" }} />
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ display: "flex", position: "relative", width: 60, height: 40 }}>
          <div style={{ position: "absolute", left: 0, width: 40, height: 40, borderRadius: 40, background: "#f2eee6" }} />
          <div style={{ position: "absolute", left: 20, width: 40, height: 40, borderRadius: 40, background: "#f2eee6", opacity: 0.5 }} />
        </div>
        <div style={{ fontSize: 40 }}>Twinned</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ fontSize: tall ? 50 : 34 }}>Wrapped matched me with my Audio Twin in</div>
        <div style={{ fontSize: c.city.length > 9 ? big * 0.62 : big, lineHeight: 0.95, marginTop: 20, color: "#d8f35b", letterSpacing: -6 }}>{c.city}</div>
        <div style={{ fontSize: tall ? 60 : 38, marginTop: 26 }}>{line}</div>
        {c.connection && <div style={{ fontSize: tall ? 42 : 28, marginTop: 14, opacity: 0.85 }}>{`We share “${c.connection}”`}</div>}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 14, color: "#0e0d12" }}>
        <div style={{ fontSize: tall ? 96 : 54, letterSpacing: -3, lineHeight: 1 }}>Is it you?</div>
        <div style={{ fontSize: tall ? 38 : 26 }}>{`I'm in ${c.from_city}, ${c.from_country}.`}</div>
        <div style={{ display: "flex", alignSelf: "flex-start", marginTop: 8, background: "#0e0d12", color: "#f2eee6", borderRadius: 999, padding: tall ? "18px 34px" : "12px 24px", fontSize: tall ? 38 : 26 }}>{`Find me on ${SITE}`}</div>
      </div>
    </div>
  );
}
