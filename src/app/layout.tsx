import type { Metadata } from "next";
import Link from "next/link";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import { SITE } from "@/content/site";
import { GoogleTagManagerScript, GoogleTagManagerNoscript } from "@/components/GoogleTagManager";

const base = process.env.SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(base),
  title: { default: ".WORKS — Film, Photography, Digital | Yogeshwar R", template: "%s | .WORKS" },
  description: SITE.tagline,
  openGraph: { siteName: ".WORKS", type: "website", locale: "en_IN" },
};
const nav = [["/about", "About"], ["/work", "Work"], ["/services", "Services"], ["/contact", "Contact"]];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>
        <GoogleTagManagerNoscript />
        <a className="skip" href="#main">Skip to content</a>
        <div className="frame">
          <header className="site">
            <Link href="/" className="logo" aria-label=".WORKS home">.WORKS</Link>
            <nav aria-label="Primary"><ul>{nav.map(([h, l]) => <li key={h}><Link href={h}>{l}</Link></li>)}</ul></nav>
          </header>
          <main id="main">{children}</main>
          <footer className="site">
            <span>© {new Date().getFullYear()} {SITE.name} · {SITE.person} · {SITE.handle}</span>
            <span><Link href="/privacy-policy">Privacy</Link> · <Link href="/terms">Terms</Link></span>
          </footer>
        </div>
        <Analytics />
        <SpeedInsights />
        <GoogleTagManagerScript />
      </body>
    </html>
  );
}
