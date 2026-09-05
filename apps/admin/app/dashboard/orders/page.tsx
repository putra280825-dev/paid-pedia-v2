import Link from "next/link";
import { prisma } from "@paidpedia/database";

export default async function OrdersPage() {
  const orders = await prisma.order.findMany({
    include: {
      user: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">
          Order
        </h1>
      </div>

      <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">
        <table className="w-full text-white">
          <thead className="bg-zinc-800">
            <tr>
              <th className="p-4 text-left">Invoice</th>
              <th className="p-4 text-left">User</th>
              <th className="p-4 text-left">Total</th>
              <th className="p-4 text-left">Status</th>
              <th className="p-4 text-left">Tanggal</th>
              <th className="p-4 text-center">Aksi</th>
            </tr>
          </thead>

          <tbody>
            {orders.map((order) => (
              <tr
                key={order.id}
                className="border-t border-zinc-800 hover:bg-zinc-800/50"
              >
                <td className="p-4 font-medium">
                  {order.invoice}
                </td>

                <td className="p-4">
                  {order.user.name}
                </td>

                <td className="p-4 text-green-400">
                  Rp {Number(order.total).toLocaleString("id-ID")}
                </td>

                <td className="p-4">
                  <span
                    className={
                      order.status === "SUCCESS"
                        ? "rounded bg-green-500/20 px-2 py-1 text-xs text-green-400"
                        : order.status === "PENDING"
                        ? "rounded bg-yellow-500/20 px-2 py-1 text-xs text-yellow-400"
                        : "rounded bg-zinc-700 px-2 py-1 text-xs text-white"
                    }
                  >
                    {order.status}
                  </span>
                </td>

                <td className="p-4 text-zinc-400">
                  {new Date(order.createdAt).toLocaleDateString("id-ID")}
                </td>

                <td className="p-4">
                  <div className="flex justify-center">
                    <Link
                      href={`/dashboard/orders/${order.id}`}
                      className="rounded-lg bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-700"
                    >
                      Detail
                    </Link>
                  </div>
                </td>
              </tr>
            ))}

            {orders.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="p-8 text-center text-zinc-500"
                >
                  Belum ada order.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}