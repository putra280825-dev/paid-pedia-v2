import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { put } from "@vercel/blob";

const MAX_FILE_SIZE = 50 * 1024 * 1024;

const ALLOWED_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
]);

function getExtension(file: File) {
  const originalName = file.name || "";
  const extension = path.extname(originalName).toLowerCase();

  if (extension === ".jpeg") {
    return ".jpg";
  }

  if (extension === ".png") {
    return ".png";
  }

  if (extension === ".webp") {
    return ".webp";
  }

  if (extension === ".jpg") {
    return ".jpg";
  }

  return "";
}

/**
 * Simpan gambar hasil upload.
 * - Di Vercel (env BLOB_READ_WRITE_TOKEN ada): upload ke Vercel Blob,
 *   return URL publik Blob.
 * - Di lokal (tanpa token): tulis ke public/uploads kedua app seperti
 *   sebelumnya, return path /uploads/<folder>/<fileName>.
 */
export async function storeImage(
  buffer: Buffer,
  folder: string,
  fileName: string,
  contentType: string
) {
  if (process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID) {
    const blob = await put(`${folder}/${fileName}`, buffer, {
      access: "public",
      contentType,
      addRandomSuffix: false,
    });
    return blob.url;
  }

  const rootPath = path.resolve(process.cwd(), "..", "..");
  const directories = [
    path.join(rootPath, "apps", "admin", "public", "uploads", folder),
    path.join(rootPath, "apps", "web", "public", "uploads", folder),
  ];

  for (const directory of directories) {
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, fileName), buffer);
  }

  return `/uploads/${folder}/${fileName}`;
}

export async function saveProductImage(file: File) {
  if (!(file instanceof File) || file.size <= 0) {
    throw new Error("File gambar tidak valid.");
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error(
      "Format gambar harus PNG, JPG, JPEG, atau WEBP."
    );
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error("Ukuran gambar maksimal 50MB.");
  }

  const extension = getExtension(file);

  if (!extension) {
    throw new Error(
      "Ekstensi gambar tidak didukung. Gunakan PNG, JPG, JPEG, atau WEBP."
    );
  }

  const fileName = `${crypto.randomUUID()}${extension}`;
  const bytes = Buffer.from(await file.arrayBuffer());

  return storeImage(bytes, "products", fileName, file.type);
}
