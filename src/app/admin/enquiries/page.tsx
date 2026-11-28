import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { AdminShell } from "@/components/AdminShell";
const STATUSES = ["new", "in_progress", "replied", "closed", "spam"] as const;
export default async function Enquiries({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const q = (await searchParams).status; const status = STATUSES.find((s) => s === q);
  const base = db().select().from(schema.enquiries);
  const rows = await (status ? base.where(eq(schema.enquiries.status, status)) : base).orderBy(desc(schema.enquiries.createdAt)).limit(200);
  return <AdminShell title="Enquiries" help="Everyone who used the contact form. Open one to read the message, set its status and keep private notes. Clients automatically get a confirmation email and you get an alert email.">
    <p>{[["", "All"], ...STATUSES.map((s) => [s, s.replace("_", " ")])].map(([v, t]) => <Link key={v} href={v ? `/admin/enquiries?status=${v}` : "/admin/enquiries"} style={{ marginRight: "1rem", fontWeight: (status ?? "") === v ? 600 : 300 }}>{t}</Link>)}</p>
    <div className="wrap-x"><table><thead><tr><th>Ref</th><th>Name</th><th>Service</th><th>Type</th><th>Status</th><th>Received</th></tr></thead><tbody>
      {rows.map((r) => <tr key={r.id}><td><Link href={`/admin/enquiries/${r.id}`}>{r.reference}</Link></td><td>{r.name}</td><td>{r.service ?? "—"}</td><td>{r.kind}</td><td>{r.status === "new" ? <strong>new</strong> : r.status.replace("_", " ")}</td><td>{r.createdAt.toISOString().slice(0, 16).replace("T", " ")}</td></tr>)}
      {!rows.length && <tr><td colSpan={6}>{status ? `No ${status.replace("_", " ")} enquiries.` : "No enquiries yet."}</td></tr>}</tbody></table></div></AdminShell>;
}
