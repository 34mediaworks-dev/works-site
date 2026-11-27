"use server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { requireAdmin, logActivity } from "@/lib/auth";
export type ActionState = { ok?: boolean; error?: string };
const form = z.object({ path: z.string().trim().min(1).max(200), title: z.string().trim().max(70).optional().or(z.literal("")), description: z.string().trim().max(170).optional().or(z.literal("")), ogImage: z.string().trim().max(300).optional().or(z.literal("")) });
export async function saveSeo(_: ActionState, fd: FormData): Promise<ActionState> {
  const s = await requireAdmin(); const parsed = form.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues.map((i) => i.message).join(" ") };
  const v = parsed.data;
  const existing = await db().select({ id: schema.seoMeta.id }).from(schema.seoMeta).where(eq(schema.seoMeta.path, v.path)).limit(1);
  const values = { title: v.title || null, description: v.description || null, ogImage: v.ogImage || null };
  if (existing.length) await db().update(schema.seoMeta).set(values).where(eq(schema.seoMeta.path, v.path));
  else await db().insert(schema.seoMeta).values({ path: v.path, ...values });
  await logActivity(s.uid, "seo.update", "seo_meta", v.path);
  revalidatePath(v.path); revalidatePath("/admin/seo");
  return { ok: true };
}
