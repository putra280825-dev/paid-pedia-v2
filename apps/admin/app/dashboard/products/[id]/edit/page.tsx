import { prisma } from "@paidpedia/database";
import { notFound } from "next/navigation";
import { updateProduct } from "../../actions/updateProduct";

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

  const categories = await prisma.category.findMany({
    orderBy: {
      name: "asc",
    },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">
        Edit Produk
      </h1>

      <form
        action={updateProduct.bind(null, id)}
        className="space-y-5 rounded-2xl border border-zinc-800 bg-zinc-900 p-6"
      >
        <div>
          <label className="mb-2 block text-sm text-zinc-400">
            Nama Produk
          </label>

          <input
            name="name"
            required
            defaultValue={product.name}
            className="w-full rounded-lg bg-zinc-800 p-3 text-white"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm text-zinc-400">
            Kategori
          </label>

          <select
            name="categoryId"
            required
            defaultValue={product.categoryId}
            className="w-full rounded-lg bg-zinc-800 p-3 text-white"
          >
            {categories.map((category) => (
              <option
                key={category.id}
                value={category.id}
              >
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm text-zinc-400">
            Harga
          </label>

          <input
            name="price"
            type="number"
            required
            defaultValue={Number(product.price)}
            className="w-full rounded-lg bg-zinc-800 p-3 text-white"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm text-zinc-400">
            Stock
          </label>

          <input
            name="stock"
            type="number"
            required
            defaultValue={product.stock}
            className="w-full rounded-lg bg-zinc-800 p-3 text-white"
          />
        </div>

        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-5 py-3 text-white hover:bg-blue-700"
        >
          Update Produk
        </button>
      </form>
    </div>
  );
}