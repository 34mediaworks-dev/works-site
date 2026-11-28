import Link from "next/link";
import { requireAdmin, destroySession, type Role } from "@/lib/auth";
import { redirect } from "next/navigation";
const links = ["dashboard", "enquiries", "projects", "services", "content", "media", "slots", "users", "notifications", "activity-logs", "settings", "seo"];
/** Every admin page wraps its content in this. It enforces auth server-side before rendering anything. */
export async function AdminShell({ title, children, roles }: { title: string; children: React.ReactNode; roles?: Role[] }) {
  const s = await requireAdmin(roles);
  async function logout() { "use server"; await destroySession(); redirect("/admin/login"); }
  return (<div style={{ padding: "1.5rem 0" }}>
    <nav aria-label="Admin"><ul>{links.map((l) => <li key={l}><Link href={`/admin/${l}`}>{l.replace("-", " ")}</Link></li>)}</ul></nav>
    <p className="eyebrow">{s.name} ({s.role}) <form action={logout} style={{ display: "inline" }}><button className="btn ghost" style={{ padding: ".2rem .9rem" }}>Sign out</button></form></p>
    <h1 style={{ fontSize: "2.5rem" }}>{title}</h1>{children}</div>);
}
