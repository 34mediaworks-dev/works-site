"use client";
import Link from "next/link";
import { useEffect } from "react";
export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return <section className="err">
    <p className="eyebrow">Admin</p>
    <h1>This page <em>could not load</em></h1>
    <p className="lead">Nothing you saved earlier has been lost. Please try again. If it keeps happening, go back to the enquiries and try the page again in a minute.</p>
    <p className="err-actions">
      <button className="btn" onClick={() => reset()}>Try again</button>
      <Link className="btn ghost" href="/admin/enquiries">Back to enquiries</Link>
    </p>
    {error.digest ? <p className="err-ref">Reference to share if you ask for help: <code>{error.digest}</code></p> : null}
  </section>;
}
