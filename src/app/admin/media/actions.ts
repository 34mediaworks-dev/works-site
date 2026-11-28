"use server";
import { randomBytes } from "node:crypto";
import { mkdir, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { requireAdmin, logActivity } from "@/lib/auth";

export type ActionState = { ok?: boolean; error?: string };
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
  const alt = z.string().trim().min(2).max(300).safeParse(fd.get("alt"));
  if (!(file instanceof File) || file.size === 0) return { error: "Choose an image file first." };
  if (!alt.success) return { error: "Describe the image in at least 2 characters (this is its alt text)." };
  const ext = MIME_EXT[file.type];
  if (!ext) return { error: "Only JPEG, PNG, WebP or GIF images are allowed." };
  if (file.size > MAX_BYTES) return { error: "That file is larger than 8 MB. Please use a smaller image." };

  const filename = `${Date.now()}-${randomBytes(6).toString("hex")}.${ext}`;
  let publicPath: string;
  if (useBlob) {
    const { put } = await import("@vercel/blob");
    const blob = await put(filename, file, { access: "public", contentType: file.type });
    publicPath = blob.url;
  } else {
    await mkdir(UPLOAD_DIR, { recursive: true });
    await writeFile(path.join(UPLOAD_DIR, filename), Buffer.from(await file.arrayBuffer()));
    publicPath = `/uploads/${filename}`;
  }
  const [row] = await db().insert(schema.media).values({ path: publicPath, alt: alt.data, mime: file.type }).$returningId();
  await logActivity(s.uid, "media.upload", "media", row.id, { path: publicPath });
  revalidatePath("/admin/media");
  return { ok: true };
}

export async function deleteMedia(fd: FormData) {
  const s = await requireAdmin();
  const id = z.coerce.number().int().parse(fd.get("id"));
  const [row] = await db().select().from(schema.media).where(eq(schema.media.id, id)).limit(1);
  if (row) {
    if (row.path.startsWith("http")) {
      const { del } = await import("@vercel/blob");
      await del(row.path).catch(() => {});
    } else {
      await unlink(path.join(process.cwd(), "public", row.path)).catch(() => {});
    }
    await db().delete(schema.media).where(eq(schema.media.id, id));
    await logActivity(s.uid, "media.delete", "media", id, { path: row.path });
  }
  revalidatePath("/admin/media");
}
