"use client";
import { saveSettings, type ActionState } from "@/app/admin/settings/actions";
import { SETTING_FIELDS } from "@/lib/settings-fields";
import { useActionForm } from "./useActionForm";
import { Info } from "./Info";
export function SettingsForm({ values, defaults }: { values: Partial<Record<string, string>>; defaults: Record<string, string> }) {
  const f = useActionForm<ActionState>(saveSettings, {});
  return <form className="f" onSubmit={f.onSubmit} onChange={f.onChange}>
    {SETTING_FIELDS.map((x) => <label key={x.key} id={`s-${x.key}`}><span>{x.label} <Info text={x.help} /></span><input name={x.key} maxLength={300} placeholder={defaults[x.key] || "(not set)"} defaultValue={values[x.key] ?? ""} type={x.key.endsWith("email") ? "email" : x.key === "phone" ? "tel" : x.key === "instagram" || x.key === "booking_url" || x.key.startsWith("social_") || x.key === "google_business" ? "url" : "text"} /></label>)}
    <p aria-live="polite">{f.ok && <span className="ok">✓ {f.ok}</span>}{f.error && <span className="err" role="alert">{f.error}</span>}</p>
    <button className="btn" disabled={f.pending}>{f.pending ? "Saving…" : "Save settings"}</button>
  </form>;
}
