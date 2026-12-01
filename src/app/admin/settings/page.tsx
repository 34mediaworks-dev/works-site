import Link from "next/link";
import { eq, sql } from "drizzle-orm";
import { AdminShell } from "@/components/AdminShell";
import { SettingsForm } from "@/components/SettingsForm";
import { SeoForm } from "@/components/SeoForm";
import { Table } from "@/components/Table";
import { Info } from "@/components/Info";
import { ActionButton } from "@/components/ActionButton";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { SITE } from "@/content/site";
import { DEFAULT_WA_MESSAGE } from "@/lib/whatsapp";
import { seoId } from "@/lib/admin-index";
import { PAGE_NAMES, SEO_DEFAULTS, getAllSeo, getSettings, SEO_PATHS } from "@/lib/content";
import { sendTestEmail, sendSampleEmails } from "./actions";
type Row = { name: string; state: "ok" | "warn" | "info"; detail: string; help: string; link?: [string, string] };
const dot = { ok: "● Connected", warn: "▲ Needs attention", info: "○ Info" } as const;
export default async function Settings() {
  const s = await requireAdmin();
  const owner = s.role === "owner";
  const [values, seo, users, [failed], [sent]] = await Promise.all([
    getSettings(), getAllSeo(),
    owner ? db().select({ e: schema.adminUsers.email, n: schema.adminUsers.name, m: schema.adminUsers.mfaEnabled, a: schema.adminUsers.active }).from(schema.adminUsers) : Promise.resolve([]),
    db().select({ n: sql<number>`count(*)` }).from(schema.notifications).where(eq(schema.notifications.status, "failed")),
    db().select({ n: sql<number>`count(*)` }).from(schema.notifications).where(eq(schema.notifications.status, "sent")),
  ]);
  const env = process.env, nFailed = Number(failed?.n ?? 0), nSent = Number(sent?.n ?? 0);
  const alertTo = values.owner_notify_email || env.OWNER_NOTIFY_EMAIL || "";
  const rows: Row[] = [
    { name: "Database (your enquiries, projects, text)", state: "ok", detail: "Connected, this page just read from it.", help: "Where everything you edit here is stored (TiDB Cloud). A backup copy is sent to you every Sunday morning." },
    { name: "Email (Resend)", state: env.RESEND_API_KEY && env.EMAIL_FROM ? (nFailed ? "warn" : "ok") : "warn", detail: env.RESEND_API_KEY && env.EMAIL_FROM ? `Sending from ${env.EMAIL_FROM.replace(/^.*</, "").replace(/>.*$/, "")} · ${nSent} sent, ${nFailed} failed` : "Not set up, enquiry confirmation and alert emails will not be sent.", help: "Sends the thank-you email to visitors and an alert to you for every enquiry. Set up with RESEND_API_KEY and EMAIL_FROM in Vercel → Settings → Environment Variables." },
    { name: "Enquiry alerts go to", state: alertTo ? "ok" : "warn", detail: alertTo || "No address set, you won’t be told about new enquiries.", help: "Change it above under “Where new-enquiry alerts go”." },
    { name: "Image storage (Vercel Blob)", state: env.BLOB_READ_WRITE_TOKEN ? "ok" : "warn", detail: env.BLOB_READ_WRITE_TOKEN ? "Uploaded pictures are stored permanently." : "Not connected, uploads may disappear on the next deploy.", help: "Where pictures you upload in Pictures & videos are kept. Connect a Blob store to the project in Vercel → Storage." },
    { name: "Visitor analytics (Vercel Analytics + Speed Insights)", state: "ok", detail: "Counts visits, pages and the enquiry, WhatsApp and Book-a-call clicks.", help: "See the numbers in Vercel → your project → Analytics. Nothing to configure here.", link: ["https://vercel.com/dashboard", "Open Vercel"] },
    { name: "Google Tag Manager / Analytics", state: env.NEXT_PUBLIC_GTM_ID ? "ok" : "warn", detail: env.NEXT_PUBLIC_GTM_ID ? `Container ${env.NEXT_PUBLIC_GTM_ID} is on every page.` : "Not connected, Google Analytics receives nothing.", help: "Loads your Google Tag Manager container (which holds the Google Analytics tag). Events sent: generate_lead, whatsapp_click, book_call_click. Tags must be Published inside tagmanager.google.com.", link: ["https://tagmanager.google.com", "Open Tag Manager"] },
    { name: "WhatsApp button", state: values.phone || SITE.phone ? "ok" : "warn", detail: `Opens a chat with ${values.phone || SITE.phone} on every page.`, help: "Uses your Contact phone number above. Free, no WhatsApp account connection needed." },
    { name: "Book-a-call link", state: "ok", detail: values.booking_url || SITE.bookingUrl, help: "The Calendly (or Google Calendar) link behind the “Book a call” buttons. Change it above." },
    { name: "Website address & Google Search Console", state: env.SITE_URL ? "ok" : "warn", detail: `${env.SITE_URL ?? "SITE_URL not set"} · sitemap at /sitemap.xml`, help: "The sitemap lists every page and live project automatically, so Google finds new ones. Submit /sitemap.xml once in Google Search Console; new projects need no extra step.", link: ["https://search.google.com/search-console", "Open Search Console"] },
    { name: "Automatic checks (run by Claude)", state: "info", detail: "Daily health check at 6:11 am IST (alerts only if something is wrong) · weekly database backup on Sundays.", help: "These run outside this panel. The health check messages you only when the site, domain or hosting has a problem; the backup file is sent to you every Sunday." },
  ];
  return <AdminShell title="Settings" help="Contact details used all over the site, how your pages look in Google, the status of every connected service, and who can sign in. Every value is checked before it is saved.">
    <h2 style={{ fontSize: "1.5rem" }}>Contact details &amp; links <Info text="Used in the footer, the Contact page, the WhatsApp button, the Book-a-call buttons and enquiry alert emails. Blank = built-in default." /></h2>
    {owner ? <SettingsForm values={values} defaults={{ email: SITE.email, phone: SITE.phone, handle: SITE.handle, instagram: SITE.instagram, booking_url: SITE.bookingUrl, whatsapp_message: DEFAULT_WA_MESSAGE, owner_notify_email: "" }} /> : <p className="lead">Only the owner can change these.</p>}

    <h2 id="integrations" style={{ fontSize: "1.5rem", marginTop: "3rem" }}>Connections &amp; integrations <Info text="A health view of every service the website depends on. Green = working, amber = needs your attention. Secrets are never shown here." /></h2>
    <div className="wrap-x"><table><thead><tr><th>Service</th><th>Status<Info text="Based on what is configured on the server right now." /></th><th>Details</th></tr></thead><tbody>
      {rows.map((r) => <tr key={r.name}><td>{r.name}<Info text={r.help} /></td><td style={{ color: r.state === "ok" ? "#7bd88f" : r.state === "warn" ? "#ffb347" : "var(--mut)", whiteSpace: "nowrap" }}>{dot[r.state]}</td><td>{r.detail}{r.link && <> · <a href={r.link[0]} target="_blank" rel="noopener noreferrer">{r.link[1]} ↗</a></>}</td></tr>)}</tbody></table></div>
    {owner && <p style={{ marginTop: "1rem" }}><ActionButton action={sendTestEmail} fields={{}} label="Send a test email" confirm="Send a short test email to your alert address?" /><Info text="Proves that email really works: sends a one-line message to the address in “Where new-enquiry alerts go”. Check that inbox (and spam)." />{" "}<ActionButton action={sendSampleEmails} fields={{}} label="Send sample emails" confirm="Send 3 sample emails (client enquiry, client callback, your alert) to your alert address?" /><Info text="Sends the three real email designs with made-up details to your alert address, so you can see exactly what a client and you receive. Subjects start with [SAMPLE]." /></p>}

    <h2 style={{ fontSize: "1.5rem", marginTop: "3rem" }}>How pages look in Google &amp; when shared <Info text="Optional. For each page you can set the title, description and picture shown in search results and in WhatsApp/Instagram/LinkedIn link previews. Leave everything blank and the site uses good automatic ones (shown greyed out)." /></h2>
    {SEO_PATHS.map((p) => <details key={p} id={seoId(p)} style={{ borderTop: "1px solid #222", padding: ".75rem 0" }}><summary>{PAGE_NAMES[p] ?? p}</summary><SeoForm path={p} auto={SEO_DEFAULTS[p]} row={seo.find((r) => r.path === p)} /></details>)}

    {owner && <><h2 id="team" style={{ fontSize: "1.5rem", marginTop: "3rem" }}>Who can sign in <Info text="Everyone with admin access. New people are added by the site owner using the setup command, not from here, so nobody can be added by accident." /></h2>
      <Table head={["Email", "Name", ["2-step sign-in", "Whether this person must also enter a code from their authenticator app."], ["Active", "Inactive people cannot sign in."]]} rows={users.map((x) => [x.e, x.n, x.m ? "on" : "off", x.a ? "yes" : "no"])} />
      <p style={{ marginTop: "1.5rem" }}><Link href="/admin/activity-logs">Open activity logs →</Link><Info text="Every change made in the admin, who, what and when, with compare and revert." /></p></>}
  </AdminShell>;
}
