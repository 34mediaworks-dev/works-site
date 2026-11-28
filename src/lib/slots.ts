// Plain data + pure helpers only (no "server-only"), so the client MediaSlot and admin form can share them.
export type SlotItem = { type: "image" | "youtube"; src: string; alt: string };
export type SlotData = { mode: "static" | "rotate"; interval: number; items: SlotItem[] };

/** Fixed places on the site whose media can be managed from Admin → Media slots. Project pages are added dynamically as `project.<slug>`. */
export const SLOTS = [
  { name: "home.hero.left", label: "Home page — hero, left picture" },
  { name: "home.hero.center", label: "Home page — hero, centre picture" },
  { name: "home.hero.right", label: "Home page — hero, right picture" },
  { name: "about.portrait", label: "About page — portrait" },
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
const safeSrc = (s: string) => /^(\/[^/\\]|https:\/\/)/.test(s);

/** One admin line = "URL | alt text". YouTube links become videos; anything else must be an image path or https URL. */
export function parseItems(text: string): { items: SlotItem[]; error?: string } {
  const items: SlotItem[] = [];
  for (const [i, line] of text.split("\n").map((l) => l.trim()).entries()) {
    if (!line) continue;
    const [urlRaw, ...rest] = line.split("|");
    const url = urlRaw.trim(), alt = rest.join("|").trim();
    if (youTubeId(url)) { items.push({ type: "youtube", src: url, alt: alt || "Video" }); continue; }
    if (!safeSrc(url)) return { items, error: `Line ${i + 1}: "${url.slice(0, 60)}" is not a YouTube link, an https:// image URL, or an uploaded path starting with /.` };
    items.push({ type: "image", src: url, alt: alt || "Image" });
  }
  if (items.length > 12) return { items, error: "At most 12 items per place." };
  return { items };
}
export const itemsToText = (items: SlotItem[]) => items.map((x) => `${x.src} | ${x.alt}`).join("\n");

export function parseSlot(json: string | undefined | null): SlotData | null {
  if (!json) return null;
  try {
    const d = JSON.parse(json) as Partial<SlotData>;
    const items = (Array.isArray(d.items) ? d.items : []).filter((x): x is SlotItem =>
      !!x && (x.type === "image" || x.type === "youtube") && typeof x.src === "string" && typeof x.alt === "string" && (x.type === "youtube" ? !!youTubeId(x.src) : safeSrc(x.src)));
    if (!items.length) return null;
    return { mode: d.mode === "rotate" ? "rotate" : "static", interval: Math.min(30, Math.max(2, Number(d.interval) || 5)), items };
  } catch { return null; }
}
