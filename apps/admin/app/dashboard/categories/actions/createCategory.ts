"use server";

import { prisma } from "@paidpedia/database";
import { redirect } from "next/navigation";

export async function createCategory(formData: FormData) {
  const name = formData.get("name") as string;

  if (!name) {
    throw new Error("Nama kategori wajib diisi.");
  }

  await prisma.category.create({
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