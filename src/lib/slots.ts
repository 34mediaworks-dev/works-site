// Plain data + pure helpers only (no "server-only"), so the client MediaSlot and admin form can share them.
export type SlotItem = { type: "image" | "youtube" | "video"; src: string; alt: string; seconds?: number };
/** `interval` is the legacy "same seconds for every picture" value, still used for items saved before per-item times existed. */
export type SlotData = { mode: "static" | "rotate"; interval: number; items: SlotItem[] };

/** How long (seconds) an item stays on screen when a place is rotating. Videos get longer so they can actually play. */
export const SECONDS = { image: { min: 2, max: 120, def: 5 }, youtube: { min: 30, max: 120, def: 60 }, video: { min: 30, max: 120, def: 60 } } as const;
export const itemSeconds = (it: SlotItem, legacy = 5) => {
  const r = SECONDS[it.type];
  const v = it.seconds ?? (it.type === "image" ? legacy : r.def);
  return Math.min(r.max, Math.max(r.min, Math.round(v)));
};

/** What each fixed place shows until you customise it (mirrors the pictures built into the pages). */
export const SLOT_DEFAULTS: Record<string, SlotItem[]> = {
  "home.hero.left": [{ type: "image", src: "/images/hero-kumta-craftsman.webp", alt: "A craftsman sitting cross-legged in his workshop in Kumta" }],
  "home.hero.center": [{ type: "image", src: "/images/hero-tower-birds.webp", alt: "Black and white view up a historic tower with birds in flight" }],
  "home.hero.right": [{ type: "image", src: "/images/hero-folk-musician.webp", alt: "A folk musician in a red turban playing a bowed instrument" }],
  "about.portrait": [{ type: "image", src: "/images/portrait-yogeshwar.webp", alt: "Yogeshwar R smiling at his desk in front of an orange ring light" }],
};

/** Fixed places on the site whose media can be managed from Admin → Media slots. Project pages are added dynamically as `project.<slug>`. */
export const SLOTS = [
  { name: "home.hero.left", label: "Home page: hero, left picture" },
  { name: "home.hero.center", label: "Home page: hero, centre picture" },
  { name: "home.hero.right", label: "Home page: hero, right picture" },
  { name: "about.portrait", label: "About page: portrait" },
] as const;

const YT_ID = /^[A-Za-z0-9_-]{11}$/;
/** Returns the 11-character YouTube video id for watch / youtu.be / embed / shorts / live links, else null. */
export function youTubeId(raw: string): string | null {
  try {
    const u = new URL(raw.trim());
    const host = u.hostname.replace(/^(www|m)\./, "");
    let id: string | null = null;
    if (host === "youtu.be") id = u.pathname.slice(1).split("/")[0];
    else if (host === "youtube.com" || host === "youtube-nocookie.com") {
      if (u.pathname === "/watch") id = u.searchParams.get("v");
      else { const m = /^\/(embed|shorts|live|v)\/([^/?]+)/.exec(u.pathname); id = m ? m[2] : null; }
    }
    return id && YT_ID.test(id) ? id : null;
  } catch { return null; }
}
/** A video file you uploaded (MP4, WebM or MOV) rather than a YouTube link. */
export const isVideoFile = (src: string) => /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(src);
export const itemType = (src: string): SlotItem["type"] => (youTubeId(src) ? "youtube" : isVideoFile(src) ? "video" : "image");
const safeSrc = (s: string) => /^(\/[^/\\]|https:\/\/)/.test(s);

/** Checks the list the admin editor sends. YouTube links become videos; anything else must be an image path or https URL. */
export function validateItems(raw: unknown): { items: SlotItem[]; error?: string } {
  if (!Array.isArray(raw)) return { items: [], error: "Invalid list of pictures." };
  if (raw.length > 12) return { items: [], error: "At most 12 items per place." };
  const items: SlotItem[] = [];
  for (const [i, r] of raw.entries()) {
    const o = (r ?? {}) as Record<string, unknown>;
    const src = typeof o.src === "string" ? o.src.trim() : "";
    const n = `Item ${i + 1}`;
    const type = itemType(src);
    if (!src) return { items, error: `${n}: add a picture, a video or a YouTube link.` };
    if (type !== "youtube" && !safeSrc(src)) return { items, error: `${n}: “${src.slice(0, 50)}” is not a YouTube link, an https:// link, or an uploaded path starting with /.` };
    let alt = typeof o.alt === "string" ? o.alt.trim() : "";
    if (alt.length > 300) return { items, error: `${n}: the description is too long (max 300 characters).` };
    if (!alt) alt = type === "image" ? "" : "Video";
    if (type === "image" && alt.length < 2) return { items, error: `${n}: describe the picture (at least 2 characters). This helps blind visitors and Google.` };
    const r2 = SECONDS[type];
    const sec = o.seconds === undefined || o.seconds === null || o.seconds === "" ? r2.def : Number(o.seconds);
    if (!Number.isFinite(sec) || sec < r2.min || sec > r2.max) return { items, error: `${n}: time on screen must be between ${r2.min} and ${r2.max} seconds for ${type === "image" ? "a picture" : "a video"}.` };
    items.push({ type, src, alt, seconds: Math.round(sec) });
  }
  return { items };
}
export const itemsSummary = (items: SlotItem[]) => items.map((x) => `${x.type === "image" ? "Picture" : "Video"}: ${x.src}: “${x.alt}”: ${itemSeconds(x)}s`).join("\n");

export function parseSlot(json: string | undefined | null): SlotData | null {
  if (!json) return null;
  try {
    const d = JSON.parse(json) as Partial<SlotData>;
    const items = (Array.isArray(d.items) ? d.items : []).filter((x): x is SlotItem =>
      !!x && (x.type === "image" || x.type === "youtube" || x.type === "video") && typeof x.src === "string" && typeof x.alt === "string" && (x.type === "youtube" ? !!youTubeId(x.src) : safeSrc(x.src))).map((x) => ({ ...x, seconds: typeof x.seconds === "number" ? x.seconds : undefined }));
    if (!items.length) return null;
    return { mode: d.mode === "rotate" ? "rotate" : "static", interval: Math.min(120, Math.max(2, Number(d.interval) || 5)), items };
  } catch { return null; }
}
