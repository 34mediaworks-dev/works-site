"use client";
import { useActionState } from "react";
import { uploadMedia, type ActionState } from "@/app/admin/media/actions";
export function MediaUploadForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(uploadMedia, {});
  return (
    <form className="f" action={action}>
      <label>Image file (JPEG, PNG, WebP or GIF, up to 8 MB)<input type="file" name="file" accept="image/jpeg,image/png,image/webp,image/gif" required /></label>
      <label>Alt text (describe the image for accessibility and SEO)<input name="alt" required minLength={2} maxLength={300} /></label>
      {state.ok && <p className="ok">Uploaded. Copy its path below into a Project, Content or SEO field.</p>}
      {state.error && <p className="err" role="alert">{state.error}</p>}
      <button className="btn" disabled={pending}>{pending ? "Uploading…" : "Upload"}</button>
    </form>
  );
}
