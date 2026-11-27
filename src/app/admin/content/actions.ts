"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db, schema } from "@/db";
import { requireAdmin, logActivity } from "@/lib/auth";
import { CONTENT, type ContentKey } from "@/lib/content";
export type ActionState = { ok?: boolean; error?: string };
export async function saveContent(_: ActionState, fd: FormData): Promise<ActionState> {
  const s = await requireAdmin();
  const key = z.string().parse(fd.get("key")) as ContentKey;
  if (!(key in CONTENT)) return { error: "Unknown content block." };
  const value = z.string().trim().min(1).max(8000).parse(fd.get("value"));
  await db().insert(schema.contentBlocks).values({ key, value }).onDuplicateKeyUpdate({ set: { value } });
  await logActivity(s.uid, "content.update", "content_block", key);
  revalidatePath("/"); revalidatePath("/about"); revalidatePath("/work"); revalidatePath("/services"); revalidatePath("/contact"); revalidatePath("/admin/content");
  return { ok: true };
}
