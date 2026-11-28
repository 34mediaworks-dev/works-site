import { AdminShell } from "@/components/AdminShell";
import { ServiceForm } from "@/components/ServiceForm";
import { ActionButton } from "@/components/ActionButton";
import { Info } from "@/components/Info";
import { getAllServicesAdmin } from "@/lib/content";
import { deleteService, importStarterServices } from "./actions";
export default async function Services() {
  const rows = await getAllServicesAdmin();
  return <AdminShell title="Services" help="The services listed on your Services page and offered in the contact form’s “What do you need?” drop-down. Add, edit, hide or delete them here.">
    {rows.length === 0 && <div className="notice"><strong>The website is showing 5 built-in starter services that can’t be edited yet.</strong> <Info text="Pressing the button copies them into your editor. The website looks identical afterwards, but every service becomes editable, hideable and deletable." /><p><ActionButton action={importStarterServices} fields={{}} label="Make them editable" className="btn" confirm="Copy the 5 starter services into the editor so you can change them?" /></p></div>}
    <h2 style={{ fontSize: "1.5rem" }}>Add a service <Info text="Creates a new service. It appears on the Services page and in the contact form drop-down once Published is ticked." /></h2><ServiceForm />
    {rows.map((s) => <div key={s.id} style={{ borderTop: "1px solid #222", padding: "1.5rem 0" }}>
      <p><strong>{s.title}</strong> ({s.slug}) — {s.published ? "live" : "hidden"}
        <span style={{ marginLeft: ".5rem" }}><ActionButton action={deleteService} fields={{ id: String(s.id) }} label="Delete" confirm={`Permanently delete “${s.title}”? This cannot be undone.`} /></span></p>
      <details><summary>Edit</summary><ServiceForm s={s} /></details></div>)}
  </AdminShell>;
}
