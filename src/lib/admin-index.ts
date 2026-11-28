import "server-only";
import { CONTENT, PAGE_NAMES, SEO_PATHS } from "./content";
import { SETTING_FIELDS } from "./settings-fields";
import { SLOTS } from "./slots";
export type SearchEntry = { title: string; hint: string; href: string };
export const seoId = (path: string) => "seo-" + (path === "/" ? "home" : path.slice(1));
/** Everything the admin search box can jump to. Each `href#id` lands on (and opens) that exact form. */
export function adminIndex(): SearchEntry[] {
  return [
    { title: "Enquiries inbox", hint: "messages contact form leads reply status notes spam unread", href: "/admin/enquiries" },
    { title: "New (unread) enquiries", hint: "new leads waiting", href: "/admin/enquiries?status=new" },
    { title: "Work — add, edit, hide or delete a project", hint: "portfolio films projects cover video publish order", href: "/admin/projects" },
    { title: "Services — add, edit, hide or delete", hint: "what you offer contact form drop-down", href: "/admin/services" },
    { title: "Pictures & videos — what shows on each page", hint: "media photo youtube rotate slideshow seconds hero portrait", href: "/admin/media" },
    { title: "Upload an image", hint: "media library photo file", href: "/admin/media#upload" },
    { title: "Image library & built-in pictures", hint: "uploaded files paths", href: "/admin/media#library" },
    { title: "Connections & integrations", hint: "email resend analytics google tag manager whatsapp calendly storage database health check backup search console sitemap status", href: "/admin/settings#integrations" },
    { title: "Send a test email", hint: "email resend check alerts working", href: "/admin/settings#integrations" },
    { title: "Who can sign in", hint: "team users two-step mfa", href: "/admin/settings#team" },
    { title: "Activity logs — compare and revert changes", hint: "history undo restore audit who changed", href: "/admin/activity-logs" },
    ...Object.entries(CONTENT).map(([k, c]) => ({ title: `${c.page}: ${c.label}`, hint: c.help, href: `/admin/content#c-${k}` })),
    ...SETTING_FIELDS.map((f) => ({ title: `Setting: ${f.label}`, hint: f.help, href: `/admin/settings#s-${f.key}` })),
    ...SLOTS.map((s) => ({ title: `Pictures/videos: ${s.label}`, hint: "photo video youtube rotate seconds", href: `/admin/media#place-${s.name}` })),
    ...SEO_PATHS.map((p) => ({ title: `Google & sharing: ${PAGE_NAMES[p] ?? p}`, hint: "seo search title description share image preview", href: `/admin/settings#${seoId(p)}` })),
  ];
}
