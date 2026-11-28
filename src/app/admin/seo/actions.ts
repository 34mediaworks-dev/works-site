"use server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { recordChange, snapshot } from "@/lib/history";
import { SEO_PATHS } from "@/lib/content";
import { isImageRef, issueText } from "@/lib/validate";
export type ActionState = { ok?: boolean; error?: string; message?: string };
const opt = (label: string, max: number) => z.string().trim().max(max, `${label} is too long (max ${max} characters).`).optional().or(z.literal(""));
const form = z.object({
  path: z.string().trim().refine((p) => (SEO_PATHS as readonly string[]).includes(p), "Unknown page."),
  title: opt("Page title", 70), description: opt("Meta description", 170),
  ogImage: opt("Social share image", 300).refine((v) => !v || isImageRef(v), "Social share image must be an uploaded path starting with / or an https:// link."),
});
export async function saveSeo(_: ActionState, fd: FormData): Promise<ActionState> {
  const s = await requireAdmin(); const parsed = form.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: issueText(parsed.error.issues) };
  const v = parsed.data;
  if (v.description && v.description.length < 50) return { error: "Meta description should be at least 50 characters so search engines can use it (or leave it blank for the default)." };
  const before = await snapshot("seo_meta", v.path);
  const existing = await db().select({ id: schema.seoMeta.id }).from(schema.seoMeta).where(eq(schema.seoMeta.path, v.path)).limit(1);
  const values = { title: v.title || null, description: v.description || null, ogImage: v.ogImage || null };
  if (existing.length) await db().update(schema.seoMeta).set(values).where(eq(schema.seoMeta.path, v.path));
  else await db().insert(schema.seoMeta).values({ path: v.path, ...values });
  await recordChange(s.uid, "seo_meta", v.path, before, await snapshot("seo_meta", v.path), `Search appearance of ${v.path}`);
  revalidatePath(v.path); revalidatePath("/admin/settings");
  return { ok: true, message: `SEO for ${v.path === "/" ? "the home page" : v.path} saved.` };
}
