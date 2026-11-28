"use client";
import { uploadMedia, type ActionState } from "@/app/admin/media/actions";
import { useActionForm } from "./useActionForm";
import { Info } from "./Info";
export function MediaUploadForm() {
  const f = useActionForm<ActionState>(uploadMedia, {}, { resetOnSuccess: true });
  return (
    <form className="f" ref={f.ref} onSubmit={f.onSubmit} onChange={f.onChange}>
      <label><span>Image file (JPEG, PNG, WebP or GIF, up to 8 MB) <Info text="Adds the picture to your library. It doesn’t appear on the website until you use it — in a project cover, or in “Where pictures and videos appear” above." /></span><input type="file" name="file" accept="image/jpeg,image/png,image/webp,image/gif" required /></label>
      <label><span>Description (5–300 characters) <Info text="Describes the picture for blind visitors and Google Images, e.g. “Craftsman carving a wooden door in Kumta”." /></span><input name="alt" required minLength={5} maxLength={300} /></label>
      <p aria-live="polite">{f.ok && <span className="ok">✓ {f.ok}</span>}{f.error && <span className="err" role="alert">{f.error}</span>}</p>
      <button className="btn" disabled={f.pending}>{f.pending ? "Uploading…" : "Upload"}</button>
    </form>
  );
}
