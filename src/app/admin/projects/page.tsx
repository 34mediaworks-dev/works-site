import { AdminShell } from "@/components/AdminShell";
import { ProjectForm } from "@/components/ProjectForm";
import { ActionButton } from "@/components/ActionButton";
import { getAllProjectsAdmin } from "@/lib/content";
import { deleteProject, togglePublished } from "./actions";
export default async function Projects() {
  const rows = await getAllProjectsAdmin();
  return <AdminShell title="Projects">
    <p className="lead">{rows.length === 0 ? "No projects saved yet — the site is showing the four built-in starter projects. Add one below to start managing them here." : `${rows.length} project${rows.length === 1 ? "" : "s"} saved. Adding your first project switches the live Work page over to these.`}</p>
    <h2 style={{ fontSize: "1.5rem" }}>Add a project</h2>
    <ProjectForm />
    {rows.length > 0 && <><h2 style={{ fontSize: "1.5rem", marginTop: "2.5rem" }}>Existing projects</h2>
      {rows.map((p) => <div key={p.id} style={{ borderTop: "1px solid #222", padding: "1.5rem 0" }}>
        <p><strong>{p.title}</strong> ({p.slug}) — {p.published ? "published" : "hidden"}
          <span style={{ marginLeft: ".75rem" }}><ActionButton action={togglePublished} fields={{ id: String(p.id), published: p.published ? "0" : "1" }} label={p.published ? "Hide" : "Publish"} confirm={p.published ? `Hide “${p.title}” from the live site?` : undefined} /></span>
          <span style={{ marginLeft: ".5rem" }}><ActionButton action={deleteProject} fields={{ id: String(p.id) }} label="Delete" confirm={`Permanently delete “${p.title}”? This cannot be undone.`} /></span></p>
        <details><summary>Edit</summary><ProjectForm p={p} /></details>
      </div>)}</>}
  </AdminShell>;
}
