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

export async function updateCategory(formData: FormData) {
  await requireAdminAction();
  const id = String(formData.get("id") || "");
  const name = String(formData.get("name") || "").trim();

  const iconFile = formData.get("icon") as File;
  const backgroundFile = formData.get(
    "backgroundImage"
  ) as File;

  if (!id) {
    throw new Error("ID kategori tidak ditemukan.");
  }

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

  const category = await prisma.category.findUnique({
    where: {
      id,
    },
  });

  if (!category) {
    throw new Error("Kategori tidak ditemukan.");
  }

  const slug = name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-");

  const existingCategory = await prisma.category.findFirst({
    where: {
      slug,
      NOT: {
        id,
      },
    },
  });

  if (existingCategory) {
    throw new Error(
      "Kategori dengan nama tersebut sudah ada."
    );
  }

  let icon = category.icon;
  let backgroundImage = category.backgroundImage;

  if (iconFile && iconFile.size > 0) {
    icon = await saveProductImage(iconFile);
  }

  if (backgroundFile && backgroundFile.size > 0) {
    backgroundImage = await saveProductImage(backgroundFile);
  }

  await prisma.category.update({
    where: {
      id,
    },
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
