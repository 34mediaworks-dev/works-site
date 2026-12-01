// Branded, email-client-safe HTML (tables + inline styles) for every email the site sends.
// Pure functions (no server-only imports) so they can be previewed and tested anywhere.

const RED = "#c1121f", GOLD = "#b5a300", INK = "#111111", MUTED = "#6b6a66", LINE = "#e7e4de", PAPER = "#f4f2ee";
const SERIF = "Georgia,'Times New Roman',serif", SANS = "-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

export type Brand = { name: string; person: string; email: string; phone: string; handle: string; instagram: string; bookingUrl?: string; siteUrl: string };
export type EnquiryMail = { reference: string; kind: string; name: string; email: string; phone?: string | null; service?: string | null; message: string; createdAt?: Date | string | null };
export type Mail = { subject: string; html: string; text: string };

const digits = (p: string) => p.replace(/[^\d]/g, "");
const button = (href: string, label: string, primary = true) =>
  `<a href="${esc(href)}" style="display:inline-block;margin:0 8px 8px 0;padding:12px 24px;border-radius:99px;font:600 14px ${SANS};text-decoration:none;${primary ? `background:${RED};color:#ffffff;border:1px solid ${RED}` : `background:#ffffff;color:${INK};border:1px solid ${INK}`}">${esc(label)}</a>`;
const row = (k: string, v: string) => `<tr><td style="padding:10px 0;border-bottom:1px solid ${LINE};width:130px;font:600 12px ${SANS};letter-spacing:.06em;text-transform:uppercase;color:${MUTED};vertical-align:top">${esc(k)}</td><td style="padding:10px 0;border-bottom:1px solid ${LINE};font:15px/1.5 ${SANS};color:${INK};vertical-align:top">${v}</td></tr>`;
const when = (d?: Date | string | null) => { try { return new Date(d ?? Date.now()).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }) + " IST"; } catch { return ""; } };

function layout(b: Brand, o: { preheader: string; eyebrow: string; title: string; body: string; footerNote?: string }) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(o.title)}</title></head>
<body style="margin:0;padding:0;background:${PAPER};-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${esc(o.preheader)}&#8199;&#847;&#8199;&#847;&#8199;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${PAPER}"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid ${LINE}">
<tr><td style="background:#000000;padding:28px 36px"><a href="${esc(b.siteUrl)}" style="font:700 28px ${SANS};letter-spacing:.02em;color:${RED};text-decoration:none">${esc(b.name)}</a><div style="font:italic 14px ${SERIF};color:#9a9893;margin-top:4px">Film · Photography · Digital — by ${esc(b.person)}</div></td></tr>
<tr><td style="height:3px;background:${RED};line-height:3px;font-size:3px">&nbsp;</td></tr>
<tr><td style="padding:36px 36px 12px"><div style="font:italic 15px ${SERIF};color:${GOLD};margin-bottom:8px">${esc(o.eyebrow)}</div><h1 style="margin:0 0 18px;font:400 30px/1.2 ${SERIF};color:${INK}">${o.title}</h1>${o.body}</td></tr>
<tr><td style="padding:12px 36px 32px"><div style="border-top:1px solid ${LINE};padding-top:20px;font:14px/1.7 ${SANS};color:${MUTED}">
<strong style="color:${INK}">${esc(b.person)}</strong> · ${esc(b.name)}<br>
<a href="mailto:${esc(b.email)}" style="color:${MUTED}">${esc(b.email)}</a> · <a href="tel:${esc(b.phone.replace(/\s/g, ""))}" style="color:${MUTED}">${esc(b.phone)}</a><br>
<a href="${esc(b.instagram)}" style="color:${MUTED}">${esc(b.handle)}</a> · <a href="${esc(b.siteUrl)}" style="color:${MUTED}">${esc(b.siteUrl.replace(/^https?:\/\//, ""))}</a></div></td></tr>
</table>
<div style="max-width:600px;padding:16px 24px;font:12px/1.6 ${SANS};color:${MUTED};text-align:center">${o.footerNote ? esc(o.footerNote) + "<br>" : ""}&copy; ${new Date().getFullYear()} ${esc(b.name)}. Sent from ${esc(b.siteUrl.replace(/^https?:\/\//, ""))}. <a href="${esc(b.siteUrl)}/privacy-policy" style="color:${MUTED}">Privacy Policy</a></div>
</td></tr></table></body></html>`;
}
const p = (s: string) => `<p style="margin:0 0 16px;font:16px/1.7 ${SANS};color:${INK}">${s}</p>`;
const steps = (items: string[]) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 20px">${items.map((t, i) => `<tr><td style="width:36px;padding:8px 0;vertical-align:top"><div style="width:26px;height:26px;border-radius:50%;background:${RED};color:#fff;font:600 13px/26px ${SANS};text-align:center">${i + 1}</div></td><td style="padding:8px 0;font:15px/1.6 ${SANS};color:${INK}">${t}</td></tr>`).join("")}</table>`;

/** Sent to the visitor right after they submit the form (enquiry or callback request). */
export function clientConfirmationMail(b: Brand, e: EnquiryMail): Mail {
  const cb = e.kind === "callback";
  const first = e.name.trim().split(/\s+/)[0] || "there";
  const subject = cb ? `We'll call you back — ${e.reference}` : `We received your enquiry — ${e.reference}`;
  const lead = cb
    ? p(`Thank you for asking for a call. ${e.phone ? `I'll ring you on <strong>${esc(e.phone)}</strong> as soon as I can` : `I haven't got a phone number from you, so please reply to this email with the best number and time to reach you`}, usually within one working day.`)
    : p(`Thank you for getting in touch. Your enquiry has reached me and I'll reply personally, usually within one working day.`);
  const body = `${p(`Hi ${esc(first)},`)}${lead}
<div style="background:${PAPER};border-left:4px solid ${RED};border-radius:6px;padding:16px 20px;margin:0 0 24px"><div style="font:600 12px ${SANS};letter-spacing:.08em;text-transform:uppercase;color:${MUTED}">Your reference</div><div style="font:700 22px ${SANS};letter-spacing:.04em;color:${INK};margin-top:2px">${esc(e.reference)}</div><div style="font:13px ${SANS};color:${MUTED};margin-top:2px">Please quote this if you write to us again.</div></div>
<h2 style="margin:0 0 4px;font:400 20px ${SERIF};color:${INK}">What happens next</h2>
${steps(cb ? ["I review your request and the details you sent.", "I call you back to understand your idea, timeline and budget.", "If we're a good fit, I send a written proposal before any work begins."] : ["I read your message and review the details you sent.", "I reply with questions or suggest a short call to talk it through.", "If we're a good fit, I send a written proposal before any work begins."])}
<h2 style="margin:8px 0 8px;font:400 20px ${SERIF};color:${INK}">A copy of what you sent</h2>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px">${row("Request", cb ? "Callback request" : "Project enquiry")}${e.service ? row("Service", esc(e.service)) : ""}${e.phone ? row("Phone", esc(e.phone)) : ""}${row("Message", `<span style="white-space:pre-wrap">${esc(e.message)}</span>`)}</table>
${p(`Want to move faster? Pick a time that suits you:`)}
<div style="margin:0 0 20px">${b.bookingUrl ? button(b.bookingUrl, "Book a call") : ""}${button(`https://wa.me/${digits(b.phone)}?text=${encodeURIComponent(`Hello ${b.person}, this is ${e.name}. My enquiry reference is ${e.reference}.`)}`, "Message on WhatsApp", false)}</div>
${p(`Warm regards,<br><strong>${esc(b.person)}</strong><br><span style="color:${MUTED}">${esc(b.name)}</span>`)}`;
  const text = `Hi ${first},\n\n${cb ? "Thank you for asking for a call. " + (e.phone ? `I'll ring you on ${e.phone}` : "Please reply with the best phone number and time to reach you") + ", usually within one working day." : "Thank you for getting in touch. I'll reply personally, usually within one working day."}\n\nYour reference: ${e.reference}\n\nWhat you sent:\n${e.service ? "Service: " + e.service + "\n" : ""}${e.message}\n\n${b.bookingUrl ? "Book a call: " + b.bookingUrl + "\n" : ""}WhatsApp: https://wa.me/${digits(b.phone)}\n\n${b.person}\n${b.name} · ${b.email} · ${b.phone}\n${b.siteUrl}`;
  return { subject, text, html: layout(b, { preheader: cb ? `Reference ${e.reference} — I'll call you back soon.` : `Reference ${e.reference} — I'll reply personally within one working day.`, eyebrow: cb ? "Callback requested" : "Enquiry received", title: cb ? `We&rsquo;ll call you <em>back</em>` : `Thank you, <em>${esc(first)}</em>`, body, footerNote: "You're receiving this because you sent a request through our website." }) };
}

/** Sent to the owner when a new enquiry/callback arrives. Reply goes straight to the visitor (set as reply-to). */
export function ownerAlertMail(b: Brand, e: EnquiryMail): Mail {
  const cb = e.kind === "callback";
  const subject = `${cb ? "📞 Callback request" : "New enquiry"} from ${e.name} — ${e.reference}`;
  const body = `${p(cb ? `<strong>${esc(e.name)}</strong> would like a <strong>callback</strong>.${e.phone ? "" : " <span style=\"color:" + RED + "\">No phone number was given — reply by email.</span>"}` : `<strong>${esc(e.name)}</strong> sent a new project enquiry.`)}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px">${row("Reference", `<strong>${esc(e.reference)}</strong>`)}${row("Type", cb ? "Callback request" : "Project enquiry")}${row("Name", esc(e.name))}${row("Email", `<a href="mailto:${esc(e.email)}" style="color:${RED}">${esc(e.email)}</a>`)}${row("Phone", e.phone ? `<a href="tel:${esc(e.phone.replace(/\s/g, ""))}" style="color:${RED}">${esc(e.phone)}</a>` : "—")}${row("Service", e.service ? esc(e.service) : "—")}${row("Received", esc(when(e.createdAt)))}</table>
<div style="font:600 12px ${SANS};letter-spacing:.08em;text-transform:uppercase;color:${MUTED};margin-bottom:6px">Message</div>
<div style="background:${PAPER};border-radius:8px;padding:16px 20px;font:15px/1.7 ${SANS};color:${INK};white-space:pre-wrap;margin-bottom:24px">${esc(e.message)}</div>
<div>${button(`mailto:${e.email}?subject=${encodeURIComponent("Re: your enquiry " + e.reference)}`, "Reply by email")}${e.phone ? button(`tel:${e.phone.replace(/\s/g, "")}`, "Call now", false) : ""}${e.phone ? button(`https://wa.me/${digits(e.phone)}`, "WhatsApp", false) : ""}${button(`${b.siteUrl}/admin/enquiries`, "Open in admin", false)}</div>`;
  const text = `${cb ? "CALLBACK REQUEST" : "New enquiry"} ${e.reference}\n\nName: ${e.name}\nEmail: ${e.email}\nPhone: ${e.phone || "—"}\nService: ${e.service || "—"}\nReceived: ${when(e.createdAt)}\n\n${e.message}\n\nOpen in admin: ${b.siteUrl}/admin/enquiries`;
  return { subject, text, html: layout(b, { preheader: `${e.name}: ${e.message.slice(0, 90)}`, eyebrow: cb ? "Callback request" : "New enquiry", title: cb ? `Call <em>${esc(e.name)}</em> back` : `A new enquiry from <em>${esc(e.name)}</em>`, body, footerNote: "Internal notification — sent to the alert address in Admin → Settings." }) };
}

/** The "Send a test email" button in Admin → Settings. */
export function testMail(b: Brand, to: string): Mail {
  const body = `${p(`If you can read this, your email connection works. Enquiry confirmations to visitors and new-enquiry alerts to you will be delivered like this.`)}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px">${row("Sent to", esc(to))}${row("Sent at", esc(when()))}${row("Website", esc(b.siteUrl))}</table>
${p(`Tip: if this landed in spam, mark it &ldquo;Not spam&rdquo; so future alerts reach your inbox.`)}`;
  return { subject: `Test email from ${b.name} — your email connection works`, text: `Your email connection works. Sent to ${to} at ${when()}.`, html: layout(b, { preheader: "Your email connection is working.", eyebrow: "Connection test", title: `Email is <em>working</em>`, body, footerNote: "Internal test message from Admin → Settings." }) };
}
