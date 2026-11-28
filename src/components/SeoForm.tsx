"use client";
import { saveSeo, type ActionState } from "@/app/admin/seo/actions";
import { useActionForm } from "./useActionForm";
export function SeoForm({ path, row }: { path: string; row?: { title?: string | null; description?: string | null; ogImage?: string | null } }) {
  const f = useActionForm<ActionState>(saveSeo, {});
  return <form className="f" onSubmit={f.onSubmit} onChange={f.onChange} style={{ marginBottom: "2rem", borderTop: "1px solid #222", paddingTop: "1.5rem" }}>
    <input type="hidden" name="path" value={path} />
    <p className="eyebrow">{path === "/" ? "Home page" : path}</p>
    <label>Page title (up to 70 characters, leave blank for the default)<input name="title" maxLength={70} defaultValue={row?.title ?? ""} /></label>
    <label>Meta description (50–170 characters, or blank for the default)<textarea name="description" maxLength={170} rows={2} defaultValue={row?.description ?? ""} /></label>
    <label>Social share image (uploaded path starting with / or https:// link, optional)<input name="ogImage" maxLength={300} defaultValue={row?.ogImage ?? ""} /></label>
    <p aria-live="polite">{f.ok && <span className="ok">✓ {f.ok}</span>}{f.error && <span className="err" role="alert">{f.error}</span>}</p>
    <button className="btn ghost" disabled={f.pending} style={{ justifySelf: "start" }}>{f.pending ? "Saving…" : "Save"}</button>
  </form>;
}
