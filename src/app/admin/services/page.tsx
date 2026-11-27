import { AdminShell } from "@/components/AdminShell";
import { getAllServicesAdmin } from "@/lib/content";
import { saveService, deleteService } from "./actions";
import { ServiceForm } from "@/components/ServiceForm";
export default async function Services() {
  const rows = await getAllServicesAdmin();
  return <AdminShell title="Services">
    <p className="lead">{rows.length === 0 ? "No services saved yet — the site is showing the five built-in starter services." : `${rows.length} service${rows.length === 1 ? "" : "s"} saved.`}</p>
    <h2 style={{ fontSize: "1.5rem" }}>Add a service</h2><ServiceForm />
    {rows.map((s) => <div key={s.id} style={{ borderTop: "1px solid #222", padding: "1.5rem 0" }}>
      <p><strong>{s.title}</strong> ({s.slug}) — {s.published ? "published" : "hidden"}
        <form action={deleteService} style={{ display: "inline", marginLeft: ".5rem" }}><input type="hidden" name="id" value={s.id} /><button className="btn ghost" style={{ padding: ".15rem .8rem" }}>Delete</button></form></p>
      <details><summary>Edit</summary><ServiceForm s={s} /></details></div>)}
  </AdminShell>;
}
