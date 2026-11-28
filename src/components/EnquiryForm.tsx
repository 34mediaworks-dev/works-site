"use client";
import { useActionState, useEffect, useState } from "react";
import { track } from "@vercel/analytics";
import { submitEnquiry, type FormState } from "@/app/contact/actions";
import { services } from "@/content/site";
import { pushDataLayerEvent } from "@/components/GoogleTagManager";
export function EnquiryForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(submitEnquiry, {});
  const [ts] = useState(() => Date.now());
  // Fires once, right when a submission succeeds — the key funnel event (visit -> enquiry sent).
  // Vercel Analytics gets it directly; GTM gets it via the dataLayer, so you can wire up a
  // Trigger on the "generate_lead" event name to any Tag (e.g. a GA4 event) in your container.
  useEffect(() => {
    if (state.ok) { track("contact_form_submit"); pushDataLayerEvent("generate_lead"); }
  }, [state.ok]);
  if (state.ok) return <p className="ok" role="status">Thank you — your enquiry has been received. Reference: <strong>{state.reference}</strong>. A confirmation email is on its way.</p>;
  return (
    <form className="f" action={action} noValidate>
      <input type="hidden" name="ts" value={ts} />
      <div className="hp" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <label>Name<input name="name" required minLength={2} maxLength={120} autoComplete="name" /></label>
      <label>Email<input name="email" type="email" required autoComplete="email" /></label>
      <label>Phone (optional)<input name="phone" type="tel" autoComplete="tel" /></label>
      <label>What do you need?<select name="service" defaultValue=""><option value="">Not sure yet</option>{services.map((s) => <option key={s.slug}>{s.title}</option>)}</select></label>
      <label>Tell me about your project<textarea name="message" rows={6} required minLength={10} maxLength={5000} /></label>
      <label><span>Request type</span><select name="kind" defaultValue="enquiry"><option value="enquiry">Project enquiry</option><option value="callback">Request a callback</option></select></label>
      {state.error && <p className="err" role="alert">{state.error}</p>}
      <button className="btn" disabled={pending}>{pending ? "Sending…" : "Send enquiry"}</button>
    </form>
  );
}
