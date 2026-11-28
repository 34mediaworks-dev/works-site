"use server";
import { revalidatePath } from "next/cache";
import { db, schema } from "@/db";
import { requireAdmin, logActivity } from "@/lib/auth";
import { CONTENT, type ContentKey } from "@/lib/content";
import { parseNumbers, parseLines } from "@/lib/validate";
export type ActionState = { ok?: boolean; error?: string; message?: string };
export async function saveContent(_: ActionState, fd: FormData): Promise<ActionState> {
  const s = await requireAdmin();
  const key = String(fd.get("key") ?? "");
  if (!(key in CONTENT)) return { error: "Unknown content block." };
  const def = CONTENT[key as ContentKey];
  const value = String(fd.get("value") ?? "").trim();
  if (value.length < 5) return { error: "This can't be empty or just a few letters — write at least 5 characters." };
  if (value.length > (def.long ? 8000 : 300)) return { error: `Too long: this field allows up to ${def.long ? 8000 : 300} characters (you have ${value.length}).` };
  if (key === "home.numbers") { const r = parseNumbers(value); if (r.error) return { error: r.error }; }
  if (key === "about.expertise") { const r = parseLines(value, 12, 80); if (r.error) return { error: r.error }; }
  if (key === "home.heading" && !/^[^*]*(\*[^*]+\*[^*]*)*$/.test(value)) return { error: "Stars must come in pairs around a word, like *Creative*." };
  await db().insert(schema.contentBlocks).values({ key, value }).onDuplicateKeyUpdate({ set: { value } });
  await logActivity(s.uid, "content.update", "content_block", key);
  revalidatePath("/"); revalidatePath("/about"); revalidatePath("/work"); revalidatePath("/services"); revalidatePath("/contact"); revalidatePath("/privacy-policy"); revalidatePath("/terms"); revalidatePath("/admin/content");
  return { ok: true, message: "Saved. Live on the site within about a minute." };
}
