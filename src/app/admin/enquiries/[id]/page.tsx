import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { AdminShell } from "@/components/AdminShell";
import { Table } from "@/components/Table";
import { Info } from "@/components/Info";
import { retryEmails } from "./actions";
import { EnquiryAdminForm } from "@/components/EnquiryAdminForm";
import { ActionButton } from "@/components/ActionButton";
export default async function Enquiry({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id); if (!Number.isInteger(id)) notFound();
  const [e] = await db().select().from(schema.enquiries).where(eq(schema.enquiries.id, id)).limit(1); if (!e) notFound();
  const notes = await db().select().from(schema.notifications).where(eq(schema.notifications.enquiryId, id));
  return <AdminShell title={e.reference} help="One enquiry. Read the message, reply by email or phone from your own inbox/phone, then set the status and add private notes here.">
    <p><b>{e.name}</b> · <a href={`mailto:${e.email}`}>{e.email}</a> · {e.phone ?? "no phone"} · {e.kind} · {e.service ?? "no service chosen"}</p>
    <p style={{ color: "var(--mut)" }}>Received {new Date(e.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })} IST</p>
    <p style={{ display: "flex", gap: ".6rem", flexWrap: "wrap" }}>
      <a className="btn" href={`mailto:${e.email}?subject=${encodeURIComponent(`Re: your enquiry ${e.reference}`)}`}>Reply by email</a>
      {e.phone && <a className="btn ghost" href={`tel:${e.phone.replace(/\s/g, "")}`}>Call</a>}
      {e.phone && <a className="btn ghost" href={`https://wa.me/${e.phone.replace(/[^\d]/g, "")}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
    </p>
    <p style={{ whiteSpace: "pre-wrap" }}>{e.message}</p>
    <EnquiryAdminForm id={id} status={e.status} notes={e.adminNotes ?? ""} />
    <h2 style={{ marginTop: "2rem", fontSize: "1.5rem" }}>Emails sent for this enquiry <Info text="Each enquiry triggers two emails: a confirmation to the client and an alert to you. “failed” usually means the email connection needs attention, see Settings → Connections. Use Retry to send any that are missing." /></h2>
    <Table head={[["Email", "client_confirmation = the thank-you sent to the visitor; owner_alert = the alert sent to you."], ["Status", "sent, pending or failed."]]} rows={notes.map((n) => [n.type, n.status])} />
    <p><ActionButton action={retryEmails} fields={{ id: String(id) }} label="Retry unsent emails" confirm="Re-send any emails for this enquiry that have not gone out yet?" /></p></AdminShell>;
}
