"use server";
import { requireAdminAction } from "@/lib/require-admin-action";

import { prisma } from "@paidpedia/database";
import { redirect } from "next/navigation";

export async function deleteBanner(formData: FormData) {
  await requireAdminAction();
  const id = String(formData.get("id") || "");

  if (!id) {
    throw new Error("ID banner tidak ditemukan");
  }

  const banner = await prisma.banner.findUnique({
    where: {
      id,
    },
  });

  if (!banner) {
    throw new Error("Banner tidak ditemukan");
  }

  await prisma.banner.delete({
    where: {
      id,
    },
  });

  redirect("/dashboard/banners");
}