import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { TwinMark } from "@/components/twin-mark";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"], weight: ["500", "700", "800"] });

const url = process.env.VERCEL_ENV === "production" ? SITE_URL : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(url),
  title: { default: "Twinned · Find your Spotify Wrapped Audio Twin", template: "%s · Twinned" },
  description: "Wrapped gave you an Audio Twin and nothing else. Upload your Audio Twin card, find your twin when they post theirs, and meet people who listen like you. Free, no Spotify login.",
  applicationName: "Twinned",
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "Twinned", locale: "en_US" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#0e0d12" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${bricolage.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-5">
          <Link href="/" className="flex items-center gap-2.5">
            <TwinMark size={28} />
            <span className="display text-xl font-bold">Twinned</span>
          </Link>
          <nav className="flex items-center gap-1 text-sm">
            <Link href="/me" className="rounded-full px-3 py-2 text-mute hover:text-paper">My twins</Link>
            <Link href="/find" className="btn btn-primary !py-2 !px-4 text-sm">Find my twin</Link>
          </nav>
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-5">{children}</main>
        <footer className="mx-auto w-full max-w-5xl px-5 py-10 text-xs text-mute">
          <p>Free and independent. Not affiliated with Spotify. Spotify and Wrapped are trademarks of Spotify AB.</p>
          <p className="mt-1">
            <Link href="/audio-twin" className="underline underline-offset-2">How to find your Audio Twin</Link> · <Link href="/privacy" className="underline underline-offset-2">Privacy</Link> · <Link href="/terms" className="underline underline-offset-2">Terms</Link> · City data © <a className="underline underline-offset-2" href="https://www.geonames.org">GeoNames</a> (CC BY 4.0) · Artist search by Deezer
          </p>
        </footer>
        <Analytics />
      </body>
    </html>
  );
}
