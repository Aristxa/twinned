import { ImageResponse } from "next/og";
import { ShareArt, imageOptions, shareCard } from "@/lib/share";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Looking for my Wrapped Audio Twin";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const c = await shareCard((await params).id);
  if (!c) return new Response("Not found", { status: 404 });
  return new ImageResponse(<ShareArt c={c} tall={false} />, await imageOptions(size.width, size.height));
}
