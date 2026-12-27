import Image from "next/image";
import Link from "next/link";
import { prisma } from "@paidpedia/database";
import { deleteProduct } from "@/app/dashboard/products/actions/deleteproduct";
import DeleteProductButton from "./deleteproductbutton";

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
    <div className="overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-900">
      <table className="w-full text-white">
        <thead className="bg-zinc-800">
          <tr>
            <th className="p-4 text-left">Produk</th>
            <th className="p-4 text-left">Kategori</th>
            <th className="p-4 text-left">Harga</th>
            <th className="p-4 text-left">Stock</th>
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
              <td className="p-4">
                <div className="flex items-center gap-3">
                  <div className="relative h-12 w-12 overflow-hidden rounded-xl bg-zinc-800">
                    {product.thumbnail ? (
                      <Image
                        src={product.thumbnail}
                        alt={product.name}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs text-zinc-500">
                        No Image
                      </div>
                    )}
                  </div>

                  <div>
                    <p className="font-medium text-white">
                      {product.name}
                    </p>

                    <p className="text-xs text-zinc-500">
                      ID: {product.id.slice(0, 8)}
                    </p>
                  </div>
                </div>
              </td>

              <td className="p-4 text-zinc-300">
                {product.category.name}
              </td>

              <td className="p-4 text-green-400">
                Rp {Number(product.price).toLocaleString("id-ID")}
              </td>

              <td className="p-4 text-zinc-300">
                {product.stock}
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

                  <DeleteProductButton
                    action={deleteProduct.bind(null, product.id)}
                  />
                </div>
              </td>
            </tr>
          ))}

          {products.length === 0 && (
            <tr>
              <td
                colSpan={6}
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
