"use client";
import { useActionState, useEffect, useRef, useState, startTransition, type FormEvent } from "react";
export type FormResult = { ok?: boolean; error?: string; message?: string };
/**
 * Wraps a server action for a form. Unlike a plain `<form action>`, this does NOT wipe what the person typed
 * when the server rejects it, and it hides the old success/error text as soon as they edit again.
 * `resetOnSuccess` clears the form after a successful "add" so the same entry can't be submitted twice.
 */
export function useActionForm<S extends FormResult>(action: (prev: S, fd: FormData) => Promise<S>, initial: S, opts: { resetOnSuccess?: boolean } = {}) {
  const [raw, run, pending] = useActionState(action as unknown as (prev: FormResult, fd: FormData) => Promise<FormResult>, initial as FormResult);
  const state = raw as S;
  const [stale, setStale] = useState(false);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state.ok && opts.resetOnSuccess) ref.current?.reset(); }, [state, opts.resetOnSuccess]);
  return {
    state, pending, ref,
    ok: !stale && state.ok ? (state.message ?? "Saved.") : null,
    error: !stale ? state.error ?? null : null,
    onSubmit: (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); setStale(false); const fd = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter); startTransition(() => run(fd)); },
    onChange: () => { if (!stale) setStale(true); },
  };
}
