import "server-only";
export { esc } from "./email-templates";

export async function sendEmail(to: string, subject: string, html: string, extra: { text?: string; replyTo?: string } = {}): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const key = process.env.RESEND_API_KEY, from = process.env.EMAIL_FROM;
  if (!key || !from) return { ok: false, error: "Email provider not configured (RESEND_API_KEY / EMAIL_FROM)" };
  try {
    const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify({ from, to, subject, html, ...(extra.text ? { text: extra.text } : {}), ...(extra.replyTo ? { reply_to: extra.replyTo } : {}) }), signal: AbortSignal.timeout(10000) });
    const j = (await r.json().catch(() => ({}))) as { id?: string; message?: string };
    return r.ok && j.id ? { ok: true, id: j.id } : { ok: false, error: `HTTP ${r.status}: ${j.message ?? "unknown error"}` };
  } catch (e) { return { ok: false, error: e instanceof Error ? e.message : "network error" }; }
}

/** Branding + contact details used in every email; follows whatever is set in Admin → Settings. */
export async function getBrand(): Promise<import("./email-templates").Brand> {
  const { getSite } = await import("./content");
  const site = await getSite();
  const siteUrl = (process.env.SITE_URL || "https://works34.art").replace(/\/$/, "");
  return { name: site.name, person: site.person, email: site.email, phone: site.phone, handle: site.handle, instagram: site.instagram, bookingUrl: site.bookingUrl, siteUrl };
}
