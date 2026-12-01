"use client";
import Link from "next/link";
import { useEffect } from "react";
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return <section className="err">
    <p className="eyebrow">Something went wrong</p>
    <h1>Sorry, this page <em>could not load</em></h1>
    <p className="lead">This is a problem on my side, not yours. Please try again in a moment. If it keeps happening, tell me and I will fix it quickly.</p>
    <p className="err-actions">
      <button className="btn" onClick={() => reset()}>Try again</button>
      <Link className="btn ghost" href="/">Go to the home page</Link>
      <Link className="btn ghost" href="/contact">Contact me</Link>
    </p>
    {error.digest ? <p className="err-ref">If you write to me, please mention this reference so I can find the problem: <code>{error.digest}</code></p> : null}
  </section>;
}
