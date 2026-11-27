import "server-only";
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
export { esc };

export async function sendEmail(to: string, subject: string, html: string): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const key = process.env.RESEND_API_KEY, from = process.env.EMAIL_FROM;
  if (!key || !from) return { ok: false, error: "Email provider not configured (RESEND_API_KEY / EMAIL_FROM)" };
  try {
    const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify({ from, to, subject, html }), signal: AbortSignal.timeout(10000) });
    const j = (await r.json().catch(() => ({}))) as { id?: string; message?: string };
    return r.ok && j.id ? { ok: true, id: j.id } : { ok: false, error: `HTTP ${r.status}: ${j.message ?? "unknown error"}` };
  } catch (e) { return { ok: false, error: e instanceof Error ? e.message : "network error" }; }
}
export const clientConfirmation = (name: string, ref: string) =>
  `<div style="font-family:Arial,sans-serif;max-width:560px"><h2>Thank you, ${esc(name)}.</h2><p>Your enquiry has reached .WORKS. Your reference is <strong>${esc(ref)}</strong>. You will hear back soon.</p><p>— Yogeshwar R<br>@Framestalks.works</p></div>`;
export const ownerAlert = (e: { reference: string; name: string; email: string; phone?: string | null; service?: string | null; message: string }) =>
  `<div style="font-family:Arial,sans-serif"><h3>New enquiry ${esc(e.reference)}</h3><p><b>${esc(e.name)}</b> &lt;${esc(e.email)}&gt; ${esc(e.phone ?? "")}</p><p>Service: ${esc(e.service ?? "—")}</p><p style="white-space:pre-wrap">${esc(e.message)}</p></div>`;
