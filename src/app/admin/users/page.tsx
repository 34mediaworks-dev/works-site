import { db, schema } from "@/db";
import { AdminShell } from "@/components/AdminShell";
import { Table } from "@/components/Table";

export default async function Page() {
  const r = await db().select({ e: schema.adminUsers.email, n: schema.adminUsers.name, m: schema.adminUsers.mfaEnabled, a: schema.adminUsers.active }).from(schema.adminUsers); return <AdminShell title="Users" roles={["owner"]}><Table head={["Email","Name","MFA","Active"]} rows={r.map((x) => [x.e, x.n, x.m ? "on" : "off", x.a ? "yes" : "no"])} /></AdminShell>;
}
