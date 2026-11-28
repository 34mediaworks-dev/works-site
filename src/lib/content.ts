import "server-only";
import { asc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import { db, schema } from "@/db";
import { projects as staticProjects, services as staticServices, SITE } from "@/content/site";
import { SETTING_FIELDS } from "./settings-fields";
import { parseSlot, type SlotData } from "./slots";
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

export const CONTENT = {
  "home.tagline": { label: "Home page: opening line", long: false, default: SITE.tagline },
  "about.intro": { label: "About page: intro paragraphs (leave a blank line between paragraphs)", long: true, default: "A filmmaker, cinematographer and visual storyteller working across documentary filmmaking, commercial content and digital media.\n\nMy work is driven by curiosity: an interest in people, their stories, the places they inhabit and the ideas that shape their world.\n\nFrom documenting organic farming to creating content for brands and communities, I approach every project with the intention of finding a perspective worth sharing.\n\nMy goal is simple: to create visual work that feels thoughtful, authentic and lasting." },
  "work.lead": { label: "Work page: intro line", long: false, default: "Selected clients, collaborations and independent projects." },
  "services.lead": { label: "Services page: intro line", long: false, default: "More than content, a creative partnership." },
  "contact.lead": { label: "Contact page: intro", long: true, default: "Have a story to tell, a brand to build or an idea to bring to life? Let’s make something meaningful." },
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

export async function getSettings() {
  const rows = await safe(async () => db().select().from(schema.settings), []);
  return Object.fromEntries(rows.map((r) => [r.key, r.value])) as Partial<Record<(typeof SETTING_FIELDS)[number]["key"], string>>;
}
export async function getSetting(key: (typeof SETTING_FIELDS)[number]["key"]) { return (await getSettings())[key]; }
export async function getSite() {
  const s = await getSettings();
  return { name: SITE.name, person: SITE.person, email: s.email || SITE.email, phone: s.phone || SITE.phone, handle: s.handle || SITE.handle, instagram: s.instagram || SITE.instagram, bookingUrl: s.booking_url || SITE.bookingUrl };
}

/** Applies a title/description/image override saved in Admin → SEO for this path, over sensible page defaults. */
export async function withSeo(path: string, base: Metadata): Promise<Metadata> {
  const row = await safe(async () => (await db().select().from(schema.seoMeta).where(eq(schema.seoMeta.path, path)).limit(1))[0], undefined);
  const out: Metadata = { ...base, alternates: { canonical: path } };
  if (!row) return out;
  if (row.title) out.title = row.title;
  if (row.description) out.description = row.description;
  out.openGraph = { ...(base.openGraph ?? {}), title: row.title || (typeof base.title === "string" ? base.title : undefined), description: row.description || base.description || undefined, ...(row.ogImage ? { images: [row.ogImage] } : {}) };
  return out;
}
export async function getAllSeo() { return safe(async () => db().select().from(schema.seoMeta), []); }
export const SEO_PATHS = ["/", "/about", "/work", "/services", "/contact"];

/** Admin-managed media for one place on the site (see Admin → Media slots); null means "use the built-in default". */
export async function getSlot(name: string): Promise<SlotData | null> {
  const row = await safe(async () => (await db().select().from(schema.contentBlocks).where(eq(schema.contentBlocks.key, `slot.${name}`)).limit(1))[0], undefined);
  return parseSlot(row?.value);
}
