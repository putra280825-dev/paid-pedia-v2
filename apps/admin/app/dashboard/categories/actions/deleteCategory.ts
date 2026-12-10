"use server";

import { requireAdminAction } from "@/lib/require-admin-action";
import { prisma } from "@paidpedia/database";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function deleteCategory(formData: FormData) {
  await requireAdminAction();

  const id = String(formData.get("id") ?? "").trim();

  if (!id) {
    throw new Error("ID kategori tidak ditemukan.");
  }

  const category = await prisma.category.findUnique({
    where: { id },
    select: { id: true, name: true },
  });

  if (!category) {
    throw new Error("Kategori tidak ditemukan.");
  }

  const [productCount, productTypes] = await Promise.all([
    prisma.product.count({
      where: { categoryId: id },
    }),
    prisma.productType.findMany({
      where: { categoryId: id },
      select: {
        _count: {
          select: { products: true },
        },
      },
    }),
  ]);

  const productsInTypes = productTypes.reduce(
    (total, type) => total + type._count.products,
    0,
  );

  if (productCount > 0 || productsInTypes > 0) {
    throw new Error(
      "Kategori masih memiliki produk. Nonaktifkan atau hapus produknya terlebih dahulu.",
    );
  }

  await prisma.$transaction(async (tx) => {
    // Hapus jenis layanan kosong milik kategori ini.
    await tx.productType.deleteMany({
      where: { categoryId: id },
    });

    await tx.category.delete({
      where: { id },
    });
  });

  revalidatePath("/dashboard/categories");
  revalidatePath("/dashboard/product-types");
  revalidatePath("/");
  redirect("/dashboard/categories");
}