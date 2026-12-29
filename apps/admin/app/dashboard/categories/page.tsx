import Link from "next/link";
import { prisma } from "@paidpedia/database";
import { deleteCategory } from "./actions/deleteCategory";
import { togglePinCategory } from "./actions/togglePinCategory";

export default async function CategoriesPage() {
  const categories = await prisma.category.findMany({
    include: {
      _count: {
        select: {
          products: true,
        },
      },
    },
    orderBy: [{ isPinned: "desc" }, { name: "asc" }],
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">
          Kategori
        </h1>

        <Link
          href="/dashboard/categories/new"
          className="rounded-lg bg-green-600 px-5 py-3 text-white hover:bg-green-700"
        >
          + Tambah Kategori
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">
        <table className="w-full text-white">
          <thead className="bg-zinc-800">
            <tr>
              <th className="p-4 text-left">Nama</th>
              <th className="p-4 text-left">Slug</th>
              <th className="p-4 text-center">Produk</th>
              <th className="p-4 text-center">Aksi</th>
            </tr>
          </thead>

          <tbody>
            {categories.map((category) => (
              <tr
                key={category.id}
                className="border-t border-zinc-800 hover:bg-zinc-800/50"
              >
                <td className="p-4 font-medium">
                  {category.name}
                </td>

                <td className="p-4 text-zinc-400">
                  {category.slug}
                </td>

                <td className="p-4 text-center">
                  {category._count.products}
                </td>

                <td className="p-4">
                  <div className="flex justify-center gap-2">
                    <form action={togglePinCategory}>
                      <input type="hidden" name="id" value={category.id} />
                      <button type="submit" className={category.isPinned ? "rounded-lg bg-yellow-500 px-3 py-2 text-sm font-bold text-black hover:bg-yellow-400" : "rounded-lg bg-zinc-700 px-3 py-2 text-sm text-white hover:bg-zinc-600"}>
                        {category.isPinned ? "📌 Pin" : "Pin"}
                      </button>
                    </form>

                    <Link
                      href={`/dashboard/categories/${category.id}/edit`}
                      className="rounded-lg bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-700"
                    >
                      Edit
                    </Link>

                    <form action={deleteCategory}>
                      <input
                        type="hidden"
                        name="id"
                        value={category.id}
                      />

                      <button
                        type="submit"
                        className="rounded-lg bg-red-600 px-3 py-2 text-sm text-white hover:bg-red-700"
                      >
                        Hapus
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}

            {categories.length === 0 && (
              <tr>
                <td
                  colSpan={4}
                  className="p-8 text-center text-zinc-500"
                >
                  Belum ada kategori.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}