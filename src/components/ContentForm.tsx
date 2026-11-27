"use client";
import { useActionState } from "react";
import { saveContent, type ActionState } from "@/app/admin/content/actions";
export function ContentForm({ fieldKey, label, long, value }: { fieldKey: string; label: string; long: boolean; value: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveContent, {});
  return <form className="f" action={action} style={{ marginBottom: "2rem" }}>
    <input type="hidden" name="key" value={fieldKey} />
    <label>{label}{long ? <textarea name="value" rows={6} defaultValue={value} /> : <input name="value" defaultValue={value} />}</label>
    {state.ok && <p className="ok">Saved.</p>}{state.error && <p className="err" role="alert">{state.error}</p>}
    <button className="btn ghost" disabled={pending} style={{ justifySelf: "start" }}>{pending ? "Saving…" : "Save"}</button>
  </form>;
}
