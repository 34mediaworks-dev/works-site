import { desc } from "drizzle-orm";
import { db, schema } from "@/db";
import { currentSession, logActivity } from "@/lib/auth";

export const dynamic = "force-dynamic";
// A cell that starts with = + - @ could run as a formula when opened in Excel, so it is prefixed with an apostrophe.
const cell = (v: unknown) => { let s = v === null || v === undefined ? "" : v instanceof Date ? v.toISOString() : String(v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };

/** Download of every enquiry as a CSV file. Signed-in admins only. */
export async function GET() {
  const s = await currentSession();
  if (!s) return new Response("Please sign in first.", { status: 401 });
  const rows = await db().select().from(schema.enquiries).orderBy(desc(schema.enquiries.createdAt));
  const head = ["Reference", "Received (UTC)", "Type", "Status", "Name", "Email", "Phone", "Service", "Message", "Your notes"];
  const lines = [head.map(cell).join(","), ...rows.map((r) => [r.reference, r.createdAt, r.kind, r.status, r.name, r.email, r.phone, r.service, r.message, r.adminNotes].map(cell).join(","))];
  await logActivity(s.uid, "enquiry.export", "enquiry", undefined, { count: rows.length });
  return new Response("\uFEFF" + lines.join("\r\n"), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="enquiries-${new Date().toISOString().slice(0, 10)}.csv"`, "Cache-Control": "no-store" } });
}
