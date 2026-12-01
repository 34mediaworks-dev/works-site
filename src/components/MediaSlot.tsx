"use client";
import { useEffect, useRef, useState } from "react";
import { itemSeconds, youTubeId, type SlotData } from "@/lib/slots";

/**
 * Shows an admin-managed picture or YouTube video, or rotates through several, each item stays for its own
 * number of seconds (set in Admin → Media). Videos start automatically (muted, because browsers block sound
 * until the visitor taps) and play for their set time before the next item appears.
 * `ratio` (e.g. "16/9") sizes the box itself; omit it when a parent already gives the box its size (hero figures).
 * Nothing moves for visitors who prefer reduced motion.
 */
export function MediaSlot({ data, ratio, priority }: { data: SlotData; ratio?: string; priority?: boolean }) {
  const { items, mode, interval } = data;
  const [i, setI] = useState(0);
  const [reduced, setReduced] = useState(false);
  const [seen, setSeen] = useState(!!priority);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);
  useEffect(() => { // only load/start a video once the visitor can actually see it
    if (seen || !box.current) return;
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); o.disconnect(); } }, { rootMargin: "200px" });
    o.observe(box.current); return () => o.disconnect();
  }, [seen]);
  const rotating = mode === "rotate" && items.length > 1;
  const cur = items[Math.min(i, items.length - 1)];
  useEffect(() => {
    if (!rotating || reduced || !seen) return;
    const t = setTimeout(() => setI((n) => (n + 1) % items.length), itemSeconds(cur, interval) * 1000);
    return () => clearTimeout(t);
  }, [i, rotating, reduced, seen, cur, items.length, interval]);

  const id = cur.type === "youtube" ? youTubeId(cur.src) : null;
  const play = seen && !reduced ? 1 : 0;
  const isFile = cur.type === "video";
  return (
    <div ref={box} className="slot" style={ratio ? { aspectRatio: ratio } : undefined} role={rotating ? "group" : undefined} aria-roledescription={rotating ? "carousel" : undefined}>
      {isFile
        ? (seen
          ? <video key={`${cur.src}-${i}`} src={cur.src} autoPlay={!reduced} muted loop playsInline controls preload="metadata" aria-label={cur.alt} />
          : <div className="slot-wait" aria-label={cur.alt} />)
        : id
        ? (seen
          ? <iframe key={`${id}-${i}`} src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=${play}&mute=1&playsinline=1&loop=1&playlist=${id}&rel=0`} title={cur.alt} allow="autoplay; accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
          // eslint-disable-next-line @next/next/no-img-element
          : <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt={cur.alt} loading="lazy" decoding="async" />)
        // eslint-disable-next-line @next/next/no-img-element
        : <img key={cur.src} src={cur.src} alt={cur.alt} loading={priority ? "eager" : "lazy"} decoding="async" className={rotating ? "slot-fade" : undefined} />}
      {rotating && <div className="slot-dots">{items.map((x, n) =>
        <button key={n} type="button" aria-label={`Show item ${n + 1} of ${items.length}`} aria-current={n === i} onClick={() => setI(n)} />)}</div>}
    </div>
  );
}
