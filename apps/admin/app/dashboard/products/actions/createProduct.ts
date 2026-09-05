"use server";

import { prisma } from "@paidpedia/database";
import { redirect } from "next/navigation";

export async function createProduct(formData: FormData) {
  const name = formData.get("name") as string;
  const categoryId = formData.get("categoryId") as string;
  const price = Number(formData.get("price"));
  const stock = Number(formData.get("stock"));

  if (!name || !categoryId) {
    throw new Error("Data belum lengkap.");
  }

  await prisma.product.create({
    data: {
      name,
      slug: name.toLowerCase().replace(/\s+/g, "-"),
      categoryId,
      price,
      stock,
      isActive: true,
    },
  });

  redirect("/dashboard/products");
}