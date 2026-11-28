import type { Metadata } from "next";
import Link from "next/link";
import { getContent, getServices, getSite, SEO_DEFAULTS, withSeo } from "@/lib/content";
import { BookCallButton } from "@/components/BookCallButton";

export const revalidate = 60;
export async function generateMetadata(): Promise<Metadata> { return withSeo("/services", SEO_DEFAULTS["/services"]); }
export default async function Services() {
  const [services, lead, site] = await Promise.all([getServices(), getContent("services.lead"), getSite()]);
  return (<><h1>Film. Photography. <em>Digital.</em></h1><p className="lead">{lead}</p>
    <section><div className="grid">{services.map((s) => <div key={s.slug}><h2 style={{ fontSize: "1.75rem" }}>{s.title}</h2><p className="lead" style={{ fontSize: "1rem" }}>{s.text}</p></div>)}</div>
      <p><Link className="btn" href="/contact">Discuss your project</Link>{" "}<BookCallButton url={site.bookingUrl} /></p></section></>);
}
