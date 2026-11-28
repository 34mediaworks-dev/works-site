import { requireAdmin, destroySession, type Role } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Info } from "@/components/Info";
import { AdminNav } from "@/components/AdminNav";
import { AdminSearch } from "@/components/AdminSearch";
import { OpenOnHash } from "@/components/OpenOnHash";
import { adminIndex } from "@/lib/admin-index";
/** Every admin page wraps its content in this. It enforces auth server-side before rendering anything. `help` adds an (i) next to the title. */
export async function AdminShell({ title, children, roles, help }: { title: string; children: React.ReactNode; roles?: Role[]; help?: string }) {
  const s = await requireAdmin(roles);
  async function logout() { "use server"; await destroySession(); redirect("/admin/login"); }
  return (<div style={{ padding: "1.5rem 0" }}>
    <AdminNav /><AdminSearch entries={adminIndex()} /><OpenOnHash />
    <p className="eyebrow">{s.name} ({s.role}) <form action={logout} style={{ display: "inline" }}><button className="btn ghost" style={{ padding: ".2rem .9rem" }}>Sign out</button></form></p>
    <h1 style={{ fontSize: "2.5rem" }}>{title}{help && <Info text={help} />}</h1>{children}</div>);
}
