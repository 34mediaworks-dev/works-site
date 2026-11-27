"use client";
import { useActionState } from "react";
import { saveSettings, type ActionState } from "@/app/admin/settings/actions";
import { SETTING_FIELDS } from "@/lib/settings-fields";
export function SettingsForm({ values }: { values: Partial<Record<string, string>> }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveSettings, {});
  return <form className="f" action={action}>
    {SETTING_FIELDS.map((f) => <label key={f.key}>{f.label}<input name={f.key} defaultValue={values[f.key] ?? ""} /></label>)}
    {state.ok && <p className="ok">Saved.</p>}{state.error && <p className="err" role="alert">{state.error}</p>}
    <button className="btn" disabled={pending}>{pending ? "Saving…" : "Save settings"}</button>
  </form>;
}
