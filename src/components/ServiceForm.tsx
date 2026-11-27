"use client";
import { useActionState } from "react";
import { saveService, type ActionState } from "@/app/admin/services/actions";
import type { Service } from "@/lib/content";
export function ServiceForm({ s }: { s?: Service & { id?: number } }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveService, {});
  return <form className="f" action={action}>
    {s?.id && <input type="hidden" name="id" value={s.id} />}
    <label>Slug<input name="slug" defaultValue={s?.slug} required pattern="[a-z0-9]+(-[a-z0-9]+)*" /></label>
    <label>Title<input name="title" defaultValue={s?.title} required /></label>
    <label>Description<textarea name="description" rows={3} defaultValue={s?.text} /></label>
    <label style={{ flexDirection: "row", display: "flex", gap: ".6rem", alignItems: "center" }}><input type="checkbox" name="published" value="1" defaultChecked={s?.published ?? true} style={{ width: "auto" }} /> Published</label>
    {state.error && <p className="err" role="alert">{state.error}</p>}
    <button className="btn" disabled={pending}>{pending ? "Saving…" : "Save service"}</button>
  </form>;
}
