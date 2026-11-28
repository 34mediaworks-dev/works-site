import { AdminShell } from "@/components/AdminShell";
import { getAllServicesAdmin } from "@/lib/content";
import { deleteService } from "./actions";
import { ActionButton } from "@/components/ActionButton";
import { ServiceForm } from "@/components/ServiceForm";
export default async function Services() {
  const rows = await getAllServicesAdmin();
  return <AdminShell title="Services">
    <p className="lead">{rows.length === 0 ? "No services saved yet — the site is showing the five built-in starter services." : `${rows.length} service${rows.length === 1 ? "" : "s"} saved.`}</p>
    <h2 style={{ fontSize: "1.5rem" }}>Add a service</h2><ServiceForm />
    {rows.map((s) => <div key={s.id} style={{ borderTop: "1px solid #222", padding: "1.5rem 0" }}>
      <p><strong>{s.title}</strong> ({s.slug}) — {s.published ? "published" : "hidden"}
        <span style={{ marginLeft: ".5rem" }}><ActionButton action={deleteService} fields={{ id: String(s.id) }} label="Delete" confirm={`Permanently delete “${s.title}”? This cannot be undone.`} /></span></p>
      <details><summary>Edit</summary><ServiceForm s={s} /></details></div>)}
  </AdminShell>;
}
