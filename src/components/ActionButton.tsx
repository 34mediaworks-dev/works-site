"use client";
import { useActionState, startTransition } from "react";
import type { FormResult } from "./useActionForm";
/** A one-click admin action (delete, hide/publish, retry) that asks "are you sure?" first and always reports the result. */
export function ActionButton({ action, fields, label, confirm, okText, className = "btn ghost" }: {
  action: (prev: FormResult, fd: FormData) => Promise<FormResult>; fields: Record<string, string>; label: string; confirm?: string; okText?: string; className?: string;
}) {
  const [state, run, pending] = useActionState(action, {} as FormResult);
  return <span style={{ display: "inline-flex", gap: ".5rem", alignItems: "center" }}>
    <button type="button" className={className} style={{ padding: ".15rem .8rem" }} disabled={pending}
      onClick={() => { if (confirm && !window.confirm(confirm)) return; const fd = new FormData(); for (const [k, v] of Object.entries(fields)) fd.set(k, v); startTransition(() => run(fd)); }}>
      {pending ? "Working…" : label}</button>
    <span aria-live="polite" style={{ fontSize: ".9rem" }}>{state.error ? <span className="err">{state.error}</span> : state.ok ? <span className="ok">{state.message ?? okText ?? "Done."}</span> : null}</span>
  </span>;
}
