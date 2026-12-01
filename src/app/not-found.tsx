import Link from "next/link";
export const metadata = { title: "Page not found", robots: { index: false } };
export default function NotFound() {
  return <section className="err">
    <p className="eyebrow">Error 404</p>
    <h1>I could not find <em>that page</em></h1>
    <p className="lead">The link may be old or typed a little differently. Here are the places you are most likely looking for.</p>
    <p className="err-actions">
      <Link className="btn" href="/">Home</Link>
      <Link className="btn ghost" href="/work">My work</Link>
      <Link className="btn ghost" href="/services">Services</Link>
      <Link className="btn ghost" href="/contact">Contact me</Link>
    </p>
  </section>;
}
