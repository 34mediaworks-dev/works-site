// Pure validation helpers (no imports) shared by every server action and unit-tested in tests/validate.test.ts.
export const isEmail = (s: string) => s.length <= 255 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
export const isPhone = (s: string) => /^\+?[0-9()\-\s]{7,20}$/.test(s) && s.replace(/\D/g, "").length >= 7 && s.replace(/\D/g, "").length <= 15;
export const isSlug = (s: string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s);
export function isHttpsUrl(s: string) {
  try { const u = new URL(s); return u.protocol === "https:" && u.hostname.includes(".") && !u.username && !u.password; } catch { return false; }
}
const hostOf = (s: string) => { try { return new URL(s).hostname.replace(/^(www|m)\./, ""); } catch { return ""; } };
/** An uploaded/bundled path ("/uploads/x.webp") or an https:// link. */
export const isImageRef = (s: string) => (/^\/(?!\/)[^\s\\]+$/.test(s) && !s.includes("..")) || isHttpsUrl(s);
export const isVideoLink = (s: string) => isHttpsUrl(s) && ["youtube.com", "youtu.be", "youtube-nocookie.com", "vimeo.com", "player.vimeo.com", "instagram.com"].includes(hostOf(s));
/** https link whose host is (a subdomain of) one of the given domains, e.g. ["youtube.com","youtu.be"]. */
export const isUrlOn = (s: string, hosts: readonly string[]) => isHttpsUrl(s) && hosts.some((h) => hostOf(s) === h || hostOf(s).endsWith("." + h));
export const isInstagramUrl = (s: string) => isHttpsUrl(s) && hostOf(s) === "instagram.com";

/** Real file type from the first bytes (the browser-supplied type can be faked). */
export function sniffImage(b: Uint8Array): "image/jpeg" | "image/png" | "image/webp" | "image/gif" | null {
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (b.length >= 6 && b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38) return "image/gif";
  if (b.length >= 12 && b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return "image/webp";
  return null;
}
export function parseTags(raw: string): { tags: string[]; error?: string } {
  const tags = [...new Set(raw.split(",").map((t) => t.trim()).filter(Boolean))];
  if (tags.length > 12) return { tags, error: "Use at most 12 tags." };
  if (tags.some((t) => t.length > 40)) return { tags, error: "Each tag must be 40 characters or fewer." };
  return { tags };
}
/** True for a MySQL duplicate-key error, however the driver wraps it. */
export function isDuplicateKeyError(e: unknown): boolean {
  for (let x: unknown = e, n = 0; x && n < 5; n++, x = (x as { cause?: unknown }).cause) {
    const o = x as { code?: string; errno?: number; message?: string };
    if (o.code === "ER_DUP_ENTRY" || o.errno === 1062 || /duplicate entry/i.test(o.message ?? "")) return true;
  }
  return false;
}
/** Joins zod issue messages (we write friendly ones on every rule) without repeats. */
export const issueText = (issues: { message: string }[]) => [...new Set(issues.map((i) => i.message))].join(" ");

/** "value | label" per line, e.g. "60+ | Projects". */
export function parseNumbers(text: string): { rows: [string, string][]; error?: string } {
  const rows: [string, string][] = [];
  for (const [i, line] of text.split("\n").map((l) => l.trim()).entries()) {
    if (!line) continue;
    const m = /^(.{1,12}?)\s*\|\s*(.{1,40})$/.exec(line);
    if (!m) return { rows, error: `Line ${i + 1} should look like “60+ | Projects” (a short number, a bar, then a label).` };
    rows.push([m[1].trim(), m[2].trim()]);
  }
  if (rows.length < 1 || rows.length > 6) return { rows, error: "Add between 1 and 6 lines." };
  return { rows };
}
/** One item per line, trimmed and de-duplicated. */
export function parseLines(text: string, max: number, maxLen: number): { lines: string[]; error?: string } {
  const lines = [...new Set(text.split("\n").map((l) => l.trim()).filter(Boolean))];
  if (lines.length < 1 || lines.length > max) return { lines, error: `Add between 1 and ${max} lines (one per line).` };
  if (lines.some((l) => l.length > maxLen)) return { lines, error: `Each line must be ${maxLen} characters or fewer.` };
  return { lines };
}
