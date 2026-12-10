import { prisma } from "@paidpedia/database";
import { updateProductType } from "../../actions/updateProductType";
import { notFound } from "next/navigation";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditProductTypePage({
  params,
}: Props) {
  const { id } = await params;

  const [productType, categories] = await Promise.all([
    prisma.productType.findUnique({
      where: {
        id,
      },
    }),
    prisma.category.findMany({
      orderBy: {
        name: "asc",
      },
    }),
  ]);

  if (!productType) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">
        Edit Jenis Layanan
      </h1>

      <form
        action={updateProductType}
        className="space-y-5 rounded-2xl border border-zinc-800 bg-zinc-900 p-6"
      >
        <input
          type="hidden"
          name="id"
          value={productType.id}
        />

        <div>
          <label className="mb-2 block text-sm text-zinc-400">
            Game / Kategori
          </label>

          <select
            name="categoryId"
            required
            defaultValue={productType.categoryId}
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
            Nama Jenis Layanan
          </label>

          <input
            name="name"
            required
            defaultValue={productType.name}
            className="w-full rounded-lg bg-zinc-800 p-3 text-white"
          />
        </div>

        <button
          type="submit"
          className="rounded-lg bg-green-600 px-5 py-3 text-white hover:bg-green-700"
        >
          Simpan Perubahan
        </button>
      </form>
    </div>
  );
}