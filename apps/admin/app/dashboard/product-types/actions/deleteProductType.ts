"use server";
import { requireAdminAction } from "@/lib/require-admin-action";

import { prisma } from "@paidpedia/database";
import { redirect } from "next/navigation";

export async function deleteProductType(formData: FormData) {
  await requireAdminAction();
  const id = String(formData.get("id") || "");

  if (!id) {
    throw new Error("ID jenis layanan tidak ditemukan.");
  }

  const totalProduct = await prisma.product.count({
    where: {
      productTypeId: id,
    },
  });

  if (totalProduct > 0) {
    throw new Error(
      "Jenis layanan masih memiliki produk."
    );
  }

  await prisma.productType.delete({
    where: {
      id,
    },
  });

  redirect("/dashboard/product-types");
}