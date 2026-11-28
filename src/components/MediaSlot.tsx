"use client";
import { useEffect, useState } from "react";
import { youTubeId, type SlotData } from "@/lib/slots";

/**
 * Shows an admin-managed picture or YouTube video, or auto-rotates through several.
 * `ratio` (e.g. "16/9") sizes the box itself; omit it when a parent already gives the box its size (hero figures).
 * Rotation pauses on videos (the visitor controls those) and is off for visitors who prefer reduced motion.
 */
export function MediaSlot({ data, ratio, priority }: { data: SlotData; ratio?: string; priority?: boolean }) {
  const { items, mode, interval } = data;
  const [i, setI] = useState(0);
  const [reduced, setReduced] = useState(false);
  useEffect(() => { setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);
  const rotating = mode === "rotate" && items.length > 1;
  const cur = items[Math.min(i, items.length - 1)];
  useEffect(() => {
    if (!rotating || reduced || cur.type === "youtube") return;
    const t = setTimeout(() => setI((n) => (n + 1) % items.length), interval * 1000);
    return () => clearTimeout(t);
  }, [i, rotating, reduced, cur, items.length, interval]);

  const id = cur.type === "youtube" ? youTubeId(cur.src) : null;
  return (
    <div className="slot" style={ratio ? { aspectRatio: ratio } : undefined} role={rotating ? "group" : undefined} aria-roledescription={rotating ? "carousel" : undefined}>
      {id
        ? <iframe key={id} src={`https://www.youtube-nocookie.com/embed/${id}?rel=0`} title={cur.alt} loading={priority ? "eager" : "lazy"} allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
        // eslint-disable-next-line @next/next/no-img-element
        : <img key={cur.src} src={cur.src} alt={cur.alt} loading={priority ? "eager" : "lazy"} decoding="async" className={rotating ? "slot-fade" : undefined} />}
      {rotating && <div className="slot-dots">{items.map((x, n) =>
        <button key={n} type="button" aria-label={`Show item ${n + 1} of ${items.length}`} aria-current={n === i} onClick={() => setI(n)} />)}</div>}
    </div>
  );
}
