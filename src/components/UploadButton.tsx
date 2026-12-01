"use client";
import { useRef, useState } from "react";
import { upload } from "@vercel/blob/client";
import { registerUpload } from "@/app/admin/media/actions";

const IMAGE = ["image/jpeg", "image/png", "image/webp", "image/gif"], VIDEO = ["video/mp4", "video/webm", "video/quicktime"];
export type Uploaded = { url: string; mime: string; alt: string };

/**
 * "Upload from your computer": picks a picture or video, sends it straight to storage, saves it in the library,
 * then tells the parent so it can use it. `describe()` must return the description typed by the person (needed for pictures).
 */
export function UploadButton({ describe, onDone, label = "Upload from your computer", disabled, imagesOnly }: { imagesOnly?: boolean; disabled?: boolean; describe: () => string; onDone: (u: Uploaded) => void; label?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok?: string; err?: string }>({});
  async function pick(file: File | undefined) {
    if (!file) return;
    const mime = file.type;
    const isVideo = VIDEO.includes(mime), isImage = IMAGE.includes(mime);
    const alt = describe().trim();
    const fail = (err: string) => { setMsg({ err }); if (input.current) input.current.value = ""; };
    if (imagesOnly && isVideo) return fail("Please choose a picture here (JPEG, PNG, WebP or GIF). Videos can be added under Pictures & videos.");
    if (!isVideo && !isImage) return fail("That file type is not supported. Please choose a JPEG, PNG, WebP or GIF picture, or an MP4, WebM or MOV video.");
    if (isImage && file.size > 15 * 1024 * 1024) return fail("That picture is larger than 15 MB. Please make it smaller and try again.");
    if (isVideo && file.size > 200 * 1024 * 1024) return fail("That video is larger than 200 MB. Please compress it and try again.");
    if (alt.length < 2) return fail("Please type a short description first (for example: Craftsman carving a wooden door), then choose the file again.");
    setBusy(true); setMsg({});
    try {
      const blob = await upload(file.name, file, { access: "public", handleUploadUrl: "/api/admin/blob-upload", contentType: mime });
      const r = await registerUpload({ url: blob.url, alt, mime });
      if (r.error) return fail(r.error);
      setMsg({ ok: r.message ?? "Uploaded." });
      onDone({ url: blob.url, mime, alt });
    } catch (e) {
      fail(e instanceof Error && /token|store|BLOB/i.test(e.message) ? "File storage is not connected yet, so uploads are not available. Please check Admin, Settings." : "The upload did not finish. Please check your internet connection and try again.");
    } finally { setBusy(false); if (input.current) input.current.value = ""; }
  }
  return <span style={{ display: "grid", gap: ".4rem", justifyItems: "start" }}>
    <input ref={input} type="file" hidden accept={(imagesOnly ? IMAGE : [...IMAGE, ...VIDEO]).join(",")} onChange={(e) => pick(e.target.files?.[0])} />
    <button type="button" className="btn ghost" disabled={busy || disabled} onClick={() => input.current?.click()}>{busy ? "Uploading, please wait…" : label}</button>
    <small style={{ color: "var(--mut)" }}>{imagesOnly ? "Pictures up to 15 MB (JPEG, PNG, WebP, GIF)." : "Pictures up to 15 MB (JPEG, PNG, WebP, GIF). Videos up to 200 MB (MP4, WebM, MOV)."}</small>
    <span aria-live="polite">{msg.ok && <span className="ok">✓ {msg.ok}</span>}{msg.err && <span className="err" role="alert">{msg.err}</span>}</span>
  </span>;
}
