import type { Metadata } from "next";
import Link from "next/link";
import { getContent, getServices, withSeo } from "@/lib/content";

export const revalidate = 60;
export async function generateMetadata(): Promise<Metadata> { return withSeo("/services", { title: "Services — Film, Photography & Digital", description: "Documentary filmmaking, brand content, photography, editing and digital creative services from .WORKS." }); }
export default async function Services() {
  const [services, lead] = await Promise.all([getServices(), getContent("services.lead")]);
  return (<><h1>Film. Photography. <em>Digital.</em></h1><p className="lead">{lead}</p>
    <section><div className="grid">{services.map((s) => <div key={s.slug}><h2 style={{ fontSize: "1.75rem" }}>{s.title}</h2><p className="lead" style={{ fontSize: "1rem" }}>{s.text}</p></div>)}</div>
      <p><Link className="btn" href="/contact">Discuss your project</Link></p></section></>);
}
