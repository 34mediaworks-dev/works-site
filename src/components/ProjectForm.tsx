"use client";
import { saveProject, type ActionState } from "@/app/admin/projects/actions";
import type { Project } from "@/lib/content";
import { useActionForm } from "./useActionForm";
import { Info } from "./Info";
import { UploadButton } from "./UploadButton";
export function ProjectForm({ p }: { p?: Project & { id?: number } }) {
  const f = useActionForm<ActionState>(saveProject, {}, { resetOnSuccess: !p?.id });
  return (
    <form className="f" ref={f.ref} onSubmit={f.onSubmit} onChange={f.onChange}>
      {p?.id && <input type="hidden" name="id" value={p.id} />}
      <label><span>Slug (web address ending) <Info text="The last part of this project’s web address, e.g. “my-film” → works34.art/work/my-film. Lowercase letters, numbers and hyphens. Changing it later changes the link, so old shared links will stop working." /></span><input name="slug" defaultValue={p?.slug} required minLength={2} maxLength={80} pattern="[a-z0-9]+(-[a-z0-9]+)*" title="Lowercase letters, numbers and single hyphens" /></label>
      <label><span>Title <Info text="The project name shown on its card, its page heading and in the browser tab." /></span><input name="title" defaultValue={p?.title} required minLength={2} maxLength={160} /></label>
      <label><span>Client <Info text="Shown under the title on the project card and page, e.g. “Decathlon Jayanagar”." /></span><input name="client" defaultValue={p?.client} maxLength={160} /></label>
      <label><span>Summary (required to publish) <Info text="One or two sentences. Used as the description in Google results and when the project is shared on social media." /></span><textarea name="summary" rows={2} maxLength={2000} defaultValue={p?.summary} /></label>
      <label><span>Full description <Info text="The story shown on the project page. Leave a blank line between paragraphs." /></span><textarea name="body" rows={6} maxLength={8000} defaultValue={p?.body?.join("\n\n")} /></label>
      <label><span>Cover image (required to publish) <Info text="The picture on the project card and at the top of its page. Upload one with the button below, paste a link, or copy a path from Pictures & videos. For several pictures or a video on the project page, use Media → Where pictures and videos appear." /></span><input name="coverPath" maxLength={500} defaultValue={p?.cover} /></label>
      <UploadButton imagesOnly label="Upload a cover picture from your computer" describe={() => (f.ref.current?.elements.namedItem("coverAlt") as HTMLInputElement | null)?.value ?? ""} onDone={(u) => { const el = f.ref.current?.elements; (el?.namedItem("coverPath") as HTMLInputElement).value = u.url; f.onChange(); }} />
      <label><span>Cover image description <Info text="Describes the picture for blind visitors and Google Images. Required whenever there is a cover image." /></span><input name="coverAlt" maxLength={300} defaultValue={p?.alt} /></label>
      <label><span>Your role <Info text="Shown as “Creative contribution” on the project page, e.g. “Cinematography & editing”." /></span><input name="role" maxLength={300} defaultValue={p?.role} /></label>
      <label><span>Tags (comma separated, up to 12) <Info text="Small labels on the project page. The first tag also shows on the project card." /></span><input name="tags" maxLength={500} defaultValue={p?.tags?.join(", ")} /></label>
      <label><span>Video link (optional) <Info text="An https:// YouTube, Vimeo or Instagram link. YouTube plays right on the project page; the others show a “Watch the film” button." /></span><input name="videoUrl" type="url" maxLength={500} defaultValue={p?.videoUrl} /></label>
      <label><span>Order (lower first) <Info text="Controls the position on the home and Work pages. 0 is first, 1 is next, and so on." /></span><input name="sortOrder" type="number" min={-1000} max={1000} step={1} defaultValue={p?.sortOrder ?? 0} /></label>
      <label style={{ flexDirection: "row", display: "flex", gap: ".6rem", alignItems: "center" }}><input type="checkbox" name="published" value="1" defaultChecked={p?.published ?? true} style={{ width: "auto" }} /> <span>Published <Info text="Ticked = visible to everyone on the website. Unticked = saved as a hidden draft." /></span></label>
      <p aria-live="polite">{f.ok && <span className="ok">✓ {f.ok}</span>}{f.error && <span className="err" role="alert">{f.error}</span>}</p>
      <button className="btn" disabled={f.pending}>{f.pending ? "Saving…" : p?.id ? "Save changes" : "Add project"}</button>
    </form>
  );
}
