import Link from "next/link";
import { desc, eq, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { AdminShell } from "@/components/AdminShell";
import { Info } from "@/components/Info";
const STATUSES = ["new", "in_progress", "replied", "closed", "spam"] as const;
export default async function Enquiries({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const q = (await searchParams).status; const status = STATUSES.find((s) => s === q);
  const base = db().select().from(schema.enquiries);
  const [rows, [failed], [projects]] = await Promise.all([
    (status ? base.where(eq(schema.enquiries.status, status)) : base).orderBy(desc(schema.enquiries.createdAt)).limit(200),
    db().select({ n: sql<number>`count(*)` }).from(schema.notifications).where(eq(schema.notifications.status, "failed")),
    db().select({ n: sql<number>`count(*)` }).from(schema.projects),
  ]);
  const fresh = rows.filter((r) => r.status === "new").length;
  return <AdminShell title="Enquiries" help="Your inbox. It lists everyone who used the contact form. Open one to read the message, set its status and keep private notes. Clients automatically get a confirmation email and you get an alert email. This is the home screen of the admin.">
    {Number(failed?.n ?? 0) > 0 && <div className="notice"><strong>{Number(failed.n)} email{Number(failed.n) === 1 ? "" : "s"} failed to send.</strong> Open the enquiry and press “Retry unsent emails”, or check the email connection in <Link href="/admin/settings#integrations">Settings → Connections</Link>.</div>}
    {Number(projects?.n ?? 0) === 0 && <div className="notice"><strong>Your Work and Services pages show built-in starter content that can’t be edited yet.</strong> Open <Link href="/admin/projects">Work</Link> / <Link href="/admin/services">Services</Link> and press “Make them editable”.</div>}
    <p>{[["", "All"], ...STATUSES.map((s) => [s, s.replace("_", " ")])].map(([v, t]) => <Link key={v} href={v ? `/admin/enquiries?status=${v}` : "/admin/enquiries"} style={{ marginRight: "1rem", fontWeight: (status ?? "") === v ? 600 : 300 }}>{t}</Link>)}<Info text="Filter the list by status. “new” = not opened yet, “spam” = junk you have marked." />{!status && fresh > 0 && <span style={{ marginLeft: "1rem", color: "var(--gold)" }}>{fresh} new</span>}</p>
    <p><a href="/admin/enquiries/export">Download all enquiries (CSV for Excel)</a><Info text="Saves every enquiry, with its status and your notes, as a spreadsheet file you can open in Excel or Google Sheets. Good for keeping your own backup." /></p>
    <div className="wrap-x"><table><thead><tr><th>Ref<Info text="The reference number the client was given in their confirmation email. Click to open." /></th><th>Name</th><th>Service<Info text="What the visitor chose in “What do you need?”." /></th><th>Type<Info text="“enquiry” = project enquiry; “callback” = they asked you to call them." /></th><th>Status<Info text="Your own tracking label, clients never see it." /></th><th>Received (IST)</th></tr></thead><tbody>
      {rows.map((r) => <tr key={r.id}><td><Link href={`/admin/enquiries/${r.id}`}>{r.reference}</Link></td><td>{r.name}</td><td>{r.service ?? "-"}</td><td>{r.kind}</td><td>{r.status === "new" ? <strong>new</strong> : r.status.replace("_", " ")}</td><td>{new Date(r.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })}</td></tr>)}
      {!rows.length && <tr><td colSpan={6}>{status ? `No ${status.replace("_", " ")} enquiries.` : "No enquiries yet."}</td></tr>}</tbody></table></div></AdminShell>;
}
