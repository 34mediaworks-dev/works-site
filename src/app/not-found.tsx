import Link from "next/link";
export const metadata = { title: "Page not found", robots: { index: false } };
export default function NotFound() { return <section><h1>404 — <em>lost frame</em></h1><p className="lead">That page doesn’t exist. <Link href="/">Return home</Link> or see the <Link href="/work">work</Link>.</p></section>; }
