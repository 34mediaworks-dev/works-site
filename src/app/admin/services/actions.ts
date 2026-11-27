"use server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { requireAdmin, logActivity } from "@/lib/auth";
const form = z.object({ id: z.coerce.number().int().optional(), slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Lowercase letters, numbers and hyphens only"), title: z.string().trim().min(2).max(160), description: z.string().trim().max(1000).optional().or(z.literal("")), published: z.coerce.boolean().optional(), sortOrder: z.coerce.number().int().default(0) });
export type ActionState = { ok?: boolean; error?: string };
export async function saveService(_: ActionState, fd: FormData): Promise<ActionState> {
  const s = await requireAdmin(); const parsed = form.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues.map((i) => i.message).join(" ") };
  const v = parsed.data; const values = { slug: v.slug, title: v.title, description: v.description || null, published: v.published ?? true, sortOrder: v.sortOrder };
  try {
    if (v.id) { await db().update(schema.services).set(values).where(eq(schema.services.id, v.id)); await logActivity(s.uid, "service.update", "service", v.id); }
    else { const [r] = await db().insert(schema.services).values(values).$returningId(); await logActivity(s.uid, "service.create", "service", r.id); }
  } catch { return { error: "Could not save. Check the slug is unique." }; }
  revalidatePath("/admin/services"); revalidatePath("/services"); return { ok: true };
}
export async function deleteService(fd: FormData) {
  const s = await requireAdmin(); const id = z.coerce.number().int().parse(fd.get("id"));
  await db().delete(schema.services).where(eq(schema.services.id, id)); await logActivity(s.uid, "service.delete", "service", id);
  revalidatePath("/admin/services"); revalidatePath("/services");
}
