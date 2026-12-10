"use server";
import { requireAdminAction } from "@/lib/require-admin-action";

import { prisma } from "@paidpedia/database";
import { saveProductImage } from "@paidpedia/storage";
import { redirect } from "next/navigation";

const ORDER_FORM_TYPES = [
  "GENERAL",
  "TOPUP",
  "JOKI",
  "ACCOUNT",
  "SOSMED",
] as const;

type OrderFormType = (typeof ORDER_FORM_TYPES)[number];

export async function createCategory(formData: FormData) {
  await requireAdminAction();
  const name = String(formData.get("name") || "").trim();

  const iconFile = formData.get("icon") as File;
  const backgroundFile = formData.get(
    "backgroundImage"
  ) as File;

  if (!name) {
    throw new Error("Nama kategori wajib diisi.");
  }

  const orderFormTypeRaw = String(
    formData.get("orderFormType") || "GENERAL"
  );

  if (
    !ORDER_FORM_TYPES.includes(
      orderFormTypeRaw as OrderFormType
    )
  ) {
    throw new Error("Mode form pemesanan tidak valid.");
  }

  const orderFormType = orderFormTypeRaw as OrderFormType;

  const slug = name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-");

  const existingCategory = await prisma.category.findUnique({
    where: {
      slug,
    },
  });

  if (existingCategory) {
    throw new Error(
      "Kategori dengan nama tersebut sudah ada."
    );
  }

  let icon: string | null = null;
  let backgroundImage: string | null = null;

  if (iconFile && iconFile.size > 0) {
    icon = await saveProductImage(iconFile);
  }

  if (backgroundFile && backgroundFile.size > 0) {
    backgroundImage = await saveProductImage(backgroundFile);
  }

  await prisma.category.create({
    data: {
      name,
      slug,
      icon,
      backgroundImage,
      orderFormType,
    },
  });

  redirect("/dashboard/categories");
}
