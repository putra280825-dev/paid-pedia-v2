"use server";

import { requireAdminAction } from "@/lib/require-admin-action";
import { prisma } from "@paidpedia/database";
import { redirect } from "next/navigation";
import { uploadBanner } from "./uploadBanner";

export async function createBanner(formData: FormData) {
  await requireAdminAction();

  const title = String(formData.get("title") || "").trim();
  const link = String(formData.get("link") || "").trim();

  if (!title) {
    throw new Error("Judul banner wajib diisi.");
  }

  const image = await uploadBanner(formData);

  await prisma.banner.create({
    data: {
      title,
      image,
      link: link || null,
    },
  });

  redirect("/dashboard/banners");
}
