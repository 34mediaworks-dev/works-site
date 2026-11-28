"use client";
import { saveProject, type ActionState } from "@/app/admin/projects/actions";
import type { Project } from "@/lib/content";
import { useActionForm } from "./useActionForm";
export function ProjectForm({ p }: { p?: Project & { id?: number } }) {
  const f = useActionForm<ActionState>(saveProject, {}, { resetOnSuccess: !p?.id });
  return (
    <form className="f" ref={f.ref} onSubmit={f.onSubmit} onChange={f.onChange}>
      {p?.id && <input type="hidden" name="id" value={p.id} />}
      <label>Slug (used in the URL, e.g. my-new-project)<input name="slug" defaultValue={p?.slug} required minLength={2} maxLength={80} pattern="[a-z0-9]+(-[a-z0-9]+)*" title="Lowercase letters, numbers and single hyphens" /></label>
      <label>Title<input name="title" defaultValue={p?.title} required minLength={2} maxLength={160} /></label>
      <label>Client<input name="client" defaultValue={p?.client} maxLength={160} /></label>
      <label>Summary (one or two sentences, shown in search results — required to publish)<textarea name="summary" rows={2} maxLength={2000} defaultValue={p?.summary} /></label>
      <label>Full description (leave a blank line between paragraphs)<textarea name="body" rows={6} maxLength={8000} defaultValue={p?.body?.join("\n\n")} /></label>
      <label>Cover image (an uploaded path like /uploads/…, copied from the Media page, or an https:// link — required to publish)<input name="coverPath" maxLength={500} defaultValue={p?.cover} /></label>
      <label>Cover image alt text (describe the image; required when there is a cover)<input name="coverAlt" maxLength={300} defaultValue={p?.alt} /></label>
      <label>Your role on this project<input name="role" maxLength={300} defaultValue={p?.role} /></label>
      <label>Tags (comma separated, up to 12)<input name="tags" maxLength={500} defaultValue={p?.tags?.join(", ")} /></label>
      <label>Video link (optional — https:// YouTube, Vimeo or Instagram; YouTube plays on the page)<input name="videoUrl" type="url" maxLength={500} defaultValue={p?.videoUrl} /></label>
      <label>Order on the Work page (lower numbers first)<input name="sortOrder" type="number" min={-1000} max={1000} step={1} defaultValue={p?.sortOrder ?? 0} /></label>
      <label style={{ flexDirection: "row", display: "flex", gap: ".6rem", alignItems: "center" }}><input type="checkbox" name="published" value="1" defaultChecked={p?.published ?? true} style={{ width: "auto" }} /> Published (visible on the live site)</label>
      <p aria-live="polite">{f.ok && <span className="ok">✓ {f.ok}</span>}{f.error && <span className="err" role="alert">{f.error}</span>}</p>
      <button className="btn" disabled={f.pending}>{f.pending ? "Saving…" : p?.id ? "Save changes" : "Add project"}</button>
    </form>
  );
}
