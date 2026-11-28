"use server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin, logActivity } from "@/lib/auth";
import { SETTING_FIELDS } from "@/lib/content";
import { isEmail, isPhone, isHttpsUrl, isInstagramUrl } from "@/lib/validate";
export type ActionState = { ok?: boolean; error?: string; message?: string };
const RULES: Record<string, (v: string) => string | null> = {
  email: (v) => (isEmail(v) ? null : "Contact email isn't a valid email address."),
  phone: (v) => (isPhone(v) ? null : "Contact phone must be 7–15 digits; only digits, spaces, + ( ) and - are allowed."),
  handle: (v) => (/^@?[A-Za-z0-9._]{2,60}$/.test(v) ? null : "Instagram handle should look like @yourname (letters, numbers, . and _)."),
  instagram: (v) => (isInstagramUrl(v) ? null : "Instagram URL must be an https://instagram.com/… link."),
  booking_url: (v) => (isHttpsUrl(v) ? null : "Booking link must be an https:// link (e.g. https://calendly.com/yourname)."),
  owner_notify_email: (v) => (isEmail(v) ? null : "Alert email isn't a valid email address."),
};
export async function saveSettings(_: ActionState, fd: FormData): Promise<ActionState> {
  const s = await requireAdmin(["owner"]);
  const errors: string[] = []; const toSave: { key: string; value: string }[] = []; const toClear: string[] = [];
  for (const f of SETTING_FIELDS) {
    const v = String(fd.get(f.key) ?? "").trim();
    if (!v) { toClear.push(f.key); continue; }
    if (v.length > 300) { errors.push(`${f.label} is too long (max 300 characters).`); continue; }
    const bad = RULES[f.key]?.(v); if (bad) errors.push(bad); else toSave.push({ key: f.key, value: v });
  }
  if (errors.length) return { error: errors.join(" ") + " Nothing was saved." };
  for (const r of toSave) await db().insert(schema.settings).values(r).onDuplicateKeyUpdate({ set: { value: r.value } });
  for (const k of toClear) await db().delete(schema.settings).where(eq(schema.settings.key, k));
  await logActivity(s.uid, "settings.update", "settings", undefined, { saved: toSave.map((r) => r.key), cleared: toClear });
  revalidatePath("/", "layout"); revalidatePath("/admin/settings");
  return { ok: true, message: `Settings saved${toClear.length ? ` (${toClear.length} blank field${toClear.length === 1 ? "" : "s"} reset to the built-in default)` : ""}.` };
}
