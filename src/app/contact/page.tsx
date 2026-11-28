import type { Metadata } from "next";
import { EnquiryForm } from "@/components/EnquiryForm";
import { BookCallButton } from "@/components/BookCallButton";
import { getContent, getServices, getSite, withSeo } from "@/lib/content";

export const revalidate = 60;
export async function generateMetadata(): Promise<Metadata> { return withSeo("/contact", { title: "Contact — Let’s Work Together", description: "Have a story to tell, a brand to build or an idea to bring to life? Contact Yogeshwar R at .WORKS." }); }
export default async function Contact() {
  const [site, lead, services] = await Promise.all([getSite(), getContent("contact.lead"), getServices()]);
  return (<><h1>Let’s Work <em>Together</em></h1>
    <p className="lead">{lead}</p>
    <section className="split"><EnquiryForm services={services} />
      <address style={{ fontStyle: "normal" }}><h2 style={{ fontSize: "1.5rem" }}>My Contact</h2>
        <p>{site.person}<br /><a href={`tel:${site.phone.replace(/\s/g, "")}`}>{site.phone}</a><br /><a href={`mailto:${site.email}`}>{site.email}</a><br /><a href={site.instagram} target="_blank" rel="noopener noreferrer">{site.handle}</a><br /><a href={`https://wa.me/${site.phone.replace(/[^\d]/g, "")}`} target="_blank" rel="noopener noreferrer">Message on WhatsApp</a></p>
        <p><BookCallButton url={site.bookingUrl} /></p></address></section></>);
}
