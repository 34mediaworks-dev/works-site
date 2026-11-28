"use server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin, logActivity } from "@/lib/auth";
import { getAllProjectsAdmin } from "@/lib/content";
import { SLOTS, parseItems, type SlotData } from "@/lib/slots";
export type SlotState = { ok?: boolean; error?: string; message?: string };

export async function saveSlot(_: SlotState, fd: FormData): Promise<SlotState> {
  const s = await requireAdmin();
  const name = String(fd.get("name") ?? "");
  const projectSlugs = (await getAllProjectsAdmin()).map((p) => `project.${p.slug}`);
  if (!SLOTS.some((x) => x.name === name) && !projectSlugs.includes(name)) return { error: "Unknown place." };
  const { items, error } = parseItems(String(fd.get("items") ?? ""));
  if (error) return { error: error + " Nothing was saved." };
  const interval = Number(fd.get("interval") || 5);
  if (!Number.isFinite(interval) || interval < 2 || interval > 30) return { error: "Seconds per picture must be a number from 2 to 30." };
  const key = `slot.${name}`;
  if (items.length === 0) {
    await db().delete(schema.contentBlocks).where(eq(schema.contentBlocks.key, key));
    await logActivity(s.uid, "slot.clear", "media_slot", name);
  } else {
    const data: SlotData = { mode: fd.get("mode") === "rotate" && items.length > 1 ? "rotate" : "static", interval: Math.round(interval), items };
    const value = JSON.stringify(data);
    await db().insert(schema.contentBlocks).values({ key, value }).onDuplicateKeyUpdate({ set: { value } });
    await logActivity(s.uid, "slot.update", "media_slot", name, { items: items.length, mode: data.mode });
  }
  for (const p of ["/", "/about", "/work"]) revalidatePath(p);
  revalidatePath("/work/[slug]", "page"); revalidatePath("/admin/media");
  return { ok: true, message: items.length === 0 ? "Cleared — this place now shows the original picture." : `Saved ${items.length} item${items.length === 1 ? "" : "s"}. Live on the site within about a minute.` };
}
