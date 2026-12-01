import type { Metadata } from "next";
import { EnquiryForm } from "@/components/EnquiryForm";
import { waLink } from "@/lib/whatsapp";
import { BookCallButton } from "@/components/BookCallButton";
import { getContent, getServices, getSite, SEO_DEFAULTS, withSeo } from "@/lib/content";

export const revalidate = 60;
export async function generateMetadata(): Promise<Metadata> { return withSeo("/contact", SEO_DEFAULTS["/contact"]); }
export default async function Contact() {
  const [site, lead, services] = await Promise.all([getSite(), getContent("contact.lead"), getServices()]);
  const tel = site.phone.replace(/\s/g, ""), wa = waLink(site.phone, site.whatsappMessage);
  return (<>
    <p className="eyebrow">Contact</p>
    <h1>Let’s Work <em>Together</em></h1>
    <p className="lead">{lead}</p>
    <section className="c-grid">
      <EnquiryForm services={services} />
      <aside className="c-side" aria-label="Other ways to reach me">
        <div className="c-card">
          <h2>Prefer to talk?</h2>
          <p className="c-note">Book a 30-minute call at a time that suits you, or message me directly.</p>
          <div className="c-actions"><BookCallButton url={site.bookingUrl} /><a className="btn ghost" href={wa} target="_blank" rel="noopener noreferrer">WhatsApp</a></div>
        </div>
        <address className="c-card">
          <h2>Direct contact</h2>
          <dl>
            <dt>Email</dt><dd><a href={`mailto:${site.email}`}>{site.email}</a></dd>
            <dt>Phone</dt><dd><a href={`tel:${tel}`}>{site.phone}</a></dd>
            <dt>Instagram</dt><dd><a href={site.instagram} target="_blank" rel="noopener noreferrer">{site.handle}</a></dd>
            <dt>Based in</dt><dd>India · working across the country</dd>
          </dl>
        </address>
        <div className="c-card">
          <h2>Follow &amp; find me</h2>
          <ul className="c-social">
            <li><a href={site.instagram} target="_blank" rel="noopener noreferrer">Instagram</a></li>
            {site.socials.map((x) => <li key={x.name}><a href={x.url} target="_blank" rel="noopener noreferrer">{x.name}</a></li>)}
          </ul>
        </div>
        <div className="c-card c-reply"><strong>Reply time</strong><p>I answer every message personally, usually within one working day.</p></div>
      </aside>
    </section></>);
}
