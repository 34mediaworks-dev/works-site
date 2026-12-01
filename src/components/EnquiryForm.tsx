"use client";
import { useEffect, useState } from "react";
import { useActionForm } from "@/components/useActionForm";
import { track } from "@vercel/analytics";
import { submitEnquiry, type FormState } from "@/app/contact/actions";
import { pushDataLayerEvent } from "@/components/GoogleTagManager";
export function EnquiryForm({ services }: { services: { slug: string; title: string }[] }) {
  const f = useActionForm<FormState>(submitEnquiry, {});
  const state = f.state;
  const [ts] = useState(() => Date.now());
  const [kind, setKind] = useState("enquiry");
  // Fires once, right when a submission succeeds, the key funnel event (visit -> enquiry sent).
  // Vercel Analytics gets it directly; GTM gets it via the dataLayer, so you can wire up a
  // Trigger on the "generate_lead" event name to any Tag (e.g. a GA4 event) in your container.
  useEffect(() => {
    if (state.ok) { track("contact_form_submit"); pushDataLayerEvent("generate_lead"); }
  }, [state.ok]);
  if (state.ok) return (
    <div className="c-card c-done" role="status">
      <div className="c-check" aria-hidden="true">✓</div>
      <h2>Thank you, it’s with me now.</h2>
      <p>Your reference is <strong>{state.reference}</strong>. A confirmation email is on its way (check spam if you don’t see it). I usually reply within one working day.</p>
    </div>
  );
  return (
    <form className="c-card c-form" onSubmit={f.onSubmit} onChange={f.onChange} noValidate={false}>
      <input type="hidden" name="ts" value={ts} />
      <div className="hp" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <fieldset className="c-kind"><legend>How would you like me to respond?</legend>
        <label className="c-pill"><input type="radio" name="kind" value="enquiry" checked={kind === "enquiry"} onChange={() => setKind("enquiry")} /><span>Project enquiry<small>I’ll reply by email</small></span></label>
        <label className="c-pill"><input type="radio" name="kind" value="callback" checked={kind === "callback"} onChange={() => setKind("callback")} /><span>Request a callback<small>I’ll phone you</small></span></label>
      </fieldset>
      <div className="c-row">
        <label>Your name<input name="name" required minLength={2} maxLength={120} autoComplete="name" placeholder="Full name" /></label>
        <label>Email<input name="email" type="email" required maxLength={255} autoComplete="email" placeholder="you@example.com" /></label>
      </div>
      <div className="c-row">
        <label>Phone <span className="c-opt">(optional, but needed for a callback)</span><input name="phone" type="tel" required={kind === "callback"} minLength={kind === "callback" ? 7 : undefined} maxLength={40} pattern="[0-9+()\-\s]*" title="Digits, spaces, + ( ) and - only" autoComplete="tel" placeholder="+91 …" /></label>
        <label>What do you need?<select name="service" defaultValue=""><option value="">Not sure yet</option>{services.map((s) => <option key={s.slug}>{s.title}</option>)}</select></label>
      </div>
      <label>Tell me about your project<textarea name="message" rows={6} required minLength={10} maxLength={5000} placeholder="What’s the idea, who is it for, and roughly when do you need it?" /></label>
      {f.error && <p className="err" role="alert">{f.error}</p>}
      <div className="c-submit"><button className="btn" disabled={f.pending}>{f.pending ? "Sending…" : "Send message"}</button><small>By sending this message you agree to my <a href="/privacy-policy">Privacy Policy</a>.</small></div>
    </form>
  );
}
