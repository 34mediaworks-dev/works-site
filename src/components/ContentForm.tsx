"use client";
import { saveContent, type ActionState } from "@/app/admin/content/actions";
import { useActionForm } from "./useActionForm";
export function ContentForm({ fieldKey, label, long, value }: { fieldKey: string; label: string; long: boolean; value: string }) {
  const f = useActionForm<ActionState>(saveContent, {});
  return <form className="f" onSubmit={f.onSubmit} onChange={f.onChange} style={{ marginBottom: "2rem" }}>
    <input type="hidden" name="key" value={fieldKey} />
    <label>{label}{long ? <textarea name="value" rows={6} required minLength={5} maxLength={8000} defaultValue={value} /> : <input name="value" required minLength={5} maxLength={300} defaultValue={value} />}</label>
    <p aria-live="polite">{f.ok && <span className="ok">✓ {f.ok}</span>}{f.error && <span className="err" role="alert">{f.error}</span>}</p>
    <button className="btn ghost" disabled={f.pending} style={{ justifySelf: "start" }}>{f.pending ? "Saving…" : "Save"}</button>
  </form>;
}
