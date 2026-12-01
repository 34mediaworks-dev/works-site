"use server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin, logActivity } from "@/lib/auth";
import { sendEmail, getBrand } from "@/lib/email";
import { testMail, clientConfirmationMail, ownerAlertMail, type EnquiryMail } from "@/lib/email-templates";
import { recordChange, snapshot } from "@/lib/history";
import { SETTING_FIELDS, SOCIALS, getSetting } from "@/lib/content";
import { isEmail, isPhone, isHttpsUrl, isInstagramUrl, isUrlOn } from "@/lib/validate";
export type ActionState = { ok?: boolean; error?: string; message?: string };
const RULES: Record<string, (v: string) => string | null> = {
  email: (v) => (isEmail(v) ? null : "Contact email isn't a valid email address."),
  phone: (v) => (isPhone(v) ? null : "Contact phone must be 7–15 digits; only digits, spaces, + ( ) and - are allowed."),
  handle: (v) => (/^@?[A-Za-z0-9._]{2,60}$/.test(v) ? null : "Instagram handle should look like @yourname (letters, numbers, . and _)."),
  instagram: (v) => (isInstagramUrl(v) ? null : "Instagram URL must be an https://instagram.com/… link."),
  whatsapp_message: (v) => (v.length >= 10 ? null : "WhatsApp message should be at least 10 characters (or leave it blank for the built-in one)."),
  booking_url: (v) => (isHttpsUrl(v) ? null : "Booking link must be an https:// link (e.g. https://calendly.com/yourname)."),
  ...Object.fromEntries(SOCIALS.map((x) => [x.key, (v: string) => (isUrlOn(v, x.hosts) ? null : `${x.name} link must be an https:// link on ${x.hosts[0]} (e.g. ${x.example}).`)])),
  owner_notify_email: (v) => (isEmail(v) ? null : "Alert email isn't a valid email address."),
};
export async function saveSettings(_: ActionState, fd: FormData): Promise<ActionState> {
  const s = await requireAdmin(["owner"]);
  const errors: string[] = []; const toSave: { key: string; value: string }[] = []; const toClear: string[] = [];
  for (const f of SETTING_FIELDS) {
    const v = String(fd.get(f.key) ?? "").trim();
    if (!v) { toClear.push(f.key); continue; }
    if (v.length > 300) { errors.push(`${f.label} is too long (max 300 characters).`); continue; }
    const bad = RULES[f.key]?.(v); if (bad) errors.push(bad); else toSave.push({ key: f.key, value: v });
  }
  if (errors.length) return { error: errors.join(" ") + " Nothing was saved." };
  const label = (k: string) => `Setting: ${SETTING_FIELDS.find((f) => f.key === k)?.label ?? k}`;
  for (const r of toSave) { const before = await snapshot("setting", r.key); await db().insert(schema.settings).values(r).onDuplicateKeyUpdate({ set: { value: r.value } }); await recordChange(s.uid, "setting", r.key, before, await snapshot("setting", r.key), label(r.key)); }
  for (const k of toClear) { const before = await snapshot("setting", k); await db().delete(schema.settings).where(eq(schema.settings.key, k)); await recordChange(s.uid, "setting", k, before, null, label(k)); }
  revalidatePath("/", "layout"); revalidatePath("/admin/settings");
  return { ok: true, message: `Settings saved${toClear.length ? ` (${toClear.length} blank field${toClear.length === 1 ? "" : "s"} reset to the built-in default)` : ""}.` };
}

/** Sends a short test email to the owner-alert address so you can prove the email connection works end to end. */
export async function sendTestEmail(_: ActionState, _fd: FormData): Promise<ActionState> {
  const s = await requireAdmin(["owner"]);
  const to = (await getSetting("owner_notify_email")) || process.env.OWNER_NOTIFY_EMAIL || "";
  if (!to) return { error: "No alert email is set. Add one under “Where new-enquiry alerts go” above, then try again." };
  const m = testMail(await getBrand(), to);
  const r = await sendEmail(to, m.subject, m.html, { text: m.text });
  await logActivity(s.uid, "email.test", "email", undefined, { to, ok: r.ok });
  return r.ok ? { ok: true, message: `Sent to ${to} — check that inbox (and spam).` } : { error: `Couldn't send: ${r.error}` };
}

/** Sends the three real email designs (visitor enquiry, visitor callback, your alert) with made-up details, so you can see exactly what clients receive. */
export async function sendSampleEmails(_: ActionState, _fd: FormData): Promise<ActionState> {
  const s = await requireAdmin(["owner"]);
  const to = (await getSetting("owner_notify_email")) || process.env.OWNER_NOTIFY_EMAIL || "";
  if (!to) return { error: "No alert email is set. Add one under “Where new-enquiry alerts go” above, then try again." };
  const b = await getBrand();
  const base: EnquiryMail = { reference: "WRK-SAMPLE-0001", kind: "enquiry", name: "Asha Rao", email: to, phone: "+91 98450 12345", service: "Documentary filmmaking", message: "Hi, we’d like a 5-minute film about our family-run organic farm. Could we talk this week about timelines and budget?", createdAt: new Date() };
  const mails = [
    { tag: "Client email — project enquiry", m: clientConfirmationMail(b, base), reply: b.email },
    { tag: "Client email — callback request", m: clientConfirmationMail(b, { ...base, kind: "callback" }), reply: b.email },
    { tag: "Your alert — new enquiry", m: ownerAlertMail(b, base), reply: to },
  ];
  let sent = 0, firstErr = "";
  for (const x of mails) {
    const r = await sendEmail(to, `[SAMPLE] ${x.m.subject}`, x.m.html, { text: x.m.text, replyTo: x.reply });
    if (r.ok) sent++; else if (!firstErr) firstErr = r.error;
  }
  await logActivity(s.uid, "email.samples", "email", undefined, { to, sent });
  return sent === mails.length ? { ok: true, message: `Sent ${sent} sample emails to ${to} — check that inbox (and spam).` } : { error: `Only ${sent} of ${mails.length} sent. ${firstErr}` };
}
