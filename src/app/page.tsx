import Image from "next/image";
import Link from "next/link";
import { ProjectCard } from "@/components/ProjectCard";
import type { Metadata } from "next";
import { SEO_DEFAULTS, getContent, getNumbers, getProjects, getSite, getSlot, withSeo } from "@/lib/content";
import { emText } from "@/lib/rich";
import { MediaSlot } from "@/components/MediaSlot";
import { image } from "@/content/site";

export const revalidate = 60;
export async function generateMetadata(): Promise<Metadata> { const d = SEO_DEFAULTS["/"]; return withSeo("/", { title: { absolute: d.title }, description: d.description }); }

export default async function Home() {
  const [tagline, heading, lead, numbers, projects, site, sl, sc, sr] = await Promise.all([getContent("home.tagline"), getContent("home.heading"), getContent("home.lead"), getNumbers(), getProjects(), getSite(), getSlot("home.hero.left"), getSlot("home.hero.center"), getSlot("home.hero.right")]);
  const ld = { "@context": "https://schema.org", "@type": "Person", name: site.person, jobTitle: "Filmmaker, Visual Storyteller, Creative Director", email: site.email, telephone: site.phone, brand: { "@type": "Brand", name: ".WORKS" }, url: process.env.SITE_URL, sameAs: [site.instagram, ...site.socials.map((x) => x.url)] };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <div className="hero">
        <p className="eyebrow">{tagline}</p>
        <div className="stack">
          <figure className="l">{sl ? <MediaSlot data={sl} priority /> : <Image {...image("hero-kumta-craftsman")} alt="A craftsman sitting cross-legged in his workshop in Kumta" priority sizes="30vw" />}</figure>
          <figure className="c">{sc ? <MediaSlot data={sc} priority /> : <Image {...image("hero-tower-birds")} alt="Black and white view up a historic tower with birds in flight" priority sizes="36vw" />}</figure>
          <figure className="r">{sr ? <MediaSlot data={sr} priority /> : <Image {...image("hero-folk-musician")} alt="A folk musician in a red turban playing a bowed instrument" priority sizes="30vw" />}</figure>
          <h1>{emText(heading)}</h1>
        </div>
        <p className="lead">{lead} <Link href="/contact" className="btn" style={{ marginLeft: "1rem" }}>Let’s work together</Link></p>
      </div>
      <section aria-labelledby="work-h"><h2 id="work-h">Selected <em>work</em></h2>
        <div className="grid">{projects.map((p) => <ProjectCard key={p.slug} p={p} />)}</div>
        <p><Link href="/work">All work →</Link></p></section>
      <section aria-labelledby="nums-h"><h2 id="nums-h" className="eyebrow">The work, in numbers.</h2>
        <div className="nums">{numbers.map(([n, l]) => <div key={n + l}><strong>{n}</strong><span>{l}</span></div>)}</div></section>
    </>
  );
}
