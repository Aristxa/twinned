import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#3a4bff", position: "relative" }}>
        <div style={{ position: "absolute", left: 30, top: 48, width: 84, height: 84, borderRadius: 84, background: "#d8f35b" }} />
        <div style={{ position: "absolute", left: 66, top: 48, width: 84, height: 84, borderRadius: 84, background: "#ff8fd0", opacity: 0.88 }} />
      </div>
    ),
    size,
  );
}
