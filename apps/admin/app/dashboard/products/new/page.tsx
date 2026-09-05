import { prisma } from "@paidpedia/database";
import { createProduct } from "../actions/createProduct";

export default async function NewProductPage() {
  const categories = await prisma.category.findMany({
    orderBy: {
      name: "asc",
    },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">
        Tambah Produk
      </h1>

      <form
        action={createProduct}
        className="space-y-5 rounded-2xl border border-zinc-800 bg-zinc-900 p-6"
      >
        <div>
          <label className="mb-2 block text-sm text-zinc-400">
            Nama Produk
          </label>

          <input
            name="name"
            required
            className="w-full rounded-lg bg-zinc-800 p-3 text-white"
            placeholder="Nama Produk"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm text-zinc-400">
            Kategori
          </label>

          <select
            name="categoryId"
            required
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
            className="w-full rounded-lg bg-zinc-800 p-3 text-white"
          />
        </div>

        <button
          type="submit"
          className="rounded-lg bg-green-600 px-5 py-3 text-white hover:bg-green-700"
        >
          Simpan Produk
        </button>
      </form>
    </div>
  );
}