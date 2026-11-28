import Link from "next/link";
import { AdminShell } from "@/components/AdminShell";
import { SettingsForm } from "@/components/SettingsForm";
import { SeoForm } from "@/components/SeoForm";
import { Table } from "@/components/Table";
import { Info } from "@/components/Info";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { SITE } from "@/content/site";
import { SEO_DEFAULTS, getAllSeo, getSettings, SEO_PATHS } from "@/lib/content";
const PAGE_NAMES: Record<string, string> = { "/": "Home page", "/about": "About page", "/work": "Work page", "/services": "Services page", "/contact": "Contact page", "/privacy-policy": "Privacy Policy page", "/terms": "Terms of Use page" };
export default async function Settings() {
  const s = await requireAdmin();
  const [values, seo, users] = await Promise.all([getSettings(), getAllSeo(), s.role === "owner" ? db().select({ e: schema.adminUsers.email, n: schema.adminUsers.name, m: schema.adminUsers.mfaEnabled, a: schema.adminUsers.active }).from(schema.adminUsers) : Promise.resolve([])]);
  return <AdminShell title="Settings" help="Contact details used all over the site, how your pages look in Google, and who can sign in. Every value is checked before it is saved.">
    <h2 style={{ fontSize: "1.5rem" }}>Contact details &amp; links <Info text="Used in the footer, the Contact page, the WhatsApp button, the Book-a-call buttons and enquiry alert emails. Blank = built-in default." /></h2>
    {s.role === "owner" ? <SettingsForm values={values} defaults={{ email: SITE.email, phone: SITE.phone, handle: SITE.handle, instagram: SITE.instagram, booking_url: SITE.bookingUrl, owner_notify_email: "" }} /> : <p className="lead">Only the owner can change these.</p>}
    <h2 style={{ fontSize: "1.5rem", marginTop: "3rem" }}>How pages look in Google &amp; when shared <Info text="Optional. For each page you can set the title, description and picture shown in search results and in WhatsApp/Instagram/LinkedIn link previews. Leave everything blank and the site uses good automatic ones." /></h2>
    {SEO_PATHS.map((p) => <details key={p} style={{ borderTop: "1px solid #222", padding: ".75rem 0" }}><summary>{PAGE_NAMES[p] ?? p}</summary><SeoForm path={p} auto={SEO_DEFAULTS[p]} row={seo.find((r) => r.path === p)} /></details>)}
    {s.role === "owner" && <><h2 style={{ fontSize: "1.5rem", marginTop: "3rem" }}>Who can sign in <Info text="Everyone with admin access. New people are added by the site owner using the setup command, not from here, so nobody can be added by accident." /></h2>
      <Table head={["Email", "Name", "2-step sign-in", "Active"]} rows={users.map((x) => [x.e, x.n, x.m ? "on" : "off", x.a ? "yes" : "no"])} />
      <h2 style={{ fontSize: "1.5rem", marginTop: "3rem" }}>Activity logs <Info text="A record of every change made in the admin — who, what and when — where you can compare before/after and revert." /></h2>
      <p><Link href="/admin/activity-logs">Open activity logs →</Link></p></>}
  </AdminShell>;
}
