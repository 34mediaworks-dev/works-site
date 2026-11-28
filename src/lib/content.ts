import "server-only";
import { asc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import { db, schema } from "@/db";
import { projects as staticProjects, services as staticServices, SITE } from "@/content/site";
import { SETTING_FIELDS } from "./settings-fields";
import { parseSlot, type SlotData } from "./slots";
import { parseNumbers, parseLines } from "./validate";
export { SETTING_FIELDS };

async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> { try { return await fn(); } catch { return fallback; } }
export const splitParas = (s?: string | null) => (s ?? "").split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
export const joinParas = (ps: string[]) => ps.join("\n\n");

export type Project = { id?: number; slug: string; title: string; client: string; cover: string; alt: string; tags: string[]; role: string; summary: string; body: string[]; videoUrl: string; published?: boolean; sortOrder?: number };
export type Service = { id?: number; slug: string; title: string; text: string; published?: boolean; sortOrder?: number };

const STATIC_PROJECTS: Project[] = staticProjects.map((p) => ({ slug: p.slug, title: p.title, client: p.client, cover: `/images/${p.cover}.webp`, alt: p.alt, tags: p.tags, role: p.role, summary: p.summary, body: p.body, videoUrl: "" }));
const STATIC_SERVICES: Service[] = staticServices.map((s) => ({ slug: s.slug, title: s.title, text: s.text }));

function fromRow(r: typeof schema.projects.$inferSelect): Project {
  return { id: r.id, slug: r.slug, title: r.title, client: r.client ?? "", cover: r.coverPath || "/images/hero-tower-birds.webp", alt: r.coverAlt || r.title, tags: (r.tags ?? "").split(",").map((t) => t.trim()).filter(Boolean), role: r.role ?? "", summary: r.summary ?? "", body: splitParas(r.body), videoUrl: r.videoUrl ?? "", published: r.published, sortOrder: r.sortOrder };
}
/** Uses the database once it has any projects; otherwise the built-in starter content, so the site never shows empty pages. */
export async function getAllProjectsAdmin(): Promise<Project[]> {
  const rows = await safe(async () => db().select().from(schema.projects).orderBy(asc(schema.projects.sortOrder), asc(schema.projects.id)), []);
  return rows.map(fromRow);
}
export async function getProjects(): Promise<Project[]> {
  const rows = await getAllProjectsAdmin();
  if (rows.length === 0) return STATIC_PROJECTS;
  return rows.filter((p) => p.published);
}
export async function getProject(slug: string) { return (await getProjects()).find((p) => p.slug === slug); }

function svcFromRow(r: typeof schema.services.$inferSelect): Service { return { id: r.id, slug: r.slug, title: r.title, text: r.description ?? "", published: r.published, sortOrder: r.sortOrder }; }
export async function getAllServicesAdmin(): Promise<Service[]> {
  const rows = await safe(async () => db().select().from(schema.services).orderBy(asc(schema.services.sortOrder), asc(schema.services.id)), []);
  return rows.map(svcFromRow);
}
export async function getServices(): Promise<Service[]> {
  const rows = await getAllServicesAdmin();
  if (rows.length === 0) return STATIC_SERVICES;
  return rows.filter((s) => s.published);
}

const PRIVACY = "Draft for review: this is starter text, not legal advice. Have it checked before relying on it.\n\n## What we collect\n\nWhen you submit the contact form we store your name, email, optional phone number, service interest, message, and the IP address used to send it (for spam prevention).\n\n## How we use it\n\nTo reply to your enquiry, send you a confirmation email, and keep a record of correspondence. We do not sell your data.\n\n## Service providers\n\nEmails are sent through a transactional email provider. Data is stored in a managed MySQL database.\n\n## Retention and your rights\n\nContact us at the email on the contact page to access or delete your enquiry.";
const TERMS = "Draft for review: starter text, not legal advice.\n\n## Content\n\nAll photographs, films and written content on this site belong to Yogeshwar R / .WORKS or the respective clients and may not be reused without written permission.\n\n## Enquiries\n\nSubmitting an enquiry does not create a contract. Project terms are agreed in writing separately.\n\n## Liability\n\nThe site is provided as-is, without warranties.";
/** Every piece of editable page text. `page` groups them in Admin → Pages; `help` is the (i) tooltip. */
export const CONTENT = {
  "home.heading": { page: "Home page", label: "Big heading", long: false, default: "Independent *Creative* Portfolio", help: "The large title in the middle of the home page. Put *stars* around a word to show it in the curly italic style." },
  "home.tagline": { page: "Home page", label: "Opening line (small text above the heading)", long: false, default: SITE.tagline, help: "The short line at the very top of the home page. Search engines also use it as the site description." },
  "home.lead": { page: "Home page", label: "Line under the heading", long: false, default: "Filmmaker. Visual Storyteller. Creative Director.", help: "Appears just before the “Let’s work together” button on the home page." },
  "home.numbers": { page: "Home page", label: "Numbers strip — one per line as “number | label”", long: true, default: "08+ | Clients\n60+ | Projects\n10+ | Films & videos\n06 | Years of creative experience", help: "The row of statistics at the bottom of the home page. 1–6 lines, each like “60+ | Projects”. Change them whenever your numbers grow." },
  "about.eyebrow": { page: "About page", label: "Line above the title", long: false, default: "I believe every story deserves to be seen.", help: "The small italic sentence at the top of the About page." },
  "about.greeting": { page: "About page", label: "Greeting heading", long: false, default: "Hello, I’m Yogeshwar", help: "The sub-heading above your introduction on the About page." },
  "about.intro": { page: "About page", label: "Introduction (blank line between paragraphs)", long: true, default: "A filmmaker, cinematographer and visual storyteller working across documentary filmmaking, commercial content and digital media.\n\nMy work is driven by curiosity: an interest in people, their stories, the places they inhabit and the ideas that shape their world.\n\nFrom documenting organic farming to creating content for brands and communities, I approach every project with the intention of finding a perspective worth sharing.\n\nMy goal is simple: to create visual work that feels thoughtful, authentic and lasting.", help: "Your story on the About page, next to your portrait. A blank line starts a new paragraph." },
  "about.building": { page: "About page", label: "“Building .WORKS” section (blank line between paragraphs)", long: true, default: ".WORKS is a vision for a creative brand that brings storytelling, visual production and digital experiences together, built on the belief that good creative work should do more than look good. From films and photographs to websites and digital content, the goal is work that is purposeful, cohesive and recognisable.\n\nThe long-term vision is to grow .WORKS into a creative studio working with ambitious brands, independent businesses and people with meaningful stories to tell.", help: "The paragraphs under the “Building .WORKS” heading on the About page." },
  "about.expertise": { page: "About page", label: "Expertise list — one per line", long: true, default: "Creative & artistic skills\nVideo editing & post-production\nLeadership & management\nDigital creative services\nCommunication & collaboration\nReliable delivery", help: "The numbered Expertise list on the About page. One skill per line, up to 12." },
  "work.lead": { page: "Work page", label: "Intro line", long: false, default: "Selected clients, collaborations and independent projects.", help: "The sentence under the “Selected work” heading on the Work page. The projects themselves are edited under Work." },
  "services.lead": { page: "Services page", label: "Intro line", long: false, default: "More than content, a creative partnership.", help: "The sentence under the heading on the Services page. The services themselves are edited under Services." },
  "contact.lead": { page: "Contact page", label: "Intro", long: true, default: "Have a story to tell, a brand to build or an idea to bring to life? Let’s make something meaningful.", help: "The welcome text above the enquiry form. Your phone, email and links are edited under Settings." },
  "legal.privacy": { page: "Privacy Policy page", label: "Full text (blank line = new paragraph, “## ” at the start of a line = heading)", long: true, default: PRIVACY, help: "The whole Privacy Policy page. Have a lawyer review the wording before relying on it." },
  "legal.terms": { page: "Terms of Use page", label: "Full text (blank line = new paragraph, “## ” at the start of a line = heading)", long: true, default: TERMS, help: "The whole Terms of Use page. Have a lawyer review the wording before relying on it." },
} as const;
export type ContentKey = keyof typeof CONTENT;
export async function getContent(key: ContentKey): Promise<string> {
  const row = await safe(async () => (await db().select().from(schema.contentBlocks).where(eq(schema.contentBlocks.key, key)).limit(1))[0], undefined);
  return row?.value || CONTENT[key].default;
}
export async function getAllContent(): Promise<Record<ContentKey, string>> {
  const out = {} as Record<ContentKey, string>;
  for (const k of Object.keys(CONTENT) as ContentKey[]) out[k] = await getContent(k);
  return out;
}

export async function getNumbers() { const r = parseNumbers(await getContent("home.numbers")).rows; return r.length ? r : parseNumbers(CONTENT["home.numbers"].default).rows; }
export async function getExpertise() { const r = parseLines(await getContent("about.expertise"), 12, 80).lines; return r.length ? r : parseLines(CONTENT["about.expertise"].default, 12, 80).lines; }

export async function getSettings() {
  const rows = await safe(async () => db().select().from(schema.settings), []);
  return Object.fromEntries(rows.map((r) => [r.key, r.value])) as Partial<Record<(typeof SETTING_FIELDS)[number]["key"], string>>;
}
export async function getSetting(key: (typeof SETTING_FIELDS)[number]["key"]) { return (await getSettings())[key]; }
export async function getSite() {
  const s = await getSettings();
  return { name: SITE.name, person: SITE.person, email: s.email || SITE.email, phone: s.phone || SITE.phone, handle: s.handle || SITE.handle, instagram: s.instagram || SITE.instagram, bookingUrl: s.booking_url || SITE.bookingUrl };
}

export const PAGE_NAMES: Record<string, string> = { "/": "Home page", "/about": "About page", "/work": "Work page", "/services": "Services page", "/contact": "Contact page", "/privacy-policy": "Privacy Policy page", "/terms": "Terms of Use page" };
/** What each page shows in Google and link previews until you override it in Settings. */
export const SEO_DEFAULTS: Record<string, { title: string; description: string }> = {
  "/": { title: ".WORKS — Film, Photography, Digital | Yogeshwar R", description: SITE.tagline },
  "/about": { title: "About Yogeshwar R — Filmmaker & Visual Storyteller", description: "Yogeshwar R is a filmmaker, cinematographer and visual storyteller working across documentary filmmaking, commercial content and digital media." },
  "/work": { title: "Work — Films, Documentaries & Brand Content", description: "Selected films, documentaries and brand content by Yogeshwar R." },
  "/services": { title: "Services — Film, Photography & Digital", description: "Documentary filmmaking, brand content, photography, editing and digital creative services from .WORKS." },
  "/contact": { title: "Contact — Let’s Work Together", description: "Have a story to tell, a brand to build or an idea to bring to life? Contact Yogeshwar R at .WORKS." },
  "/privacy-policy": { title: "Privacy Policy", description: "How .WORKS collects and uses enquiry information." },
  "/terms": { title: "Terms of Use", description: "Terms of use for the .WORKS website." },
};

/** Applies a title/description/image override saved in Admin → SEO for this path, over sensible page defaults. */
export async function withSeo(path: string, base: Metadata): Promise<Metadata> {
  const row = await safe(async () => (await db().select().from(schema.seoMeta).where(eq(schema.seoMeta.path, path)).limit(1))[0], undefined);
  const out: Metadata = { ...base, alternates: { canonical: path } };
  if (!row) return out;
  if (row.title) out.title = path === "/" ? { absolute: row.title } : row.title;
  if (row.description) out.description = row.description;
  out.openGraph = { ...(base.openGraph ?? {}), title: row.title || (typeof base.title === "string" ? base.title : undefined), description: row.description || base.description || undefined, ...(row.ogImage ? { images: [row.ogImage] } : {}) };
  return out;
}
export async function getAllSeo() { return safe(async () => db().select().from(schema.seoMeta), []); }
export const SEO_PATHS = ["/", "/about", "/work", "/services", "/contact", "/privacy-policy", "/terms"];

/** Admin-managed media for one place on the site (see Admin → Media slots); null means "use the built-in default". */
export async function getSlot(name: string): Promise<SlotData | null> {
  const row = await safe(async () => (await db().select().from(schema.contentBlocks).where(eq(schema.contentBlocks.key, `slot.${name}`)).limit(1))[0], undefined);
  return parseSlot(row?.value);
}
