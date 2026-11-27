"use server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { requireAdmin, logActivity } from "@/lib/auth";
import { dispatchNotifications } from "@/lib/enquiry";
const idSchema = z.coerce.number().int().positive();
export async function updateEnquiry(fd: FormData) {
  const s = await requireAdmin(); const id = idSchema.parse(fd.get("id"));
  const status = z.enum(["new", "in_progress", "replied", "closed", "spam"]).parse(fd.get("status"));
  const notes = z.string().max(5000).parse(fd.get("notes") ?? "");
  await db().update(schema.enquiries).set({ status, adminNotes: notes }).where(eq(schema.enquiries.id, id));
  await logActivity(s.uid, "enquiry.update", "enquiry", id, { status });
  revalidatePath(`/admin/enquiries/${id}`);
}
export async function retryEmails(fd: FormData) {
  const s = await requireAdmin(); const id = idSchema.parse(fd.get("id"));
  await dispatchNotifications(id); await logActivity(s.uid, "enquiry.retry_emails", "enquiry", id);
  revalidatePath(`/admin/enquiries/${id}`);
}
