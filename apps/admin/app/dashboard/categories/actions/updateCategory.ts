"use server";

import { prisma } from "@paidpedia/database";
import { redirect } from "next/navigation";

export async function updateCategory(formData: FormData) {
  const id = formData.get("id") as string;
  const name = formData.get("name") as string;

  await prisma.category.update({
    where: {
      id,
    },
    data: {
      name,
      slug: name
        .toLowerCase()
        .trim()
        .replace(/\s+/g, "-"),
    },
  });

  redirect("/dashboard/categories");
}