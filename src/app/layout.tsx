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
          <a href="https://github.com/aristxa" target="_blank" rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-2 rounded-full border border-line px-3.5 py-2 text-sm font-medium text-paper transition-colors hover:bg-ink-2">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>
            Made by @aristxa
          </a>
        </footer>
        <Analytics />
      </body>
    </html>
  );
}
