"use server";
import { requireAdminAction } from "@/lib/require-admin-action";

import { prisma } from "@paidpedia/database";
import { saveProductImage } from "@paidpedia/storage";
import { redirect } from "next/navigation";

const MAX_PRICE = 9_999_999_999.99;

export async function updateProduct(
  id: string,
  formData: FormData
) {
  await requireAdminAction();
  const name = String(
    formData.get("name") || ""
  ).trim();

  const categoryId = String(
    formData.get("categoryId") || ""
  );

  const productTypeIdValue = String(
    formData.get("productTypeId") || ""
  );

  const productTypeId =
    productTypeIdValue || null;

  const price = Number(
    formData.get("price")
  );

  const stock = Number(
    formData.get("stock")
  );

  const thumbnailFile = formData.get(
    "thumbnail"
  ) as File | null;

  const backgroundFile = formData.get(
    "backgroundImage"
  ) as File | null;

  const galleryFiles = formData.getAll("gallery");

  const removeGallery = formData
    .getAll("removeGallery")
    .map((v) => String(v));

  if (!id) {
    throw new Error(
      "ID produk tidak ditemukan."
    );
  }

  if (!name) {
    throw new Error(
      "Nama produk wajib diisi."
    );
  }

  if (!categoryId) {
    throw new Error(
      "Kategori wajib dipilih."
    );
  }

  if (!Number.isFinite(price)) {
    throw new Error(
      "Harga tidak valid."
    );
  }

  if (price < 0) {
    throw new Error(
      "Harga tidak boleh kurang dari 0."
    );
  }

  if (price > MAX_PRICE) {
    throw new Error(
      "Harga terlalu besar. Maksimal Rp 9.999.999.999,99."
    );
  }

  if (
    !Number.isInteger(stock) ||
    stock < 0
  ) {
    throw new Error(
      "Stock tidak valid."
    );
  }

  const product =
    await prisma.product.findUnique({
      where: {
        id,
      },
    });

  if (!product) {
    throw new Error(
      "Produk tidak ditemukan."
    );
  }

  const category =
    await prisma.category.findUnique({
      where: {
        id: categoryId,
      },
    });

  if (!category) {
    throw new Error(
      "Kategori tidak ditemukan."
    );
  }

  if (productTypeId) {
    const productType =
      await prisma.productType.findFirst({
        where: {
          id: productTypeId,
          categoryId,
        },
      });

    if (!productType) {
      throw new Error(
        "Jenis layanan tidak sesuai dengan kategori."
      );
    }
  }

  let thumbnail =
    product.thumbnail;

  let backgroundImage =
    product.backgroundImage;

  if (
    thumbnailFile &&
    thumbnailFile instanceof File &&
    thumbnailFile.size > 0
  ) {
    thumbnail =
      await saveProductImage(
        thumbnailFile
      );
  }

  if (
    backgroundFile &&
    backgroundFile instanceof File &&
    backgroundFile.size > 0
  ) {
    backgroundImage =
      await saveProductImage(
        backgroundFile
      );
  }

  let images = (product.images ?? []).filter(
    (img) => !removeGallery.includes(img)
  );

  for (const f of galleryFiles) {
    if (f instanceof File && f.size > 0) {
      images.push(
        await saveProductImage(f)
      );
    }
  }

  if (!thumbnail && images.length > 0) {
    thumbnail = images[0];
  }

  await prisma.product.update({
    where: {
      id,
    },

    data: {
      name,

      slug: name
        .toLowerCase()
        .trim()
        .replace(/\s+/g, "-"),

      categoryId,
      productTypeId,

      price,
      stock,

      thumbnail,
      backgroundImage,
      images,
    },
  });

  redirect(
    "/dashboard/products"
  );
}