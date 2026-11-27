"use server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { requireAdmin, logActivity } from "@/lib/auth";
const slugRe = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const form = z.object({
  id: z.coerce.number().int().optional(),
  slug: z.string().trim().min(2).max(80).regex(slugRe, "Use lowercase letters, numbers and hyphens only, e.g. my-project-name"),
  title: z.string().trim().min(2).max(160), client: z.string().trim().max(160).optional().or(z.literal("")),
  summary: z.string().trim().max(2000).optional().or(z.literal("")), body: z.string().trim().max(8000).optional().or(z.literal("")),
  coverPath: z.string().trim().max(500).optional().or(z.literal("")), coverAlt: z.string().trim().max(300).optional().or(z.literal("")),
  role: z.string().trim().max(300).optional().or(z.literal("")), tags: z.string().trim().max(500).optional().or(z.literal("")),
  videoUrl: z.string().trim().max(500).optional().or(z.literal("")), published: z.coerce.boolean().optional(), sortOrder: z.coerce.number().int().default(0),
});
export type ActionState = { ok?: boolean; error?: string };
export async function saveProject(_: ActionState, fd: FormData): Promise<ActionState> {
  const s = await requireAdmin();
  const parsed = form.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues.map((i) => i.message).join(" ") };
  const v = parsed.data;
  const values = { slug: v.slug, title: v.title, client: v.client || null, summary: v.summary || null, body: v.body || null, coverPath: v.coverPath || null, coverAlt: v.coverAlt || null, role: v.role || null, tags: v.tags || null, videoUrl: v.videoUrl || null, published: !!v.published, sortOrder: v.sortOrder };
  try {
    if (v.id) { await db().update(schema.projects).set(values).where(eq(schema.projects.id, v.id)); await logActivity(s.uid, "project.update", "project", v.id); }
    else { const [r] = await db().insert(schema.projects).values(values).$returningId(); await logActivity(s.uid, "project.create", "project", r.id); }
  } catch (e) { return { error: e instanceof Error && e.message.includes("unique") ? "That slug is already in use." : "Could not save. Check the slug is unique." }; }
  revalidatePath("/admin/projects"); revalidatePath("/work"); revalidatePath("/"); if (v.slug) revalidatePath(`/work/${v.slug}`);
  return { ok: true };
}
export async function deleteProject(fd: FormData) {
  const s = await requireAdmin(); const id = z.coerce.number().int().parse(fd.get("id"));
  await db().delete(schema.projects).where(eq(schema.projects.id, id));
  await logActivity(s.uid, "project.delete", "project", id);
  revalidatePath("/admin/projects"); revalidatePath("/work"); revalidatePath("/");
}
export async function togglePublished(fd: FormData) {
  const s = await requireAdmin(); const id = z.coerce.number().int().parse(fd.get("id")); const published = fd.get("published") === "1";
  await db().update(schema.projects).set({ published }).where(eq(schema.projects.id, id));
  await logActivity(s.uid, "project.publish", "project", id, { published });
  revalidatePath("/admin/projects"); revalidatePath("/work"); revalidatePath("/");
}
