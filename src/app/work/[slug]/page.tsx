import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, getSlot } from "@/lib/content";
import { MediaSlot } from "@/components/MediaSlot";
import { youTubeId } from "@/lib/slots";
import { imgDims } from "@/lib/dims";

export const revalidate = 60;
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params; const p = await getProject(slug); if (!p) return {};
  return { title: p.title, description: p.summary, alternates: { canonical: `/work/${p.slug}` }, openGraph: { title: p.title, description: p.summary, images: [p.cover] } };
}
export default async function Project({ params }: Props) {
  const { slug } = await params; const p = await getProject(slug); if (!p) notFound();
  const slot = await getSlot(`project.${p.slug}`);
  const ytId = p.videoUrl ? youTubeId(p.videoUrl) : null;
  const d = imgDims(p.cover) ?? { width: 1600, height: 1000 };
  const ld = { "@context": "https://schema.org", "@type": "CreativeWork", name: p.title, description: p.summary, creator: { "@type": "Person", name: "Yogeshwar R" }, image: p.cover };
  return (<article>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
    <p className="eyebrow"><Link href="/work">← Work</Link>{p.client && p.client !== p.title ? ` · ${p.client}` : ""}</p><h1>{p.title}</h1>
    {slot
      ? <div style={{ borderRadius: "1.25rem", overflow: "hidden" }}><MediaSlot data={slot} ratio="16/9" priority /></div>
      : <Image src={p.cover} alt={p.alt} width={d.width} height={d.height} priority style={{ borderRadius: "1.25rem", width: "100%", height: "auto" }} sizes="100vw" />}
    {!slot && ytId && <div style={{ marginTop: "1rem", borderRadius: "1.25rem", overflow: "hidden" }}><MediaSlot data={{ mode: "static", interval: 5, items: [{ type: "youtube", src: p.videoUrl, alt: `${p.title}, film` }] }} ratio="16/9" /></div>}
    {!slot && p.videoUrl && !ytId && <p style={{ marginTop: "1rem" }}><a className="btn ghost" href={p.videoUrl} target="_blank" rel="noopener noreferrer">Watch the film →</a></p>}
    <section className="prose"><h2>About the project</h2>{p.body.map((t, i) => <p key={i}>{t}</p>)}
      {p.role && <><h3>Creative contribution</h3><p>{p.role}</p></>}
      {p.tags.length > 0 && <p>{p.tags.map((t) => <span className="tag" key={t}>{t}</span>)}</p>}
      <Link className="btn" href="/contact">Start a project</Link></section></article>);
}
