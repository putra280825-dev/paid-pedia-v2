"use server";

import { prisma } from "@paidpedia/database";
import { redirect } from "next/navigation";

export async function updateProduct(
  id: string,
  formData: FormData
) {
  const name = formData.get("name") as string;
  const categoryId = formData.get("categoryId") as string;
  const price = Number(formData.get("price"));
  const stock = Number(formData.get("stock"));

  await prisma.product.update({
    where: {
      id,
    },
    data: {
      name,
      slug: name.toLowerCase().replace(/\s+/g, "-"),
      categoryId,
      price,
      stock,
    },
  });

  redirect("/dashboard/products");
}