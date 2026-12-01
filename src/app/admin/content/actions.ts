"use server";
import { revalidatePath } from "next/cache";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { recordChange, snapshot } from "@/lib/history";
import { CONTENT, type ContentKey } from "@/lib/content";
import { parseNumbers, parseLines } from "@/lib/validate";
export type ActionState = { ok?: boolean; error?: string; message?: string };
export async function saveContent(_: ActionState, fd: FormData): Promise<ActionState> {
  const s = await requireAdmin();
  const key = String(fd.get("key") ?? "");
  if (!(key in CONTENT)) return { error: "Unknown content block." };
  const def = CONTENT[key as ContentKey];
  const value = String(fd.get("value") ?? "").trim();
  if (value.length < 5) return { error: "This can't be empty or just a few letters. Please write at least 5 characters." };
  const max = key.startsWith("legal.") ? 30000 : def.long ? 8000 : 300;
  if (value.length > max) return { error: `Too long: this field allows up to ${max} characters (you have ${value.length}).` };
  if (key === "home.numbers") { const r = parseNumbers(value); if (r.error) return { error: r.error }; }
  if (key === "about.expertise") { const r = parseLines(value, 12, 80); if (r.error) return { error: r.error }; }
  if (key === "home.heading" && !/^[^*]*(\*[^*]+\*[^*]*)*$/.test(value)) return { error: "Stars must come in pairs around a word, like *Creative*." };
  const before = await snapshot("content_block", key);
  await db().insert(schema.contentBlocks).values({ key, value }).onDuplicateKeyUpdate({ set: { value } });
  await recordChange(s.uid, "content_block", key, before, await snapshot("content_block", key), `Page text: ${def.label}`);
  revalidatePath("/"); revalidatePath("/about"); revalidatePath("/work"); revalidatePath("/services"); revalidatePath("/contact"); revalidatePath("/privacy-policy"); revalidatePath("/terms"); revalidatePath("/admin/content");
  return { ok: true, message: "Saved. Live on the site within about a minute." };
}
