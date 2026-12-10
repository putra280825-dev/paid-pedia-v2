import Link from "next/link";
import { prisma } from "@paidpedia/database";
import { deleteProductType } from "./actions/deleteProductType";

export default async function ProductTypesPage() {
  const productTypes = await prisma.productType.findMany({
    include: {
      category: true,
      _count: {
        select: {
          products: true,
        },
      },
    },
    orderBy: {
      category: {
        name: "asc",
      },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">
          Jenis Layanan
        </h1>

        <Link
          href="/dashboard/product-types/new"
          className="rounded-lg bg-green-600 px-5 py-3 text-white hover:bg-green-700"
        >
          + Tambah Jenis Layanan
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">
        <table className="w-full text-white">
          <thead className="bg-zinc-800">
            <tr>
              <th className="p-4 text-left">Nama</th>
              <th className="p-4 text-left">Game / Kategori</th>
              <th className="p-4 text-left">Slug</th>
              <th className="p-4 text-center">Produk</th>
              <th className="p-4 text-center">Status</th>
              <th className="p-4 text-center">Aksi</th>
            </tr>
          </thead>

          <tbody>
            {productTypes.map((productType) => (
              <tr
                key={productType.id}
                className="border-t border-zinc-800 hover:bg-zinc-800/50"
              >
                <td className="p-4 font-medium">
                  {productType.name}
                </td>

                <td className="p-4 text-zinc-300">
                  {productType.category.name}
                </td>

                <td className="p-4 text-zinc-400">
                  {productType.slug}
                </td>

                <td className="p-4 text-center">
                  {productType._count.products}
                </td>

                <td className="p-4 text-center">
                  <span
                    className={
                      productType.isActive
                        ? "rounded bg-green-500/20 px-2 py-1 text-xs text-green-400"
                        : "rounded bg-red-500/20 px-2 py-1 text-xs text-red-400"
                    }
                  >
                    {productType.isActive
                      ? "Aktif"
                      : "Nonaktif"}
                  </span>
                </td>

                <td className="p-4">
                  <div className="flex justify-center gap-2">
                    <Link
                      href={`/dashboard/product-types/${productType.id}/edit`}
                      className="rounded-lg bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-700"
                    >
                      Edit
                    </Link>

                    <form action={deleteProductType}>
                      <input
                        type="hidden"
                        name="id"
                        value={productType.id}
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

            {productTypes.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="p-8 text-center text-zinc-500"
                >
                  Belum ada jenis layanan.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}