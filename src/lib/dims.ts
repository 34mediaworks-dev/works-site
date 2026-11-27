import img from "@/content/images.json";
/** Pixel size of a bundled /images/*.webp file; an admin-entered external URL returns null (then components use `fill`). */
export function imgDims(src: string) {
  const m = /^\/images\/([^/]+)\.webp$/.exec(src);
  const d = m ? (img as Record<string, number[]>)[m[1]] : undefined;
  return d ? { width: d[0], height: d[1] } : null;
}
