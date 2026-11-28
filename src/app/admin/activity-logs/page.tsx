import { db, schema } from "@/db";
import { AdminShell } from "@/components/AdminShell";
import { Table } from "@/components/Table";
import { desc } from "drizzle-orm";
export default async function Page() {
  const r = await db().select().from(schema.activityLogs).orderBy(desc(schema.activityLogs.createdAt)).limit(300); return <AdminShell title="Change history" roles={["owner"]} help="Every sign-in and every change made in the admin, newest first. Read-only."><p><a href="/admin/settings">← Back to Settings</a></p><Table head={["When","User","Action","Entity","IP"]} rows={r.map((x) => [x.createdAt, x.userId, x.action, x.entity ? x.entity + "#" + x.entityId : "", x.ip])} /></AdminShell>;
}
