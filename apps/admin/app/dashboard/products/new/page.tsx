import { prisma } from "@paidpedia/database";
import ProductForm from "./ProductForm";

export default async function NewProductPage() {
  const [categories, productTypes] = await Promise.all([
    prisma.category.findMany({
      orderBy: {
        name: "asc",
      },
      select: {
        id: true,
        name: true,
      },
    }),

    prisma.productType.findMany({
      orderBy: {
        name: "asc",
      },
      select: {
        id: true,
        name: true,
        categoryId: true,
        isActive: true,
      },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">
          Tambah Produk
        </h1>

        <p className="mt-2 text-zinc-400">
          Tambahkan produk baru ke Paid Pedia.
        </p>
      </div>

      <ProductForm
        categories={categories}
        productTypes={productTypes}
      />
    </div>
  );
}