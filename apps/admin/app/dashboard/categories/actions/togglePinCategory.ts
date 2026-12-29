"use server";

import { requireAdminAction } from "@/lib/require-admin-action";
import { prisma } from "@paidpedia/database";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function togglePinCategory(formData: FormData) {
  await requireAdminAction();

  const id = String(formData.get("id") ?? "").trim();
  if (!id) throw new Error("ID kategori tidak ditemukan.");

  const category = await prisma.category.findUnique({
    where: { id },
    select: { id: true, isPinned: true },
  });
  if (!category) throw new Error("Kategori tidak ditemukan.");

  await prisma.category.update({
    where: { id },
    data: { isPinned: !category.isPinned },
  });

  revalidatePath("/dashboard/categories");
  redirect("/dashboard/categories");
}
