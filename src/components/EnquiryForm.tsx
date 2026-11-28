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
  // Fires once, right when a submission succeeds — the key funnel event (visit -> enquiry sent).
  // Vercel Analytics gets it directly; GTM gets it via the dataLayer, so you can wire up a
  // Trigger on the "generate_lead" event name to any Tag (e.g. a GA4 event) in your container.
  useEffect(() => {
    if (state.ok) { track("contact_form_submit"); pushDataLayerEvent("generate_lead"); }
  }, [state.ok]);
  if (state.ok) return <p className="ok" role="status">Thank you — your enquiry has been received. Reference: <strong>{state.reference}</strong>. A confirmation email is on its way.</p>;
  return (
    <form className="f" onSubmit={f.onSubmit} onChange={f.onChange}>
      <input type="hidden" name="ts" value={ts} />
      <div className="hp" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <label>Name<input name="name" required minLength={2} maxLength={120} autoComplete="name" /></label>
      <label>Email<input name="email" type="email" required maxLength={255} autoComplete="email" /></label>
      <label>Phone (optional)<input name="phone" type="tel" maxLength={40} pattern="[0-9+()\-\s]*" title="Digits, spaces, + ( ) and - only" autoComplete="tel" /></label>
      <label>What do you need?<select name="service" defaultValue=""><option value="">Not sure yet</option>{services.map((s) => <option key={s.slug}>{s.title}</option>)}</select></label>
      <label>Tell me about your project<textarea name="message" rows={6} required minLength={10} maxLength={5000} /></label>
      <label><span>Request type</span><select name="kind" defaultValue="enquiry"><option value="enquiry">Project enquiry</option><option value="callback">Request a callback</option></select></label>
      {f.error && <p className="err" role="alert">{f.error}</p>}
      <button className="btn" disabled={f.pending}>{f.pending ? "Sending…" : "Send enquiry"}</button>
    </form>
  );
}
