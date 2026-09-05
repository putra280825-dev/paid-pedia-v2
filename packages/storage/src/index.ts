import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

export async function saveProductImage(file: File) {
  if (!file || file.size === 0) {
    return null;
  }

  const bytes = await file.arrayBuffer();

  const buffer = Buffer.from(bytes);

  const ext =
    path.extname(file.name) || ".png";

  const fileName =
    crypto.randomUUID() + ext;

  const uploadDir = path.join(
    process.cwd(),
    "public",
    "uploads",
    "products"
  );

  await fs.mkdir(uploadDir, {
    recursive: true,
  });

  const filePath = path.join(
    uploadDir,
    fileName
  );

  await fs.writeFile(filePath, buffer);

  return `/uploads/products/${fileName}`;
}