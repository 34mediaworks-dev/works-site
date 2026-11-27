import Link from "next/link";
import { desc } from "drizzle-orm";
import { db, schema } from "@/db";
import { AdminShell } from "@/components/AdminShell";
export default async function Enquiries() {
  const rows = await db().select().from(schema.enquiries).orderBy(desc(schema.enquiries.createdAt)).limit(200);
  return <AdminShell title="Enquiries"><div className="wrap-x"><table><thead><tr><th>Ref</th><th>Name</th><th>Type</th><th>Status</th><th>Received</th></tr></thead><tbody>
    {rows.map((r) => <tr key={r.id}><td><Link href={`/admin/enquiries/${r.id}`}>{r.reference}</Link></td><td>{r.name}</td><td>{r.kind}</td><td>{r.status}</td><td>{r.createdAt.toISOString().slice(0, 16).replace("T", " ")}</td></tr>)}
    {!rows.length && <tr><td colSpan={5}>No enquiries yet.</td></tr>}</tbody></table></div></AdminShell>;
}
