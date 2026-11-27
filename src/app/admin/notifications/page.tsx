import { db, schema } from "@/db";
import { AdminShell } from "@/components/AdminShell";
import { Table } from "@/components/Table";
import { desc } from "drizzle-orm";
export default async function Page() {
  const r = await db().select().from(schema.emailLogs).orderBy(desc(schema.emailLogs.createdAt)).limit(200); return <AdminShell title="Notifications"><Table head={["When","To","Provider id","Error"]} rows={r.map((x) => [x.createdAt, x.toAddress, x.providerId, x.error])} /></AdminShell>;
}
