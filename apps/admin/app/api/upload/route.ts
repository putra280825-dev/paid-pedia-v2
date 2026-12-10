import { NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { adminApiDenied, requireAdminApi } from "@/lib/admin-api-auth";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const IMAGE_TYPES = new Map([
  ["image/jpeg", { extension: ".jpg", signature: "jpeg" }],
  ["image/png", { extension: ".png", signature: "png" }],
  ["image/webp", { extension: ".webp", signature: "webp" }],
]);

function hasValidSignature(buffer: Buffer, signature: string) {
  if (signature === "jpeg") {
    return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (signature === "png") {
    return buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  }
  if (signature === "webp") {
    return buffer.length >= 12 && buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP";
  }
  return false;
}

export async function POST(request: Request) {
  const access = await requireAdminApi();
  if (!access.authorized) return adminApiDenied(access.status);

  try {
    const formData = await request.formData();
    const value = formData.get("file");
    if (!(value instanceof File) || value.size <= 0) {
      return NextResponse.json({ error: "File gambar tidak ditemukan." }, { status: 400 });
    }
    if (value.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: "Ukuran gambar maksimal 10 MB." }, { status: 413 });
    }

    const imageType = IMAGE_TYPES.get(value.type);
    if (!imageType) {
      return NextResponse.json({ error: "Format yang didukung: JPG, PNG, atau WEBP." }, { status: 415 });
    }

    const buffer = Buffer.from(await value.arrayBuffer());
    if (!hasValidSignature(buffer, imageType.signature)) {
      return NextResponse.json({ error: "Isi file tidak sesuai dengan format gambar." }, { status: 415 });
    }

    // The Admin preview and customer Web app both serve public files from their own public directories.
    const adminUploadDir = path.resolve(process.cwd(), "public", "uploads", "qris");
    const webUploadDir = path.resolve(process.cwd(), "..", "web", "public", "uploads", "qris");
    await Promise.all([
      mkdir(adminUploadDir, { recursive: true }),
      mkdir(webUploadDir, { recursive: true }),
    ]);

    const fileName = `qris-${randomUUID()}${imageType.extension}`;
    await Promise.all([
      writeFile(path.join(adminUploadDir, fileName), buffer, { flag: "wx" }),
      writeFile(path.join(webUploadDir, fileName), buffer, { flag: "wx" }),
    ]);

    return NextResponse.json({ success: true, url: `/uploads/qris/${fileName}` });
  } catch (error) {
    console.error("QRIS upload failed:", error);
    return NextResponse.json({ error: "Gagal mengupload gambar." }, { status: 500 });
  }
}
