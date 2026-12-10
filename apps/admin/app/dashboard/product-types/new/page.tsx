import { prisma } from "@paidpedia/database";
import { createProductType } from "../actions/createProductType";

export default async function NewProductTypePage() {
  const categories = await prisma.category.findMany({
    orderBy: {
      name: "asc",
    },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">
        Tambah Jenis Layanan
      </h1>

      <form
        action={createProductType}
        className="space-y-5 rounded-2xl border border-zinc-800 bg-zinc-900 p-6"
      >
        <div>
          <label className="mb-2 block text-sm text-zinc-400">
            Game / Kategori
          </label>

          <select
            name="categoryId"
            required
            defaultValue=""
            className="w-full rounded-lg bg-zinc-800 p-3 text-white"
          >
            <option value="" disabled>
              Pilih game / kategori
            </option>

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
            Nama Jenis Layanan
          </label>

          <input
            name="name"
            required
            className="w-full rounded-lg bg-zinc-800 p-3 text-white"
            placeholder="Contoh: Joki"
          />
        </div>

        <button
          type="submit"
          className="rounded-lg bg-green-600 px-5 py-3 text-white hover:bg-green-700"
        >
          Simpan Jenis Layanan
        </button>
      </form>
    </div>
  );
}