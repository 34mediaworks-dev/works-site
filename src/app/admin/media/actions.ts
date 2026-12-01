"use server";
import { unlink } from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { eq, like } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { requireAdmin, logActivity } from "@/lib/auth";
import { sniffImage } from "@/lib/validate";

export type ActionState = { ok?: boolean; error?: string; message?: string };
const MIME_EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" };

/** Called after a file has been uploaded straight to storage: checks it, then adds it to your library. */
const BLOB_HOST = /^[a-z0-9-]+\.public\.blob\.vercel-storage\.com$/;
const MAX_IMAGE = 15 * 1024 * 1024, MAX_VIDEO = 200 * 1024 * 1024;
export async function registerUpload(input: { url: string; alt: string; mime: string }): Promise<ActionState & { id?: number }> {
  const s = await requireAdmin();
  const alt = z.string().trim().min(2, "Please add a short description (at least 2 characters).").max(300, "The description is too long (300 characters at most).").safeParse(input.alt);
  if (!alt.success) return { error: alt.error.issues[0].message };
  let u: URL; try { u = new URL(input.url); } catch { return { error: "That upload link is not valid." }; }
  if (u.protocol !== "https:" || !BLOB_HOST.test(u.hostname)) return { error: "That file was not uploaded through this admin, so I did not add it." };
  const isVideo = input.mime.startsWith("video/"), isImage = !!MIME_EXT[input.mime];
  if (!isVideo && !isImage) return { error: "Only JPEG, PNG, WebP, GIF pictures and MP4, WebM or MOV videos are allowed." };
  // Check the stored file really is what it says (size, and for pictures the real file type).
  try {
    const head = await fetch(input.url, { headers: { Range: "bytes=0-15" }, signal: AbortSignal.timeout(10000) });
    if (!head.ok) return { error: "I could not find the uploaded file. Please try uploading again." };
    const total = Number((head.headers.get("content-range") ?? "").split("/")[1] ?? head.headers.get("content-length") ?? 0);
    if (total > (isVideo ? MAX_VIDEO : MAX_IMAGE)) return { error: isVideo ? "That video is larger than 200 MB. Please compress it and try again." : "That picture is larger than 15 MB. Please make it smaller and try again." };
    if (isImage) {
      const real = sniffImage(new Uint8Array(await head.arrayBuffer()));
      if (!real) return { error: "That file is not a real JPEG, PNG, WebP or GIF picture. Please export it again and retry." };
    }
  } catch { return { error: "I could not check the uploaded file. Please try again." }; }
  const exists = await db().select({ id: schema.media.id }).from(schema.media).where(eq(schema.media.path, input.url)).limit(1);
  if (exists.length) return { ok: true, id: exists[0].id, message: "Already in your library." };
  const [row] = await db().insert(schema.media).values({ path: input.url, alt: alt.data, mime: input.mime }).$returningId();
  await logActivity(s.uid, "media.upload", "media", row.id, { path: input.url });
  revalidatePath("/admin/media");
  return { ok: true, id: row.id, message: isVideo ? "Video saved to your library." : "Picture saved to your library." };
}

export async function deleteMedia(_: ActionState, fd: FormData): Promise<ActionState> {
  const s = await requireAdmin();
  const id = z.coerce.number().int().positive().safeParse(fd.get("id"));
  if (!id.success) return { error: "Invalid file." };
  const [row] = await db().select().from(schema.media).where(eq(schema.media.id, id.data)).limit(1);
  if (!row) return { error: "That file was already deleted." };
  const usedByProject = await db().select({ title: schema.projects.title }).from(schema.projects).where(eq(schema.projects.coverPath, row.path)).limit(1);
  if (usedByProject.length) return { error: `Can't delete: it's the cover of “${usedByProject[0].title}”. Change that project's cover first.` };
  const usedBySeo = await db().select({ path: schema.seoMeta.path }).from(schema.seoMeta).where(eq(schema.seoMeta.ogImage, row.path)).limit(1);
  if (usedBySeo.length) return { error: `Can't delete: it's the share picture for ${usedBySeo[0].path}. Change that in Admin, Settings first.` };
  const usedBySlot = await db().select({ key: schema.contentBlocks.key }).from(schema.contentBlocks).where(like(schema.contentBlocks.value, `%${row.path.replace(/[%_\\]/g, "\\$&")}%`)).limit(1);
  if (usedBySlot.length) return { error: "Can't delete: it's used in a Media slot (home/About/project pages). Remove it from Media slots first." };
  if (row.path.startsWith("http")) {
    const { del } = await import("@vercel/blob");
    await del(row.path).catch(() => {});
  } else {
    await unlink(path.join(process.cwd(), "public", row.path)).catch(() => {});
  }
  await db().delete(schema.media).where(eq(schema.media.id, id.data));
  await logActivity(s.uid, "media.delete", "media", id.data, { path: row.path });
  revalidatePath("/admin/media");
  return { ok: true, message: "Deleted." };
}
