import { desc } from "drizzle-orm";
import { PathField } from "@/components/PathField";
import { db, schema } from "@/db";
import { AdminShell } from "@/components/AdminShell";
import { MediaUploadForm } from "@/components/MediaUploadForm";
import { SlotEditor } from "@/components/SlotEditor";
import { ActionButton } from "@/components/ActionButton";
import { Info } from "@/components/Info";
import { getAllProjectsAdmin, getSlot } from "@/lib/content";
import { SLOTS, SLOT_DEFAULTS, itemSeconds, youTubeId, type SlotItem } from "@/lib/slots";
import imgs from "@/content/images.json";
import { deleteMedia } from "./actions";
const builtIn = Object.keys(imgs).map((k) => ({ path: `/images/${k}.webp`, alt: k.replace(/-/g, " ") }));
export default async function Media() {
  const [rows, projects] = await Promise.all([db().select().from(schema.media).orderBy(desc(schema.media.createdAt)).limit(200).catch(() => []), getAllProjectsAdmin()]);
  const places = [
    ...SLOTS.map((s) => ({ name: s.name as string, label: s.label as string, def: SLOT_DEFAULTS[s.name] ?? [] })),
    ...projects.map((p) => ({ name: `project.${p.slug}`, label: `Project page: ${p.title}`, def: [{ type: "image", src: p.cover, alt: p.alt } as SlotItem, ...(p.videoUrl && youTubeId(p.videoUrl) ? [{ type: "youtube", src: p.videoUrl, alt: `${p.title}: film` } as SlotItem] : [])] })),
  ];
  const data = await Promise.all(places.map((p) => getSlot(p.name)));
  const library = [...rows.map((m) => ({ path: m.path, alt: m.alt })), ...builtIn];
  return <AdminShell title="Pictures & videos" help="Two things: (1) see and change every picture and YouTube video shown on the website: each with its own on-screen time: and (2) keep a library of the images you upload.">
    <h2 style={{ fontSize: "1.5rem" }}>Where pictures and videos appear <Info text="Every place on the website that shows a picture or video. Open one to see what is there now, replace it, reorder, add more, or set how many seconds each stays on screen when the place rotates. “Back to original” restores the built-in picture." /></h2>
    <p className="lead">Open a place to see and edit what visitors see there.</p>
    {places.map((p, i) => { const d = data[i], items = d?.items ?? p.def; return <details key={p.name} id={`place-${p.name}`} style={{ borderTop: "1px solid #222", padding: ".75rem 0" }}>
      <summary>{p.label} <span style={{ color: "var(--mut)" }}>({items.length} item{items.length === 1 ? "" : "s"}{items.length > 1 ? (d?.mode === "rotate" ? `, rotating (${items.map((x) => itemSeconds(x, d.interval) + "s").join(" · ")})` : ", first one shown") : ""}{d ? "" : " · original"})</span></summary>
      <SlotEditor key={`${p.name}:${JSON.stringify(d)}`} name={p.name} items={items} mode={d?.mode ?? "static"} custom={!!d} library={library} /></details>; })}
    <h2 id="library" style={{ fontSize: "1.5rem", marginTop: "3rem" }}>Picture and video library <Info text="Your uploaded pictures and videos plus the pictures built into the site. Uploading only saves the file: it shows on the website once you use it above or as a project cover. A picture that is in use can’t be deleted." /></h2>
    <p className="lead">Uploaded files are saved to {process.env.BLOB_READ_WRITE_TOKEN ? "Vercel Blob storage, which persists across redeploys." : "this server’s own disk, which may not survive a redeploy: keep a copy of anything important."}</p>
    <div id="upload"><MediaUploadForm /></div>
    <h3 style={{ marginTop: "2rem" }}>Your uploads ({rows.length})</h3>
    {rows.length === 0 && <p style={{ color: "var(--mut)" }}>Nothing uploaded yet.</p>}
    <div className="grid">{rows.map((m) => <div key={m.id}>
      {m.mime?.startsWith("video/")
        ? <video src={m.path} controls muted preload="metadata" style={{ width: "100%", aspectRatio: "4/3", objectFit: "cover", borderRadius: ".75rem", background: "#111" }} />
        // eslint-disable-next-line @next/next/no-img-element
        : <img src={m.path} alt={m.alt} style={{ width: "100%", aspectRatio: "4/3", objectFit: "cover", borderRadius: ".75rem" }} />}
      <label style={{ display: "block", marginTop: ".5rem" }}><span>Path <Info text="Copy this into a project’s Cover image box, or choose the image from the library menu in a place above." /></span>
        <PathField value={m.path} /></label>
      <p style={{ color: "var(--mut)", fontSize: ".9rem" }}>{m.alt}</p>
      <ActionButton action={deleteMedia} fields={{ id: String(m.id) }} label="Delete" confirm="Permanently delete this file? This cannot be undone." />
    </div>)}</div>
    <h3 style={{ marginTop: "2rem" }}>Built-in pictures ({builtIn.length}) <Info text="Pictures that come with the website. They can be used anywhere above or as a project cover, but not deleted." /></h3>
    <div className="grid">{builtIn.map((m) => <div key={m.path}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={m.path} alt={m.alt} loading="lazy" style={{ width: "100%", aspectRatio: "4/3", objectFit: "cover", borderRadius: ".75rem" }} />
      <PathField value={m.path} label={`Path of ${m.alt}`} /></div>)}</div>
  </AdminShell>;
}
