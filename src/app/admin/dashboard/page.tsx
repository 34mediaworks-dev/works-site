import { eq, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { AdminShell } from "@/components/AdminShell";
export default async function Dashboard() {
  const rows = await db().select({ status: schema.enquiries.status, n: sql<number>`count(*)` }).from(schema.enquiries).groupBy(schema.enquiries.status);
  const [failed] = await db().select({ n: sql<number>`count(*)` }).from(schema.notifications).where(eq(schema.notifications.status, "failed"));
  return <AdminShell title="Dashboard"><div className="nums">{["new", "in_progress", "replied", "closed", "spam"].map((s) => <div key={s}><strong>{Number(rows.find((r) => r.status === s)?.n ?? 0)}</strong><span>{s.replace("_", " ")}</span></div>)}
    <div><strong>{Number(failed.n)}</strong><span>failed emails</span></div></div></AdminShell>;
}
