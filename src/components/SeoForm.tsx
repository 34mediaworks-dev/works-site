"use client";
import { useActionState } from "react";
import { saveSeo, type ActionState } from "@/app/admin/seo/actions";
export function SeoForm({ path, row }: { path: string; row?: { title?: string | null; description?: string | null; ogImage?: string | null } }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveSeo, {});
  return <form className="f" action={action} style={{ marginBottom: "2rem", borderTop: "1px solid #222", paddingTop: "1.5rem" }}>
    <input type="hidden" name="path" value={path} />
    <p className="eyebrow">{path === "/" ? "Home page" : path}</p>
    <label>Page title (up to 70 characters, leave blank for the default)<input name="title" maxLength={70} defaultValue={row?.title ?? ""} /></label>
    <label>Meta description (up to 170 characters)<textarea name="description" maxLength={170} rows={2} defaultValue={row?.description ?? ""} /></label>
    <label>Social share image URL (optional)<input name="ogImage" defaultValue={row?.ogImage ?? ""} /></label>
    {state.ok && <p className="ok">Saved.</p>}{state.error && <p className="err" role="alert">{state.error}</p>}
    <button className="btn ghost" disabled={pending} style={{ justifySelf: "start" }}>{pending ? "Saving…" : "Save"}</button>
  </form>;
}
