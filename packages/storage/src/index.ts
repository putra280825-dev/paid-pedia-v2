import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";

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

  const rootPath = path.resolve(process.cwd(), "..", "..");

  const adminUploadDir = path.join(
    rootPath,
    "apps",
    "admin",
    "public",
    "uploads",
    "products"
  );

  const webUploadDir = path.join(
    rootPath,
    "apps",
    "web",
    "public",
    "uploads",
    "products"
  );

  await mkdir(adminUploadDir, {
    recursive: true,
  });

  await mkdir(webUploadDir, {
    recursive: true,
  });

  const bytes = Buffer.from(
    await file.arrayBuffer()
  );

  await writeFile(
    path.join(adminUploadDir, fileName),
    bytes
  );

  await writeFile(
    path.join(webUploadDir, fileName),
    bytes
  );

  return `/uploads/products/${fileName}`;
}