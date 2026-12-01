"use client";
import { saveSeo, type ActionState } from "@/app/admin/seo/actions";
import { useActionForm } from "./useActionForm";
import { Info } from "./Info";
export function SeoForm({ path, row, auto }: { path: string; auto?: { title: string; description: string }; row?: { title?: string | null; description?: string | null; ogImage?: string | null } }) {
  const f = useActionForm<ActionState>(saveSeo, {});
  return <form className="f" onSubmit={f.onSubmit} onChange={f.onChange} style={{ marginBottom: "1.5rem" }}>
    <input type="hidden" name="path" value={path} />
    <label><span>Title in Google &amp; the browser tab (up to 70) <Info text="What search results and the browser tab show for this page. Leave blank to use the automatic title." /></span><input name="title" maxLength={70} placeholder={auto?.title} defaultValue={row?.title ?? ""} /></label>
    <label><span>Description in Google (50-170 characters) <Info text="The grey text under your link in search results and in WhatsApp/Instagram link previews. Leave blank for the automatic one." /></span><textarea name="description" maxLength={170} placeholder={auto?.description} rows={2} defaultValue={row?.description ?? ""} /></label>
    <label><span>Share image (optional) <Info text="The picture shown when this page’s link is shared on WhatsApp, Facebook or LinkedIn. Use a path from Media → Image library or an https:// link." /></span><input name="ogImage" maxLength={300} defaultValue={row?.ogImage ?? ""} /></label>
    <p aria-live="polite">{f.ok && <span className="ok">✓ {f.ok}</span>}{f.error && <span className="err" role="alert">{f.error}</span>}</p>
    <button className="btn ghost" disabled={f.pending} style={{ justifySelf: "start" }}>{f.pending ? "Saving…" : "Save"}</button>
  </form>;
}
