import type { Metadata } from "next";
import Link from "next/link";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import { SITE } from "@/content/site";
import { GoogleTagManagerScript, GoogleTagManagerNoscript } from "@/components/GoogleTagManager";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { HideOnAdmin } from "@/components/HideOnAdmin";
import { getSite } from "@/lib/content";

const base = process.env.SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(base),
  title: { default: ".WORKS | Film, Photography, Digital by Yogeshwar R", template: "%s | .WORKS" },
  description: SITE.tagline,
  icons: {
    icon: [
      { url: "/brand/favicon-v2.ico?v=2", sizes: "48x48" },
      { url: "/brand/icon-32.png?v=2", sizes: "32x32", type: "image/png" },
      { url: "/brand/icon-192.png?v=2", sizes: "192x192", type: "image/png" },
    ],
    shortcut: "/brand/favicon-v2.ico?v=2",
    apple: [{ url: "/brand/apple-touch.png?v=2", sizes: "180x180", type: "image/png" }],
  },
  openGraph: { siteName: ".WORKS", type: "website", locale: "en_IN" },
};
const nav = [["/about", "About"], ["/work", "Work"], ["/services", "Services"], ["/contact", "Contact"]];

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const site = await getSite();
  return (
    <html lang="en-IN">
      <body>
        <HideOnAdmin><GoogleTagManagerNoscript /></HideOnAdmin>
        <a className="skip" href="#main">Skip to content</a>
        <div className="frame">
          <header className="site">
            <Link href="/" className="logo" aria-label=".WORKS home">.WORKS</Link>
            <nav aria-label="Primary"><ul>{nav.map(([h, l]) => <li key={h}><Link href={h}>{l}</Link></li>)}</ul></nav>
          </header>
          <main id="main">{children}</main>
          <footer className="site">
            <span>© {new Date().getFullYear()} {SITE.name} · {SITE.person} · <a href={site.instagram} target="_blank" rel="noopener noreferrer">{site.handle}</a></span>
            <span>{site.socials.map((x) => <span key={x.name}><a href={x.url} target="_blank" rel="noopener noreferrer">{x.name}</a> · </span>)}<Link href="/privacy-policy">Privacy</Link> · <Link href="/terms">Terms</Link></span>
          </footer>
        </div>
        <HideOnAdmin><Analytics /><SpeedInsights /><GoogleTagManagerScript /><WhatsAppButton phone={site.phone} message={site.whatsappMessage} /></HideOnAdmin>
      </body>
    </html>
  );
}
