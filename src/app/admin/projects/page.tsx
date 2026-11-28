import { AdminShell } from "@/components/AdminShell";
import { ProjectForm } from "@/components/ProjectForm";
import { ActionButton } from "@/components/ActionButton";
import { Info } from "@/components/Info";
import { getAllProjectsAdmin } from "@/lib/content";
import { deleteProject, togglePublished, importStarterProjects } from "./actions";
export default async function Projects() {
  const rows = await getAllProjectsAdmin();
  return <AdminShell title="Work" help="Your projects. Each one gets a card on the home and Work pages and its own page. Add, edit, hide or delete them here. Pictures and videos for a project page are set under Media.">
    {rows.length === 0 && <div className="notice"><strong>The website is showing 4 built-in starter projects that can’t be edited yet.</strong> <Info text="Pressing the button copies them into your editor. The website looks identical afterwards, but every project becomes editable, hideable and deletable." /><p><ActionButton action={importStarterProjects} fields={{}} label="Make them editable" className="btn" confirm="Copy the 4 starter projects into the editor so you can change them?" /></p></div>}
    <h2 style={{ fontSize: "1.5rem" }}>Add a project <Info text="Creates a new project. Saved as a live project if Published is ticked, otherwise as a hidden draft only you can see here." /></h2>
    <ProjectForm />
    {rows.length > 0 && <><h2 style={{ fontSize: "1.5rem", marginTop: "2.5rem" }}>Your projects ({rows.length}) <Info text="Lowest “order” number appears first. Hide removes a project from the website without deleting it; Delete is permanent." /></h2>
      {rows.map((p) => <div key={p.id} style={{ borderTop: "1px solid #222", padding: "1.5rem 0" }}>
        <p>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={p.cover} alt="" width={64} height={48} style={{ objectFit: "cover", borderRadius: ".4rem", verticalAlign: "middle", marginRight: ".75rem" }} /><strong>{p.title}</strong> ({p.slug}) — {p.published ? "live" : "hidden"} · <a href={`/work/${p.slug}`} target="_blank" rel="noopener noreferrer">view ↗</a>
          <span style={{ marginLeft: ".75rem" }}><ActionButton action={togglePublished} fields={{ id: String(p.id), published: p.published ? "0" : "1" }} label={p.published ? "Hide" : "Publish"} confirm={p.published ? `Hide “${p.title}” from the live site?` : undefined} /></span>
          <span style={{ marginLeft: ".5rem" }}><ActionButton action={deleteProject} fields={{ id: String(p.id) }} label="Delete" confirm={`Permanently delete “${p.title}”? This cannot be undone.`} /></span></p>
        <details><summary>Edit</summary><ProjectForm p={p} /></details>
      </div>)}</>}
  </AdminShell>;
}
