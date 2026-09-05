"use server";

import { prisma } from "@paidpedia/database";
import { redirect } from "next/navigation";

export async function deleteCategory(formData: FormData) {
  const id = formData.get("id") as string;

  const totalProduct = await prisma.product.count({
    where: {
      categoryId: id,
    },
  });

  if (totalProduct > 0) {
    throw new Error(
      "Kategori masih memiliki produk."
    );
  }

  await prisma.category.delete({
    where: {
      id,
    },
  });

  redirect("/dashboard/categories");
}