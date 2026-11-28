"use client";
import { uploadMedia, type ActionState } from "@/app/admin/media/actions";
import { useActionForm } from "./useActionForm";
export function MediaUploadForm() {
  const f = useActionForm<ActionState>(uploadMedia, {}, { resetOnSuccess: true });
  return (
    <form className="f" ref={f.ref} onSubmit={f.onSubmit} onChange={f.onChange}>
      <label>Image file (JPEG, PNG, WebP or GIF, up to 8 MB)<input type="file" name="file" accept="image/jpeg,image/png,image/webp,image/gif" required /></label>
      <label>Alt text (describe the image for accessibility and SEO, 5–300 characters)<input name="alt" required minLength={5} maxLength={300} /></label>
      <p aria-live="polite">{f.ok && <span className="ok">✓ {f.ok}</span>}{f.error && <span className="err" role="alert">{f.error}</span>}</p>
      <button className="btn" disabled={f.pending}>{f.pending ? "Uploading…" : "Upload"}</button>
    </form>
  );
}
