import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@paidpedia/database";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default async function CustomerDetailPage({
  params,
}: Props) {
  const { id } = await params;

  const customer = await prisma.user.findFirst({
    where: {
      id,

      role: {
        name: "CUSTOMER",
      },
    },

    include: {
      orders: {
        include: {
          payment: true,

          items: {
            include: {
              product: true,
            },
          },
        },

        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });

  if (!customer) {
    notFound();
  }

  const totalOrders = customer.orders.length;

  const paidOrders = customer.orders.filter(
    (order) => order.payment?.status === "PAID"
  );

  const totalBelanja = paidOrders.reduce(
    (total, order) =>
      total + Number(order.total),
    0
  );

  const successOrders = customer.orders.filter(
    (order) => order.status === "SUCCESS"
  ).length;

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

        <div>
          <Link
            href="/dashboard/customers"
            className="text-sm text-yellow-400 hover:text-yellow-300"
          >
            ← Kembali ke Customer
          </Link>

          <h1 className="mt-3 text-3xl font-bold text-white">
            Detail Customer
          </h1>

          <p className="mt-2 text-zinc-400">
            Informasi dan riwayat pesanan customer.
          </p>
        </div>

      </div>

      {/* CUSTOMER INFO */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">

        <h2 className="text-xl font-bold text-white">
          Informasi Customer
        </h2>

        <div className="mt-6 grid gap-6 md:grid-cols-2">

          <div>
            <p className="text-sm text-zinc-400">
              Nama
            </p>

            <p className="mt-1 text-lg font-semibold text-white">
              {customer.name}
            </p>
          </div>

          <div>
            <p className="text-sm text-zinc-400">
              Email
            </p>

            <p className="mt-1 text-lg font-semibold text-white">
              {customer.email}
            </p>
          </div>

          <div>
            <p className="text-sm text-zinc-400">
              Bergabung Sejak
            </p>

            <p className="mt-1 font-semibold text-white">
              {new Date(
                customer.createdAt
              ).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>

        </div>

      </div>

      {/* STATISTIK */}
      <div className="grid gap-6 md:grid-cols-3">

        <div className="rounded-2xl border border-blue-500/20 bg-zinc-900 p-6">

          <p className="text-sm text-zinc-400">
            Total Order
          </p>

          <h2 className="mt-3 text-4xl font-bold text-blue-400">
            {totalOrders}
          </h2>

        </div>

        <div className="rounded-2xl border border-green-500/20 bg-zinc-900 p-6">

          <p className="text-sm text-zinc-400">
            Total Belanja
          </p>

          <h2 className="mt-3 text-2xl font-bold text-green-400">
            Rp {totalBelanja.toLocaleString("id-ID")}
          </h2>

        </div>

        <div className="rounded-2xl border border-yellow-500/20 bg-zinc-900 p-6">

          <p className="text-sm text-zinc-400">
            Order Selesai
          </p>

          <h2 className="mt-3 text-4xl font-bold text-yellow-400">
            {successOrders}
          </h2>

        </div>

      </div>

      {/* RIWAYAT ORDER */}
      <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">

        <div className="border-b border-zinc-800 p-6">

          <h2 className="text-xl font-bold text-white">
            Riwayat Order
          </h2>

          <p className="mt-1 text-sm text-zinc-400">
            Semua pesanan yang pernah dibuat customer.
          </p>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-white">

            <thead className="bg-zinc-800">

              <tr>

                <th className="p-4 text-left">
                  Invoice
                </th>

                <th className="p-4 text-left">
                  Total
                </th>

                <th className="p-4 text-left">
                  Pembayaran
                </th>

                <th className="p-4 text-left">
                  Status Order
                </th>

                <th className="p-4 text-left">
                  Tanggal
                </th>

                <th className="p-4 text-center">
                  Aksi
                </th>

              </tr>

            </thead>

            <tbody>

              {customer.orders.map((order) => (

                <tr
                  key={order.id}
                  className="border-t border-zinc-800 hover:bg-zinc-800/50"
                >

                  <td className="p-4 font-semibold">
                    {order.invoice}
                  </td>

                  <td className="p-4 font-semibold text-green-400">
                    Rp{" "}
                    {Number(order.total).toLocaleString(
                      "id-ID"
                    )}
                  </td>

                  <td className="p-4">

                    <span
                      className={
                        order.payment?.status === "PAID"
                          ? "rounded-lg bg-green-500/10 px-3 py-1 text-xs font-semibold text-green-400"
                          : order.payment?.status === "FAILED"
                          ? "rounded-lg bg-red-500/10 px-3 py-1 text-xs font-semibold text-red-400"
                          : "rounded-lg bg-yellow-500/10 px-3 py-1 text-xs font-semibold text-yellow-400"
                      }
                    >
                      {order.payment?.status ||
                        "BELUM MEMILIH"}
                    </span>

                  </td>

                  <td className="p-4">

                    <span
                      className={
                        order.status === "SUCCESS"
                          ? "rounded-lg bg-green-500/10 px-3 py-1 text-xs font-semibold text-green-400"
                          : order.status === "FAILED"
                          ? "rounded-lg bg-red-500/10 px-3 py-1 text-xs font-semibold text-red-400"
                          : order.status === "PROCESS"
                          ? "rounded-lg bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-400"
                          : "rounded-lg bg-yellow-500/10 px-3 py-1 text-xs font-semibold text-yellow-400"
                      }
                    >
                      {order.status}
                    </span>

                  </td>

                  <td className="p-4 text-sm text-zinc-400">
                    {new Date(
                      order.createdAt
                    ).toLocaleDateString("id-ID")}
                  </td>

                  <td className="p-4">

                    <div className="flex justify-center">

                      <Link
                        href={`/dashboard/orders/${order.id}`}
                        className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-500"
                      >
                        Lihat Order
                      </Link>

                    </div>

                  </td>

                </tr>

              ))}

              {customer.orders.length === 0 && (

                <tr>

                  <td
                    colSpan={6}
                    className="p-10 text-center text-zinc-500"
                  >
                    Customer ini belum pernah membuat order.
                  </td>

                </tr>

              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
}