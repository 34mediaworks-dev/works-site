import Link from "next/link";
import { eq, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { AdminShell } from "@/components/AdminShell";
import { Info } from "@/components/Info";
const count = async (q: Promise<{ n: unknown }[]>) => Number((await q)[0]?.n ?? 0);
export default async function Dashboard() {
  const [fresh, total, failed, projects, hidden, services, dbProjects] = await Promise.all([
    count(db().select({ n: sql`count(*)` }).from(schema.enquiries).where(eq(schema.enquiries.status, "new"))),
    count(db().select({ n: sql`count(*)` }).from(schema.enquiries)),
    count(db().select({ n: sql`count(*)` }).from(schema.notifications).where(eq(schema.notifications.status, "failed"))),
    count(db().select({ n: sql`count(*)` }).from(schema.projects).where(eq(schema.projects.published, true))),
    count(db().select({ n: sql`count(*)` }).from(schema.projects).where(eq(schema.projects.published, false))),
    count(db().select({ n: sql`count(*)` }).from(schema.services).where(eq(schema.services.published, true))),
    count(db().select({ n: sql`count(*)` }).from(schema.projects)),
  ]);
  return <AdminShell title="Dashboard" help="A quick snapshot. Click any box to open that area. Nothing on this page changes the website.">
    {dbProjects === 0 && <div className="notice"><strong>Your Work and Services pages are showing built-in starter content that can’t be edited yet.</strong> <Link href="/admin/projects">Open Work</Link> or <Link href="/admin/services">Services</Link> and press “Make editable” to load them here — then you can change, hide or delete anything.</div>}
    {failed > 0 && <div className="notice"><strong>{failed} email{failed === 1 ? "" : "s"} failed to send.</strong> Open the enquiry and press “Retry unsent emails”, or check the email setup. <Link href="/admin/enquiries">Go to Enquiries</Link></div>}
    <div className="dash">
      <Link href="/admin/enquiries?status=new"><strong>{fresh}</strong><span>New enquiries</span></Link>
      <Link href="/admin/enquiries"><strong>{total}</strong><span>All enquiries</span></Link>
      <Link href="/admin/projects"><strong>{projects}</strong><span>Projects live{hidden ? ` · ${hidden} hidden` : ""}</span></Link>
      <Link href="/admin/services"><strong>{services}</strong><span>Services live</span></Link>
      <Link href="/admin/content"><strong>✎</strong><span>Edit page text</span></Link>
      <Link href="/admin/media"><strong>▣</strong><span>Pictures &amp; videos</span></Link>
    </div>
    <p style={{ color: "var(--mut)" }}>Where do I change…? <Info text="Quick map. Page wording → Pages. Pictures, videos and the image library → Media. Phone, email, Instagram, booking link, search-engine titles → Settings. Projects and services → Work / Services." /></p>
  </AdminShell>;
}
