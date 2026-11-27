import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { AdminShell } from "@/components/AdminShell";
import { Table } from "@/components/Table";
import { updateEnquiry, retryEmails } from "./actions";
export default async function Enquiry({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id); if (!Number.isInteger(id)) notFound();
  const [e] = await db().select().from(schema.enquiries).where(eq(schema.enquiries.id, id)).limit(1); if (!e) notFound();
  const notes = await db().select().from(schema.notifications).where(eq(schema.notifications.enquiryId, id));
  return <AdminShell title={e.reference}>
    <p><b>{e.name}</b> · <a href={`mailto:${e.email}`}>{e.email}</a> · {e.phone ?? "no phone"} · {e.kind} · {e.service ?? "no service chosen"}</p>
    <p style={{ whiteSpace: "pre-wrap" }}>{e.message}</p>
    <form className="f" action={updateEnquiry}><input type="hidden" name="id" value={id} />
      <label>Status<select name="status" defaultValue={e.status}>{["new", "in_progress", "replied", "closed", "spam"].map((s) => <option key={s}>{s}</option>)}</select></label>
      <label>Admin notes<textarea name="notes" rows={5} defaultValue={e.adminNotes ?? ""} /></label><button className="btn">Save</button></form>
    <h2 style={{ marginTop: "2rem", fontSize: "1.5rem" }}>Notifications</h2>
    <Table head={["Type", "Status"]} rows={notes.map((n) => [n.type, n.status])} />
    <form action={retryEmails}><input type="hidden" name="id" value={id} /><button className="btn ghost">Retry unsent emails</button></form></AdminShell>;
}
