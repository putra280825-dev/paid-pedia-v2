"use server";
import { requireAdminAction } from "@/lib/require-admin-action";
import { prisma } from "@paidpedia/database";
import { redirect } from "next/navigation";
import { uploadBanner } from "./uploadBanner";

export async function updateBanner(formData: FormData) {
  await requireAdminAction();
  const id = String(formData.get("id") || "");
  const title = String(formData.get("title") || "").trim();
  const link = String(formData.get("link") || "").trim();

  if (!id) throw new Error("ID banner tidak ditemukan");
  if (!title) throw new Error("Judul banner wajib diisi");

  const banner = await prisma.banner.findUnique({ where: { id } });
  if (!banner) throw new Error("Banner tidak ditemukan");

  const file = formData.get("image");
  const image = file instanceof File && file.size > 0
    ? await uploadBanner(formData)
    : banner.image;

  await prisma.banner.update({
    where: { id },
    data: { title, image, link: link || null },
  });

  redirect(`/dashboard/banners/${id}`);
}
