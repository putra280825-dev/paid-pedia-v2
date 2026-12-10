import { prisma } from "@paidpedia/database";
import { notFound } from "next/navigation";
import ProductEditForm from "./ProductEditForm";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditProductPage({ params }: Props) {
  const { id } = await params;

  const product = await prisma.product.findUnique({
    where: {
      id,
    },
  });

  if (!product) {
    notFound();
  }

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
          Edit Produk
        </h1>

        <p className="mt-2 text-zinc-400">
          Ubah informasi dan gambar produk.
        </p>
      </div>

      <ProductEditForm
        id={id}
        product={{
          name: product.name,
          thumbnail: product.thumbnail,
          backgroundImage: product.backgroundImage,
          categoryId: product.categoryId,
          productTypeId: product.productTypeId,
          images: product.images,
          price: Number(product.price),
          stock: product.stock,
        }}
        categories={categories}
        productTypes={productTypes}
      />
    </div>
  );
}