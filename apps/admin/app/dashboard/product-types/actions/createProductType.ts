"use server";
import { requireAdminAction } from "@/lib/require-admin-action";

import { prisma } from "@paidpedia/database";
import { redirect } from "next/navigation";

export async function createProductType(formData: FormData) {
  await requireAdminAction();
  const name = String(formData.get("name") || "").trim();
  const categoryId = String(formData.get("categoryId") || "");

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

  await prisma.productType.create({
    data: {
      name,
      slug,
      categoryId,
      isActive: true,
    },
  });

  redirect("/dashboard/product-types");
}