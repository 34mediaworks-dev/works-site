"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db, schema } from "@/db";
import { requireAdmin, logActivity } from "@/lib/auth";
import { SETTING_FIELDS } from "@/lib/content";
export type ActionState = { ok?: boolean; error?: string };
export async function saveSettings(_: ActionState, fd: FormData): Promise<ActionState> {
  const s = await requireAdmin();
  const rows = SETTING_FIELDS.map((f) => ({ key: f.key, value: z.string().trim().max(300).parse(fd.get(f.key) ?? "") })).filter((r) => r.value !== "");
  for (const r of rows) await db().insert(schema.settings).values(r).onDuplicateKeyUpdate({ set: { value: r.value } });
  await logActivity(s.uid, "settings.update");
  revalidatePath("/"); revalidatePath("/about"); revalidatePath("/contact"); revalidatePath("/admin/settings");
  return { ok: true };
}
