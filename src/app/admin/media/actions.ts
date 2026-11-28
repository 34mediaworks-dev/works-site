"use server";
import { randomBytes } from "node:crypto";
import { mkdir, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { eq, like } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { requireAdmin, logActivity } from "@/lib/auth";
import { sniffImage } from "@/lib/validate";

export type ActionState = { ok?: boolean; error?: string; message?: string };
const MIME_EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" };
const MAX_BYTES = 8 * 1024 * 1024;
const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");
// Serverless hosts (Vercel and similar) run on a read-only filesystem, so writing to
// public/uploads fails there. When BLOB_READ_WRITE_TOKEN is present (Vercel Blob storage
// connected to the project) we store the file there instead; otherwise we fall back to
// writing straight to disk, which still works for local dev and traditional Node hosts.
const useBlob = !!process.env.BLOB_READ_WRITE_TOKEN;

export async function uploadMedia(_: ActionState, fd: FormData): Promise<ActionState> {
  const s = await requireAdmin();
  const file = fd.get("file");
  const alt = z.string().trim().min(5).max(300).safeParse(fd.get("alt"));
  if (!(file instanceof File) || file.size === 0) return { error: "Choose an image file first." };
  if (!alt.success) return { error: "Describe the image in at least 5 characters (this is its alt text) — at least 5 characters, up to 300." };
  const ext = MIME_EXT[file.type];
  if (!ext) return { error: "Only JPEG, PNG, WebP or GIF images are allowed." };
  if (file.size > MAX_BYTES) return { error: "That file is larger than 8 MB. Please use a smaller image." };

  const bytes = Buffer.from(await file.arrayBuffer());
  const real = sniffImage(bytes);
  if (!real) return { error: "That file isn't a real JPEG, PNG, WebP or GIF image (its contents don't match). Please export it again and retry." };
  if (real !== file.type) return { error: `That file is actually ${real.replace("image/", "").toUpperCase()}, not ${file.type.replace("image/", "").toUpperCase()}. Re-save it with the right extension and try again.` };

  const filename = `${Date.now()}-${randomBytes(6).toString("hex")}.${ext}`;
  let publicPath: string;
  try {
    if (useBlob) {
      const { put } = await import("@vercel/blob");
      const blob = await put(filename, bytes, { access: "public", contentType: file.type });
      publicPath = blob.url;
    } else {
      await mkdir(UPLOAD_DIR, { recursive: true });
      await writeFile(path.join(UPLOAD_DIR, filename), bytes);
      publicPath = `/uploads/${filename}`;
    }
  } catch { return { error: "The file couldn't be stored (storage is unavailable or read-only). Nothing was uploaded — please try again in a minute." }; }
  const [row] = await db().insert(schema.media).values({ path: publicPath, alt: alt.data, mime: file.type }).$returningId();
  await logActivity(s.uid, "media.upload", "media", row.id, { path: publicPath });
  revalidatePath("/admin/media");
  return { ok: true, message: `Uploaded. Copy its path below into a Project, Slot or SEO field.` };
}

export async function deleteMedia(_: ActionState, fd: FormData): Promise<ActionState> {
  const s = await requireAdmin();
  const id = z.coerce.number().int().positive().safeParse(fd.get("id"));
  if (!id.success) return { error: "Invalid image." };
  const [row] = await db().select().from(schema.media).where(eq(schema.media.id, id.data)).limit(1);
  if (!row) return { error: "That image was already deleted." };
  const usedByProject = await db().select({ title: schema.projects.title }).from(schema.projects).where(eq(schema.projects.coverPath, row.path)).limit(1);
  if (usedByProject.length) return { error: `Can't delete: it's the cover of “${usedByProject[0].title}”. Change that project's cover first.` };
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
