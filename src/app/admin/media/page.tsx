import { desc } from "drizzle-orm";
import { db, schema } from "@/db";
import { AdminShell } from "@/components/AdminShell";
import { MediaUploadForm } from "@/components/MediaUploadForm";
import { SlotForm } from "@/components/SlotForm";
import { ActionButton } from "@/components/ActionButton";
import { Info } from "@/components/Info";
import { getAllProjectsAdmin, getSlot } from "@/lib/content";
import { SLOTS, itemsToText } from "@/lib/slots";
import { deleteMedia } from "./actions";
export default async function Media() {
  const [rows, projects] = await Promise.all([db().select().from(schema.media).orderBy(desc(schema.media.createdAt)).limit(200).catch(() => []), getAllProjectsAdmin()]);
  const places = [...SLOTS.map((s) => ({ name: s.name as string, label: s.label as string })), ...projects.map((p) => ({ name: `project.${p.slug}`, label: `Project page — ${p.title}` }))];
  const data = await Promise.all(places.map((p) => getSlot(p.name)));
  const library = rows.map((m) => ({ path: m.path, alt: m.alt }));
  return <AdminShell title="Media" help="Two things: (1) choose which pictures or YouTube videos appear in each place on the website, and (2) keep a library of the images you upload.">
    <h2 style={{ fontSize: "1.5rem" }}>Where pictures and videos appear <Info text="Pick a place, paste a YouTube link or choose images from your library, and save. One item = shown as is. Several items = a slideshow that changes automatically. Emptying a place restores the original picture." /></h2>
    <p className="lead">Open a place to change what visitors see there.</p>
    {places.map((p, i) => <details key={p.name} style={{ borderTop: "1px solid #222", padding: ".75rem 0" }}><summary>{p.label} <span style={{ color: "var(--mut)" }}>— {data[i] ? `${data[i]!.items.length} item${data[i]!.items.length === 1 ? "" : "s"}${data[i]!.mode === "rotate" ? ", rotating" : ""}` : "original picture"}</span></summary>
      <SlotForm name={p.name} label={p.label} items={data[i] ? itemsToText(data[i]!.items) : ""} mode={data[i]?.mode ?? "static"} interval={data[i]?.interval ?? 5} library={library} /></details>)}
    <h2 style={{ fontSize: "1.5rem", marginTop: "3rem" }}>Image library <Info text="Your uploaded pictures. Uploading only stores a picture — it shows on the website once you use it above or as a project cover. A picture that is in use can’t be deleted." /></h2>
    <p className="lead">Uploaded files are saved to {process.env.BLOB_READ_WRITE_TOKEN ? "Vercel Blob storage, which persists across redeploys." : "this server’s own disk, which may not survive a redeploy — keep a copy of anything important."}</p>
    <MediaUploadForm />
    {rows.length > 0 && <div className="grid" style={{ marginTop: "2rem" }}>{rows.map((m) => <div key={m.id}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={m.path} alt={m.alt} style={{ width: "100%", aspectRatio: "4/3", objectFit: "cover", borderRadius: ".75rem" }} />
      <label style={{ display: "block", marginTop: ".5rem" }}><span>Path <Info text="Copy this into a project’s Cover image box, or use the “Add from library” menu in a place above." /></span>
        <input readOnly value={m.path} onFocus={(e) => e.currentTarget.select()} /></label>
      <p style={{ color: "var(--mut)", fontSize: ".9rem" }}>{m.alt}</p>
      <ActionButton action={deleteMedia} fields={{ id: String(m.id) }} label="Delete" confirm="Permanently delete this image? This cannot be undone." />
    </div>)}</div>}
  </AdminShell>;
}
