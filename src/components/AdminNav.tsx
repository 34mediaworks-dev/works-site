"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Info } from "./Info";
type Item = { label: string; href: string; help: string };
const WEBSITE: Item[] = [
  { label: "Page text", href: "/admin/content", help: "All the wording on your pages: headings, intros, About story, numbers, Privacy and Terms." },
  { label: "Work", href: "/admin/projects", help: "Your projects/films. Add, edit, hide or delete them." },
  { label: "Services", href: "/admin/services", help: "What you offer. Also fills the contact form’s “What do you need?” list." },
  { label: "Pictures & videos", href: "/admin/media", help: "Choose the picture or YouTube video shown in each place (home, About, each project), set how long each stays on screen, and keep an image library." },
];
const GROUPS: (Item & { match: string[]; children?: Item[] })[] = [
  { label: "Enquiries", href: "/admin/enquiries", match: ["/admin/enquiries"], help: "Your inbox: everyone who used the contact form, with status, private notes and email delivery." },
  { label: "Website", href: "/admin/content", match: ["/admin/content", "/admin/projects", "/admin/services", "/admin/media"], help: "Everything visitors see: page text, projects, services, pictures and videos.", children: WEBSITE },
  { label: "Settings", href: "/admin/settings", match: ["/admin/settings"], help: "Phone, email, Instagram, booking link, how pages look in Google, and the status of every connected service (email, analytics, WhatsApp, storage, backups)." },
  { label: "Activity logs", href: "/admin/activity-logs", match: ["/admin/activity-logs"], help: "Every change made in the admin. Compare before/after and revert after confirming." },
];
export function AdminNav() {
  const path = usePathname() ?? "";
  const group = GROUPS.find((g) => g.match.some((m) => path.startsWith(m)));
  return <nav className="admin-nav" aria-label="Admin sections">
    <ul>{GROUPS.map((g) => <li key={g.href}><Link href={g.href} aria-current={g === group ? "page" : undefined} style={{ fontWeight: g === group ? 600 : 300, color: g === group ? "var(--fg)" : undefined }}>{g.label}</Link><Info text={g.help} /></li>)}
      <li><Link href="/" target="_blank">View site ↗</Link></li></ul>
    {group?.children && <ul className="admin-sub" aria-label={`${group.label} sections`}>{group.children.map((c) => { const on = path.startsWith(c.href); return <li key={c.href}><Link href={c.href} aria-current={on ? "page" : undefined} style={{ fontWeight: on ? 600 : 300, color: on ? "var(--fg)" : undefined }}>{c.label}</Link><Info text={c.help} /></li>; })}</ul>}
  </nav>;
}
