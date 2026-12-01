"use server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { requireAdmin, logActivity } from "@/lib/auth";
import { recordChange, snapshot } from "@/lib/history";
import type { Snap } from "@/lib/history-pure";
import { services as starter } from "@/content/site";
import { isSlug, isDuplicateKeyError, issueText } from "@/lib/validate";
const form = z.object({
  id: z.coerce.number().int().positive().optional(),
  slug: z.string().trim().min(2, "Slug must be at least 2 characters.").max(80, "Slug is too long (max 80).").refine(isSlug, "Slug: use lowercase letters, numbers and single hyphens only."),
  title: z.string().trim().min(2, "Title must be at least 2 characters.").max(160, "Title is too long (max 160)."),
  description: z.string().trim().min(10, "Add a description of at least 10 characters.").max(1000, "Description is too long (max 1000 characters)."),
  published: z.coerce.boolean().optional(),
  sortOrder: z.coerce.number({ invalid_type_error: "Order must be a number." }).int("Order must be a whole number.").min(-1000, "Order must be between -1000 and 1000.").max(1000, "Order must be between -1000 and 1000.").default(0),
});
export type ActionState = { ok?: boolean; error?: string; message?: string };
export async function saveService(_: ActionState, fd: FormData): Promise<ActionState> {
  const s = await requireAdmin(); const parsed = form.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: issueText(parsed.error.issues) };
  const v = parsed.data; const values = { slug: v.slug, title: v.title, description: v.description, published: !!v.published, sortOrder: v.sortOrder };
  let id = v.id, before: Snap = null;
  try {
    if (v.id) {
      const [old] = await db().select({ id: schema.services.id }).from(schema.services).where(eq(schema.services.id, v.id)).limit(1);
      if (!old) return { error: "That service no longer exists. Please reload the page." };
      before = await snapshot("service", v.id);
      await db().update(schema.services).set(values).where(eq(schema.services.id, v.id));
    } else { const [r] = await db().insert(schema.services).values(values).$returningId(); id = r.id; }
  } catch (e) { return { error: isDuplicateKeyError(e) ? `The slug “${v.slug}” is already used by another service.` : "Sorry, I could not save this. Nothing was changed. Please try again." }; }
  await recordChange(s.uid, "service", id!, before, await snapshot("service", id!), `Service “${v.title}”`);
  revalidatePath("/admin/services"); revalidatePath("/services"); revalidatePath("/contact");
  return { ok: true, message: v.id ? `“${v.title}” updated.` : `“${v.title}” added${v.published ? " and live on the site" : " as hidden"}.` };
}
export async function deleteService(_: ActionState, fd: FormData): Promise<ActionState> {
  const s = await requireAdmin(); const id = z.coerce.number().int().positive().safeParse(fd.get("id"));
  if (!id.success) return { error: "Invalid service." };
  const [row] = await db().select({ title: schema.services.title }).from(schema.services).where(eq(schema.services.id, id.data)).limit(1);
  if (!row) return { error: "That service was already deleted." };
  const before = await snapshot("service", id.data);
  await db().delete(schema.services).where(eq(schema.services.id, id.data)); await recordChange(s.uid, "service", id.data, before, null, `Service “${row.title}”`);
  revalidatePath("/admin/services"); revalidatePath("/services");
  return { ok: true, message: `“${row.title}” deleted.` };
}

/** One-time: copies the built-in starter services into the database so every one of them can be edited, hidden or deleted. */
export async function importStarterServices(_: ActionState, _fd: FormData): Promise<ActionState> {
  const s = await requireAdmin();
  const [existing] = await db().select({ id: schema.services.id }).from(schema.services).limit(1);
  if (existing) return { error: "Services are already editable, so there is nothing to import." };
  try {
    await db().insert(schema.services).values(starter.map((x, i) => ({ slug: x.slug, title: x.title, description: x.text, published: true, sortOrder: i })));
  } catch { return { error: "Could not import the starter services. Nothing was changed." }; }
  await logActivity(s.uid, "service.import_starter", "service", undefined, { count: starter.length });
  revalidatePath("/admin/services"); revalidatePath("/services");
  return { ok: true, message: `${starter.length} starter services are now editable below.` };
}
