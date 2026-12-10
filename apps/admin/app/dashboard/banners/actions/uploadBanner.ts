"use server";

import { requireAdminAction } from "@/lib/require-admin-action";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";

const MAX_SIZE = 5 * 1024 * 1024;

export async function uploadBanner(formData: FormData) {
  await requireAdminAction();

  const file = formData.get("image");

  if (!(file instanceof File) || file.size === 0) {
    throw new Error("Silakan pilih gambar banner terlebih dahulu.");
  }

  const extensions: Record<string, string> = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
  };

  const extension = extensions[file.type];

  if (!extension) {
    throw new Error("Format gambar harus JPG, PNG, atau WEBP.");
  }

  if (file.size > MAX_SIZE) {
    throw new Error("Ukuran gambar maksimal 5MB.");
  }

  const rootPath = path.resolve(process.cwd(), "..", "..");
  const fileName = `${crypto.randomUUID()}${extension}`;
  const directories = [
    path.join(rootPath, "apps", "admin", "public", "uploads", "banners"),
    path.join(rootPath, "apps", "web", "public", "uploads", "banners"),
  ];

  const bytes = Buffer.from(await file.arrayBuffer());

  for (const directory of directories) {
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, fileName), bytes);
  }

  return `/uploads/banners/${fileName}`;
}
