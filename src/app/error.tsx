"use client";
import Link from "next/link";
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <section><h1>Sorry, something <em>went wrong</em></h1>
    <p className="lead">This page could not load just now. Please try again in a moment. If it keeps happening, you can <Link href="/contact">contact me</Link> and I will sort it out.</p>
    <p><button className="btn" onClick={() => reset()}>Try again</button>{" "}<Link className="btn ghost" href="/">Go to the home page</Link></p></section>;
}
