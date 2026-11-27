"use client";
import { useActionState } from "react";
import { passwordStep, mfaStep, type LoginState } from "./actions";
export function LoginForm() {
  const [a, pa, pp] = useActionState<LoginState, FormData>(passwordStep, {});
  const [b, pb, pm] = useActionState<LoginState, FormData>(mfaStep, {});
  const mfa = a.step === "mfa";
  return mfa ? (
    <form className="f" action={pb}><label>Authenticator code<input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" required autoFocus /></label>
      {b.error && <p className="err" role="alert">{b.error}</p>}<button className="btn" disabled={pm}>Verify</button></form>
  ) : (
    <form className="f" action={pa}><label>Email<input name="email" type="email" autoComplete="username" required /></label>
      <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
      {a.error && <p className="err" role="alert">{a.error}</p>}<button className="btn" disabled={pp}>Continue</button></form>
  );
}
