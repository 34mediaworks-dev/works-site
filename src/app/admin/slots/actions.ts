"use server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { getAllProjectsAdmin } from "@/lib/content";
import { recordChange, snapshot } from "@/lib/history";
import { SLOTS, validateItems, type SlotData } from "@/lib/slots";
export type SlotState = { ok?: boolean; error?: string; message?: string };

export async function saveSlot(_: SlotState, fd: FormData): Promise<SlotState> {
  const s = await requireAdmin();
  const name = String(fd.get("name") ?? "");
  const projects = await getAllProjectsAdmin();
  const known = SLOTS.find((x) => x.name === name)?.label ?? projects.map((p) => ({ n: `project.${p.slug}`, l: `Project page — ${p.title}` })).find((x) => x.n === name)?.l;
  if (!known) return { error: "Unknown place." };
  let raw: unknown; try { raw = JSON.parse(String(fd.get("items") ?? "[]")); } catch { return { error: "Couldn't read the list — reload the page and try again." }; }
  const { items, error } = validateItems(raw);
  if (error) return { error: error + " Nothing was saved." };
  const key = `slot.${name}`, before = await snapshot("content_block", key);
  if (items.length === 0 || fd.get("reset") === "1") {
    await db().delete(schema.contentBlocks).where(eq(schema.contentBlocks.key, key));
  } else {
    const data: SlotData = { mode: fd.get("mode") === "rotate" && items.length > 1 ? "rotate" : "static", interval: 5, items };
    const value = JSON.stringify(data);
    await db().insert(schema.contentBlocks).values({ key, value }).onDuplicateKeyUpdate({ set: { value } });
  }
  await recordChange(s.uid, "content_block", key, before, await snapshot("content_block", key), `Pictures/videos: ${known}`);
  revalidatePath("/", "layout"); revalidatePath("/admin/media");
  const cleared = items.length === 0 || fd.get("reset") === "1";
  return { ok: true, message: cleared ? "Back to the original picture." : `Saved ${items.length} item${items.length === 1 ? "" : "s"}. Live on the site within about a minute.` };
}
