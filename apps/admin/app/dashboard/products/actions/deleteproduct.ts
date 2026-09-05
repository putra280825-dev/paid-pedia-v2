"use server";

import { prisma } from "@paidpedia/database";
import { redirect } from "next/navigation";

export async function deleteProduct(id: string) {
  await prisma.product.delete({
    where: {
      id,
    },
  });

  redirect("/dashboard/products");
}