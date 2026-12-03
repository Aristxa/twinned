import { ImageResponse } from "next/og";
import { imageOptions } from "@/lib/share";
import { SITE_HOST } from "@/lib/site";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Twinned: Wrapped gave you a twin. Go find them.";

export default async function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#3a4bff", color: "#f2eee6", padding: 72, fontFamily: "Display", position: "relative" }}>
        <div style={{ position: "absolute", right: -120, top: -140, width: 520, height: 520, borderRadius: 999, background: "#ff8fd0" }} />
        <div style={{ position: "absolute", right: 120, bottom: -160, width: 380, height: 380, borderRadius: 140, background: "#d8f35b", transform: "rotate(12deg)" }} />
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 36 }}>
          <div style={{ display: "flex", width: 58, height: 40, position: "relative" }}>
            <div style={{ position: "absolute", left: 0, width: 40, height: 40, borderRadius: 99, background: "#f2eee6" }} />
            <div style={{ position: "absolute", left: 18, width: 40, height: 40, borderRadius: 99, background: "#b9a8ff", opacity: 0.9 }} />
          </div>
          Twinned
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 104, lineHeight: 0.95, letterSpacing: -3 }}>
          <span>Wrapped gave you a twin.</span>
          <span style={{ color: "#d8f35b" }}>Go find them.</span>
        </div>
        <div style={{ display: "flex", fontSize: 30 }}>
          <span style={{ background: "#0e0d12", borderRadius: 99, padding: "12px 26px" }}>{SITE_HOST} · free · not affiliated with Spotify</span>
        </div>
      </div>
    ),
    await imageOptions(size.width, size.height),
  );
}
