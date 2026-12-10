"use server";

import { requireAdminAction } from "@/lib/require-admin-action";
import { prisma } from "@paidpedia/database";
import { revalidatePath } from "next/cache";

export async function deleteProduct(id: string) {
  await requireAdminAction();

  if (!id) {
    throw new Error("ID produk tidak ditemukan.");
  }

  const product = await prisma.product.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!product) {
    throw new Error("Produk tidak ditemukan.");
  }

  try {
    await prisma.product.delete({
      where: { id },
    });
  } catch (error: unknown) {
    const prismaError = error as { code?: string };

    // Riwayat OrderItem tidak boleh dihapus atau dirusak.
    // Jika produk memiliki riwayat order, arsipkan produk.
    if (prismaError.code !== "P2003") {
      throw error;
    }

    await prisma.product.update({
      where: { id },
      data: { isActive: false },
    });
  }

  revalidatePath("/dashboard/products");
  revalidatePath("/dashboard");
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/categories/[slug]", "page");
}