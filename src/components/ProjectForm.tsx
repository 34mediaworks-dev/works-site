"use client";
import { useActionState } from "react";
import { saveProject, type ActionState } from "@/app/admin/projects/actions";
import type { Project } from "@/lib/content";
export function ProjectForm({ p, onDone }: { p?: Project & { id?: number }; onDone?: () => void }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveProject, {});
  if (state.ok && onDone) onDone();
  return (
    <form className="f" action={action}>
      {p?.id && <input type="hidden" name="id" value={p.id} />}
      <label>Slug (used in the URL, e.g. my-new-project)<input name="slug" defaultValue={p?.slug} required pattern="[a-z0-9]+(-[a-z0-9]+)*" /></label>
      <label>Title<input name="title" defaultValue={p?.title} required /></label>
      <label>Client<input name="client" defaultValue={p?.client} /></label>
      <label>Summary (one or two sentences, shown in search results)<textarea name="summary" rows={2} defaultValue={p?.summary} /></label>
      <label>Full description (leave a blank line between paragraphs)<textarea name="body" rows={6} defaultValue={p?.body?.join("\n\n")} /></label>
      <label>Cover image path (e.g. /images/project-kumta.webp, or a full https:// link)<input name="coverPath" defaultValue={p?.cover} /></label>
      <label>Cover image alt text (describe the image for accessibility)<input name="coverAlt" defaultValue={p?.alt} /></label>
      <label>Your role on this project<input name="role" defaultValue={p?.role} /></label>
      <label>Tags (comma separated)<input name="tags" defaultValue={p?.tags?.join(", ")} /></label>
      <label>Video link (optional, YouTube/Vimeo/Instagram URL)<input name="videoUrl" defaultValue={p?.videoUrl} /></label>
      <label>Order on the Work page (lower numbers first)<input name="sortOrder" type="number" defaultValue={0} /></label>
      <label style={{ flexDirection: "row", display: "flex", gap: ".6rem", alignItems: "center" }}><input type="checkbox" name="published" value="1" defaultChecked={p?.published ?? true} style={{ width: "auto" }} /> Published (visible on the live site)</label>
      {state.error && <p className="err" role="alert">{state.error}</p>}
      <button className="btn" disabled={pending}>{pending ? "Saving…" : "Save project"}</button>
    </form>
  );
}
