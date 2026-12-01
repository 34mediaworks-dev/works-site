"use server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { requireAdmin, logActivity } from "@/lib/auth";
import { recordChange, snapshot } from "@/lib/history";
import type { Snap } from "@/lib/history-pure";
import { projects as starter } from "@/content/site";
import { isSlug, isImageRef, isVideoLink, isDuplicateKeyError, parseTags, issueText } from "@/lib/validate";
const opt = (label: string, max: number) => z.string().trim().max(max, `${label} is too long (max ${max} characters).`).optional().or(z.literal(""));
const form = z.object({
  id: z.coerce.number().int().positive().optional(),
  slug: z.string().trim().min(2, "Slug must be at least 2 characters.").max(80, "Slug is too long (max 80).").refine(isSlug, "Slug: use lowercase letters, numbers and single hyphens only, e.g. my-project-name."),
  title: z.string().trim().min(2, "Title must be at least 2 characters.").max(160, "Title is too long (max 160)."),
  client: opt("Client", 160), summary: opt("Summary", 2000), body: opt("Full description", 8000),
  coverPath: opt("Cover image path", 500).refine((v) => !v || isImageRef(v), "Cover image must be an uploaded path starting with / (see the Media page) or an https:// link."),
  coverAlt: opt("Cover alt text", 300), role: opt("Role", 300), tags: opt("Tags", 500),
  videoUrl: opt("Video link", 500).refine((v) => !v || isVideoLink(v), "Video link must be an https:// YouTube, Vimeo or Instagram link."),
  published: z.coerce.boolean().optional(),
  sortOrder: z.coerce.number({ invalid_type_error: "Order must be a number." }).int("Order must be a whole number.").min(-1000, "Order must be between -1000 and 1000.").max(1000, "Order must be between -1000 and 1000.").default(0),
});
export type ActionState = { ok?: boolean; error?: string; message?: string };
export async function saveProject(_: ActionState, fd: FormData): Promise<ActionState> {
  const s = await requireAdmin();
  const parsed = form.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: issueText(parsed.error.issues) };
  const v = parsed.data;
  const t = parseTags(v.tags ?? ""); if (t.error) return { error: t.error };
  if (v.coverPath && !v.coverAlt) return { error: "Add alt text describing the cover image (needed for accessibility and SEO)." };
  if (v.published && !v.coverPath) return { error: "Add a cover image before publishing, or untick Published to save it as a draft." };
  if (v.published && !v.summary) return { error: "Add a short summary before publishing, or untick Published to save it as a draft." };
  const values = { slug: v.slug, title: v.title, client: v.client || null, summary: v.summary || null, body: v.body || null, coverPath: v.coverPath || null, coverAlt: v.coverAlt || null, role: v.role || null, tags: t.tags.join(", ") || null, videoUrl: v.videoUrl || null, published: !!v.published, sortOrder: v.sortOrder };
  let id = v.id, before: Snap = null;
  try {
    if (v.id) {
      const [old] = await db().select({ slug: schema.projects.slug }).from(schema.projects).where(eq(schema.projects.id, v.id)).limit(1);
      if (!old) return { error: "That project no longer exists. Please reload the page." };
      before = await snapshot("project", v.id);
      await db().update(schema.projects).set(values).where(eq(schema.projects.id, v.id));
      if (old.slug !== v.slug) { // keep any media-slot setup attached to the renamed page
        await db().update(schema.contentBlocks).set({ key: `slot.project.${v.slug}` }).where(eq(schema.contentBlocks.key, `slot.project.${old.slug}`)).catch(() => {});
        revalidatePath(`/work/${old.slug}`);
      }
    } else { const [r] = await db().insert(schema.projects).values(values).$returningId(); id = r.id; }
  } catch (e) { return { error: isDuplicateKeyError(e) ? `The slug “${v.slug}” is already used by another project. Choose a different one.` : "Sorry, I could not save this. Nothing was changed. Please try again." }; }
  await recordChange(s.uid, "project", id!, before, await snapshot("project", id!), `Project “${v.title}”`);
  revalidatePath("/admin/projects"); revalidatePath("/admin/media"); revalidatePath("/work"); revalidatePath("/"); revalidatePath(`/work/${v.slug}`);
  return { ok: true, message: v.id ? `“${v.title}” updated.` : `“${v.title}” added${v.published ? " and live on the site" : " as a draft"}.` };
}
export async function deleteProject(_: ActionState, fd: FormData): Promise<ActionState> {
  const s = await requireAdmin(); const id = z.coerce.number().int().positive().safeParse(fd.get("id"));
  if (!id.success) return { error: "Invalid project." };
  const [p] = await db().select({ slug: schema.projects.slug, title: schema.projects.title }).from(schema.projects).where(eq(schema.projects.id, id.data)).limit(1);
  if (!p) return { error: "That project was already deleted." };
  const before = await snapshot("project", id.data), slotKey = `slot.project.${p.slug}`, slotBefore = await snapshot("content_block", slotKey);
  await db().delete(schema.projects).where(eq(schema.projects.id, id.data));
  await db().delete(schema.contentBlocks).where(eq(schema.contentBlocks.key, slotKey)).catch(() => {});
  await recordChange(s.uid, "project", id.data, before, null, `Project “${p.title}”`);
  await recordChange(s.uid, "content_block", slotKey, slotBefore, null, `Pictures/videos of project “${p.title}”`);
  revalidatePath("/admin/projects"); revalidatePath("/admin/media"); revalidatePath("/work"); revalidatePath("/"); revalidatePath(`/work/${p.slug}`);
  return { ok: true, message: `“${p.title}” deleted.` };
}
export async function togglePublished(_: ActionState, fd: FormData): Promise<ActionState> {
  const s = await requireAdmin(); const id = z.coerce.number().int().positive().safeParse(fd.get("id")); const published = fd.get("published") === "1";
  if (!id.success) return { error: "Invalid project." };
  const [p] = await db().select().from(schema.projects).where(eq(schema.projects.id, id.data)).limit(1);
  if (!p) return { error: "That project no longer exists. Please reload the page." };
  if (published && (!p.coverPath || !p.summary)) return { error: "Can't publish yet: add a cover image and a summary first (use Edit)." };
  const before = await snapshot("project", id.data);
  await db().update(schema.projects).set({ published }).where(eq(schema.projects.id, id.data));
  await recordChange(s.uid, "project", id.data, before, await snapshot("project", id.data), `Project “${p.title}” ${published ? "published" : "hidden"}`);
  revalidatePath("/admin/projects"); revalidatePath("/work"); revalidatePath("/"); revalidatePath(`/work/${p.slug}`);
  return { ok: true, message: published ? "Published." : "Hidden from the site." };
}

/** One-time: copies the built-in starter projects into the database so every one of them can be edited, hidden or deleted. */
export async function importStarterProjects(_: ActionState, _fd: FormData): Promise<ActionState> {
  const s = await requireAdmin();
  const [existing] = await db().select({ id: schema.projects.id }).from(schema.projects).limit(1);
  if (existing) return { error: "Projects are already editable, so there is nothing to import." };
  try {
    await db().insert(schema.projects).values(starter.map((p, i) => ({ slug: p.slug, title: p.title, client: p.client, summary: p.summary, body: p.body.join("\n\n"), coverPath: `/images/${p.cover}.webp`, coverAlt: p.alt, role: p.role, tags: p.tags.join(", "), published: true, sortOrder: i })));
  } catch { return { error: "Could not import the starter projects. Nothing was changed." }; }
  await logActivity(s.uid, "project.import_starter", "project", undefined, { count: starter.length });
  revalidatePath("/admin/projects"); revalidatePath("/work"); revalidatePath("/");
  return { ok: true, message: `${starter.length} starter projects are now editable below.` };
}
