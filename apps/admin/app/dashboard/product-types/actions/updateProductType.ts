"use server";
import { requireAdminAction } from "@/lib/require-admin-action";

import { prisma } from "@paidpedia/database";
import { redirect } from "next/navigation";

export async function updateProductType(formData: FormData) {
  await requireAdminAction();
  const id = String(formData.get("id") || "");
  const name = String(formData.get("name") || "").trim();
  const categoryId = String(formData.get("categoryId") || "");

  if (!id) {
    throw new Error("ID jenis layanan tidak ditemukan.");
  }

  if (!name) {
    throw new Error("Nama jenis layanan wajib diisi.");
  }

  if (!categoryId) {
    throw new Error("Kategori wajib dipilih.");
  }

  const slug = name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-");

  await prisma.productType.update({
    where: {
      id,
    },
    data: {
      name,
      slug,
      categoryId,
    },
  });

  redirect("/dashboard/product-types");
}