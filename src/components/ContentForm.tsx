"use client";
import { saveContent, type ActionState } from "@/app/admin/content/actions";
import { useActionForm } from "./useActionForm";
import { Info } from "./Info";
export function ContentForm({ fieldKey, label, help, long, value }: { fieldKey: string; label: string; help: string; long: boolean; value: string }) {
  const f = useActionForm<ActionState>(saveContent, {});
  return <form id={`c-${fieldKey}`} className="f" onSubmit={f.onSubmit} onChange={f.onChange} style={{ marginBottom: "1.75rem" }}>
    <input type="hidden" name="key" value={fieldKey} />
    <label><span>{label} <Info text={help} /></span>{long ? <textarea name="value" rows={fieldKey.startsWith("legal.") ? 24 : 6} required minLength={5} maxLength={fieldKey.startsWith("legal.") ? 30000 : 8000} defaultValue={value} /> : <input name="value" required minLength={5} maxLength={300} defaultValue={value} />}</label>
    <p aria-live="polite">{f.ok && <span className="ok">✓ {f.ok}</span>}{f.error && <span className="err" role="alert">{f.error}</span>}</p>
    <button className="btn ghost" disabled={f.pending} style={{ justifySelf: "start" }}>{f.pending ? "Saving…" : "Save"}</button>
  </form>;
}
