"use server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin, logActivity } from "@/lib/auth";
import { getAllProjectsAdmin } from "@/lib/content";
import { SLOTS, parseItems, type SlotData } from "@/lib/slots";
export type SlotState = { ok?: boolean; error?: string; cleared?: boolean };

export async function saveSlot(_: SlotState, fd: FormData): Promise<SlotState> {
  const s = await requireAdmin();
  const name = String(fd.get("name") ?? "");
  const projectSlugs = (await getAllProjectsAdmin()).map((p) => `project.${p.slug}`);
  if (!SLOTS.some((x) => x.name === name) && !projectSlugs.includes(name)) return { error: "Unknown place." };
  const { items, error } = parseItems(String(fd.get("items") ?? ""));
  if (error) return { error };
  const key = `slot.${name}`;
  if (items.length === 0) {
    await db().delete(schema.contentBlocks).where(eq(schema.contentBlocks.key, key));
    await logActivity(s.uid, "slot.clear", "media_slot", name);
  } else {
    const data: SlotData = { mode: fd.get("mode") === "rotate" && items.length > 1 ? "rotate" : "static", interval: Math.min(30, Math.max(2, Number(fd.get("interval")) || 5)), items };
    const value = JSON.stringify(data);
    await db().insert(schema.contentBlocks).values({ key, value }).onDuplicateKeyUpdate({ set: { value } });
    await logActivity(s.uid, "slot.update", "media_slot", name, { items: items.length, mode: data.mode });
  }
  for (const p of ["/", "/about", "/work"]) revalidatePath(p);
  revalidatePath("/work/[slug]", "page"); revalidatePath("/admin/slots");
  return { ok: true, cleared: items.length === 0 };
}
