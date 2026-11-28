"use server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { revertChange } from "@/lib/history";
export type ActionState = { ok?: boolean; error?: string; message?: string };
export async function revertLog(_: ActionState, fd: FormData): Promise<ActionState> {
  const s = await requireAdmin(["owner"]);
  const id = z.coerce.number().int().positive().safeParse(fd.get("id"));
  if (!id.success) return { error: "Invalid entry." };
  return revertChange(id.data, s.uid);
}
