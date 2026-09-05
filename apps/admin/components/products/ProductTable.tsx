import Link from "next/link";
import { prisma } from "@paidpedia/database";
import { deleteProduct } from "@/app/dashboard/products/actions/deleteProduct";
import DeleteProductButton from "./DeleteProductButton";

export default async function ProductTable() {
  const products = await prisma.product.findMany({
    include: {
      category: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">
      <table className="w-full text-white">
        <thead className="bg-zinc-800">
          <tr>
            <th className="p-4 text-left">Nama Produk</th>
            <th className="p-4 text-left">Kategori</th>
            <th className="p-4 text-left">Harga</th>
            <th className="p-4 text-left">Status</th>
            <th className="p-4 text-center">Aksi</th>
          </tr>
        </thead>

        <tbody>
          {products.map((product) => (
            <tr
              key={product.id}
              className="border-t border-zinc-800 hover:bg-zinc-800/50"
            >
              <td className="p-4 font-medium">
                {product.name}
              </td>

              <td className="p-4 text-zinc-300">
                {product.category.name}
              </td>

              <td className="p-4 text-green-400">
                Rp {Number(product.price).toLocaleString("id-ID")}
              </td>

              <td className="p-4">
                <span
                  className={
                    product.isActive
                      ? "rounded bg-green-500/20 px-2 py-1 text-xs text-green-400"
                      : "rounded bg-red-500/20 px-2 py-1 text-xs text-red-400"
                  }
                >
                  {product.isActive ? "Aktif" : "Nonaktif"}
                </span>
              </td>

              <td className="p-4">
                <div className="flex justify-center gap-2">
                  <Link
                    href={`/dashboard/products/${product.id}/edit`}
                    className="rounded-lg bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-700"
                  >
                    Edit
                  </Link>

                  <form
                    action={deleteProduct.bind(null, product.id)}
                  >
                    <DeleteProductButton />
                  </form>
                </div>
              </td>
            </tr>
          ))}

          {products.length === 0 && (
            <tr>
              <td
                colSpan={5}
                className="p-8 text-center text-zinc-500"
              >
                Belum ada produk.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}