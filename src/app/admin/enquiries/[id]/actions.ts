"use server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { requireAdmin, logActivity } from "@/lib/auth";
import { recordChange, snapshot } from "@/lib/history";
import { dispatchNotifications } from "@/lib/enquiry";
export type ActionState = { ok?: boolean; error?: string; message?: string };
const idSchema = z.coerce.number().int().positive();
export async function updateEnquiry(_: ActionState, fd: FormData): Promise<ActionState> {
  const s = await requireAdmin(); const id = idSchema.safeParse(fd.get("id"));
  const status = z.enum(["new", "in_progress", "replied", "closed", "spam"]).safeParse(fd.get("status"));
  const notes = z.string().max(5000, "Notes are too long (max 5000 characters).").safeParse(String(fd.get("notes") ?? ""));
  if (!id.success) return { error: "Invalid enquiry." };
  if (!status.success) return { error: "Choose a valid status." };
  if (!notes.success) return { error: notes.error.issues[0].message };
  const [e] = await db().select({ id: schema.enquiries.id }).from(schema.enquiries).where(eq(schema.enquiries.id, id.data)).limit(1);
  if (!e) return { error: "That enquiry no longer exists." };
  const before = await snapshot("enquiry", id.data);
  await db().update(schema.enquiries).set({ status: status.data, adminNotes: notes.data.trim() || null }).where(eq(schema.enquiries.id, id.data));
  await recordChange(s.uid, "enquiry", id.data, before, await snapshot("enquiry", id.data), `Enquiry ${id.data} (status/notes)`);
  revalidatePath(`/admin/enquiries/${id.data}`); revalidatePath("/admin/enquiries");
  return { ok: true, message: `Saved. The status is now “${status.data.replace("_", " ")}”.` };
}
export async function retryEmails(_: ActionState, fd: FormData): Promise<ActionState> {
  const s = await requireAdmin(); const id = idSchema.safeParse(fd.get("id"));
  if (!id.success) return { error: "Invalid enquiry." };
  try { await dispatchNotifications(id.data); } catch { return { error: "Couldn't reach the email service. Nothing was changed. Please try again in a moment." }; }
  await logActivity(s.uid, "enquiry.retry_emails", "enquiry", id.data);
  const notes = await db().select({ status: schema.notifications.status }).from(schema.notifications).where(eq(schema.notifications.enquiryId, id.data));
  revalidatePath(`/admin/enquiries/${id.data}`);
  const failed = notes.filter((n) => n.status !== "sent").length;
  return failed ? { error: `${failed} email${failed === 1 ? "" : "s"} still not sent. Please check the email connection in Admin, Settings.` } : { ok: true, message: "All emails for this enquiry have been sent." };
}
