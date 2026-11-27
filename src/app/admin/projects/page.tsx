import { AdminShell } from "@/components/AdminShell";
import { ProjectForm } from "@/components/ProjectForm";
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
          <form action={togglePublished} style={{ display: "inline", marginLeft: ".75rem" }}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="published" value={p.published ? "0" : "1"} /><button className="btn ghost" style={{ padding: ".15rem .8rem" }}>{p.published ? "Hide" : "Publish"}</button></form>
          <form action={deleteProject} style={{ display: "inline", marginLeft: ".5rem" }}><input type="hidden" name="id" value={p.id} /><button className="btn ghost" style={{ padding: ".15rem .8rem" }}>Delete</button></form></p>
        <details><summary>Edit</summary><ProjectForm p={p} /></details>
      </div>)}</>}
  </AdminShell>;
}
