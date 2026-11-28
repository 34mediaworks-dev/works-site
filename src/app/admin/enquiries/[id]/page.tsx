import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { AdminShell } from "@/components/AdminShell";
import { Table } from "@/components/Table";
import { retryEmails } from "./actions";
import { EnquiryAdminForm } from "@/components/EnquiryAdminForm";
import { ActionButton } from "@/components/ActionButton";
export default async function Enquiry({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id); if (!Number.isInteger(id)) notFound();
  const [e] = await db().select().from(schema.enquiries).where(eq(schema.enquiries.id, id)).limit(1); if (!e) notFound();
  const notes = await db().select().from(schema.notifications).where(eq(schema.notifications.enquiryId, id));
  return <AdminShell title={e.reference}>
    <p><b>{e.name}</b> · <a href={`mailto:${e.email}`}>{e.email}</a> · {e.phone ?? "no phone"} · {e.kind} · {e.service ?? "no service chosen"}</p>
    <p style={{ whiteSpace: "pre-wrap" }}>{e.message}</p>
    <EnquiryAdminForm id={id} status={e.status} notes={e.adminNotes ?? ""} />
    <h2 style={{ marginTop: "2rem", fontSize: "1.5rem" }}>Notifications</h2>
    <Table head={["Type", "Status"]} rows={notes.map((n) => [n.type, n.status])} />
    <p><ActionButton action={retryEmails} fields={{ id: String(id) }} label="Retry unsent emails" confirm="Re-send any emails for this enquiry that have not gone out yet?" /></p></AdminShell>;
}
