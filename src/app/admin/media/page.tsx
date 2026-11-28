import { desc } from "drizzle-orm";
import { db, schema } from "@/db";
import { AdminShell } from "@/components/AdminShell";
import { MediaUploadForm } from "@/components/MediaUploadForm";
import { deleteMedia } from "./actions";
import { ActionButton } from "@/components/ActionButton";
export default async function Media() {
  const rows = await db().select().from(schema.media).orderBy(desc(schema.media.createdAt)).limit(200).catch(() => []);
  return <AdminShell title="Media">
    <p className="lead">Uploaded files are saved to {process.env.BLOB_READ_WRITE_TOKEN ? "Vercel Blob storage, which persists across redeploys." : "this server's own disk, in public/uploads/ — on some hosts that storage does not survive a redeploy, so keep a copy of anything important on your own computer too."}</p>
    <h2 style={{ fontSize: "1.5rem" }}>Upload an image</h2>
    <MediaUploadForm />
    {rows.length > 0 && <><h2 style={{ fontSize: "1.5rem", marginTop: "2.5rem" }}>Uploaded images</h2>
      <div className="grid">{rows.map((m) => <div key={m.id}>
        <img src={m.path} alt={m.alt} style={{ width: "100%", aspectRatio: "4/3", objectFit: "cover", borderRadius: ".75rem" }} />
        <label style={{ display: "block", marginTop: ".5rem" }}>Path (copy this into a Project, Content or SEO field)
          <input readOnly value={m.path} onFocus={(e) => e.currentTarget.select()} /></label>
        <p style={{ color: "var(--mut)", fontSize: ".9rem" }}>{m.alt}</p>
        <ActionButton action={deleteMedia} fields={{ id: String(m.id) }} label="Delete" confirm="Permanently delete this image? This cannot be undone." />
      </div>)}</div></>}
  </AdminShell>;
}
