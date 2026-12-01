import "server-only";
import { and, eq, gt } from "drizzle-orm";
import type { z } from "zod";
import { db, schema } from "@/db";
import { sendEmail, getBrand } from "./email";
import { clientConfirmationMail, ownerAlertMail } from "./email-templates";
import { getSetting } from "./content";

export { enquirySchema, makeReference, dedupeKey } from "./enquiry-pure";
import { enquirySchema, makeReference, dedupeKey } from "./enquiry-pure";

export async function createEnquiry(input: z.infer<typeof enquirySchema>, ip: string) {
  if (Date.now() - input.ts < 3000) return { ok: false as const, error: "Please take a moment and try again." };
  const hash = dedupeKey(input.email, input.message);
  const d = db();
  const dup = await d.select({ reference: schema.enquiries.reference }).from(schema.enquiries).where(eq(schema.enquiries.dedupeHash, hash)).limit(1);
  if (dup.length) return { ok: true as const, reference: dup[0].reference, duplicate: true };
  // per-IP throttle: 5 per hour
  const recent = await d.select({ id: schema.enquiries.id }).from(schema.enquiries).where(and(eq(schema.enquiries.ip, ip), gt(schema.enquiries.createdAt, new Date(Date.now() - 3600_000))));
  if (recent.length >= 5) return { ok: false as const, error: "Too many submissions. Please try again later." };

  const reference = makeReference();
  const row = await d.transaction(async (tx) => {
    const [r] = await tx.insert(schema.enquiries).values({ reference, kind: input.kind, name: input.name, email: input.email, phone: input.phone || null, service: input.service || null, message: input.message, dedupeHash: hash, ip }).$returningId();
    await tx.insert(schema.notifications).values([{ enquiryId: r.id, type: "client_confirmation" }, { enquiryId: r.id, type: "owner_alert" }]);
    return r;
  });
  await dispatchNotifications(row.id).catch(() => {});
  return { ok: true as const, reference };
}

/** Sends any pending/failed notifications for an enquiry exactly once each (unique index + status check). */
export async function dispatchNotifications(enquiryId: number) {
  const d = db();
  const [e] = await d.select().from(schema.enquiries).where(eq(schema.enquiries.id, enquiryId)).limit(1);
  if (!e) return;
  const notes = await d.select().from(schema.notifications).where(eq(schema.notifications.enquiryId, enquiryId));
  const brand = await getBrand();
  const owner = (await getSetting("owner_notify_email")) || process.env.OWNER_NOTIFY_EMAIL || "";
  // Both emails go out at the same time so the visitor is not kept waiting.
  await Promise.all(notes.filter((n) => n.status !== "sent").map(async (n) => {
    const to = n.type === "client_confirmation" ? e.email : owner;
    const mail = n.type === "client_confirmation" ? clientConfirmationMail(brand, e) : ownerAlertMail(brand, e);
    const res = to ? await sendEmail(to, mail.subject, mail.html, { text: mail.text, replyTo: n.type === "client_confirmation" ? brand.email : e.email }) : { ok: false as const, error: "No recipient configured" };
    await d.insert(schema.emailLogs).values({ notificationId: n.id, toAddress: to || "(none)", providerId: res.ok ? res.id : null, error: res.ok ? null : res.error });
    await d.update(schema.notifications).set({ status: res.ok ? "sent" : "failed" }).where(eq(schema.notifications.id, n.id));
  }));
}
