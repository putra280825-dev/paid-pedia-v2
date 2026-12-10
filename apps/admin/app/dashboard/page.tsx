import Link from "next/link";
import { prisma } from "@paidpedia/database";

export default async function DashboardPage() {
  const [
    totalUsers,
    totalProducts,
    totalCategories,
    totalOrders,
    pendingPayment,
    paidOrders,
    processOrders,
    successOrders,
    failedOrders,
    revenue,
    recentOrders,
  ] = await Promise.all([
    prisma.user.count(),

    prisma.product.count(),

    prisma.category.count(),

    prisma.order.count(),

    prisma.order.count({
      where: {
        payment: {
          is: {
            status: "PENDING",
          },
        },
      },
    }),

    prisma.order.count({
      where: {
        payment: {
          is: {
            status: "PAID",
          },
        },
      },
    }),

    prisma.order.count({
      where: {
        status: "PROCESS",
      },
    }),

    prisma.order.count({
      where: {
        status: "SUCCESS",
      },
    }),

    prisma.order.count({
      where: {
        status: "FAILED",
      },
    }),

    prisma.order.aggregate({
      _sum: {
        total: true,
      },
      where: {
        payment: {
          is: {
            status: "PAID",
          },
        },
      },
    }),

    prisma.order.findMany({
      take: 5,

      orderBy: {
        createdAt: "desc",
      },

      include: {
        user: true,
        payment: true,
      },
    }),
  ]);

  const totalRevenue = Number(revenue._sum.total || 0);

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div>
        <h1 className="text-3xl font-bold text-white">
          Dashboard
        </h1>

        <p className="mt-2 text-zinc-400">
          Ringkasan aktivitas Paid Pedia.
        </p>
      </div>

      {/* MAIN STATS */}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-green-500/20 bg-zinc-900 p-6">
          <p className="text-sm text-zinc-400">
            Total Pendapatan
          </p>

          <h2 className="mt-3 text-3xl font-bold text-green-400">
            Rp {totalRevenue.toLocaleString("id-ID")}
          </h2>

          <p className="mt-2 text-xs text-zinc-500">
            Dari pembayaran yang sudah dikonfirmasi
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
          <p className="text-sm text-zinc-400">
            Total Order
          </p>

          <h2 className="mt-3 text-3xl font-bold text-white">
            {totalOrders}
          </h2>

          <p className="mt-2 text-xs text-zinc-500">
            Semua pesanan customer
          </p>
        </div>

        <div className="rounded-2xl border border-yellow-500/20 bg-zinc-900 p-6">
          <p className="text-sm text-zinc-400">
            Menunggu Pembayaran
          </p>

          <h2 className="mt-3 text-3xl font-bold text-yellow-400">
            {pendingPayment}
          </h2>

          <p className="mt-2 text-xs text-zinc-500">
            Belum dikonfirmasi
          </p>
        </div>

        <div className="rounded-2xl border border-green-500/20 bg-zinc-900 p-6">
          <p className="text-sm text-zinc-400">
            Pembayaran Masuk
          </p>

          <h2 className="mt-3 text-3xl font-bold text-green-400">
            {paidOrders}
          </h2>

          <p className="mt-2 text-xs text-zinc-500">
            Pembayaran sudah dikonfirmasi
          </p>
        </div>
      </div>

      {/* STATUS ORDER */}
      <div>
        <h2 className="mb-4 text-xl font-bold text-white">
          Status Pesanan
        </h2>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-blue-500/20 bg-zinc-900 p-6">
            <p className="text-sm text-zinc-400">
              Sedang Diproses
            </p>

            <h3 className="mt-3 text-4xl font-bold text-blue-400">
              {processOrders}
            </h3>
          </div>

          <div className="rounded-2xl border border-green-500/20 bg-zinc-900 p-6">
            <p className="text-sm text-zinc-400">
              Order Selesai
            </p>

            <h3 className="mt-3 text-4xl font-bold text-green-400">
              {successOrders}
            </h3>
          </div>

          <div className="rounded-2xl border border-red-500/20 bg-zinc-900 p-6">
            <p className="text-sm text-zinc-400">
              Order Gagal
            </p>

            <h3 className="mt-3 text-4xl font-bold text-red-400">
              {failedOrders}
            </h3>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
            <p className="text-sm text-zinc-400">
              Total Customer
            </p>

            <h3 className="mt-3 text-4xl font-bold text-white">
              {totalUsers}
            </h3>
          </div>
        </div>
      </div>

      {/* ORDER TERBARU */}
      <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">
        <div className="flex items-center justify-between border-b border-zinc-800 p-6">
          <div>
            <h2 className="text-xl font-bold text-white">
              Order Terbaru
            </h2>

            <p className="mt-1 text-sm text-zinc-400">
              5 pesanan terbaru dari customer.
            </p>
          </div>

          <Link
            href="/dashboard/orders"
            className="text-sm font-semibold text-yellow-400 hover:text-yellow-300"
          >
            Lihat Semua →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-zinc-800/70 text-zinc-400">
              <tr>
                <th className="p-4 text-left">
                  Invoice
                </th>

                <th className="p-4 text-left">
                  Customer
                </th>

                <th className="p-4 text-left">
                  Total
                </th>

                <th className="p-4 text-left">
                  Pembayaran
                </th>

                <th className="p-4 text-left">
                  Status
                </th>
              </tr>
            </thead>

            <tbody>
              {recentOrders.map((order) => (
                <tr
                  key={order.id}
                  className="border-t border-zinc-800 text-white transition hover:bg-zinc-800/40"
                >
                  <td className="p-4">
                    <Link
                      href={`/dashboard/orders/${order.id}`}
                      className="font-semibold text-yellow-400 hover:text-yellow-300"
                    >
                      {order.invoice}
                    </Link>
                  </td>

                  <td className="p-4">
                    {order.user.name}
                  </td>

                  <td className="p-4 text-green-400">
                    Rp {Number(order.total).toLocaleString("id-ID")}
                  </td>

                  <td className="p-4">
                    <span
                      className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                        order.payment?.status === "PAID"
                          ? "bg-green-500/10 text-green-400"
                          : order.payment?.status === "FAILED"
                            ? "bg-red-500/10 text-red-400"
                            : "bg-yellow-500/10 text-yellow-400"
                      }`}
                    >
                      {order.payment?.status || "BELUM PILIH"}
                    </span>
                  </td>

                  <td className="p-4">
                    <span className="rounded-lg bg-zinc-800 px-3 py-1 text-xs font-semibold text-zinc-300">
                      {order.status}
                    </span>
                  </td>
                </tr>
              ))}

              {recentOrders.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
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

      {/* SYSTEM INFO */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
          <p className="text-sm text-zinc-400">
            Total Produk
          </p>

          <h3 className="mt-3 text-4xl font-bold text-yellow-400">
            {totalProducts}
          </h3>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
          <p className="text-sm text-zinc-400">
            Total Kategori
          </p>

          <h3 className="mt-3 text-4xl font-bold text-white">
            {totalCategories}
          </h3>
        </div>
      </div>
    </div>
  );
}