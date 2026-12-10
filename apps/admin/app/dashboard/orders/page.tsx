import Link from "next/link";
import { prisma } from "@paidpedia/database";

type Props = {
  searchParams: Promise<{
    search?: string;
    status?: string;
    payment?: string;
  }>;
};

const validOrderStatuses = [
  "PENDING",
  "PAID",
  "PROCESS",
  "SUCCESS",
  "FAILED",
  "CANCELED",
] as const;

const validPaymentStatuses = [
  "PENDING",
  "PAID",
  "FAILED",
  "EXPIRED",
] as const;

export default async function OrdersPage({
  searchParams,
}: Props) {
  const {
    search = "",
    status = "",
    payment = "",
  } = await searchParams;

  const normalizedSearch = search.trim();

  const validStatus = validOrderStatuses.includes(
    status as (typeof validOrderStatuses)[number]
  )
    ? (status as (typeof validOrderStatuses)[number])
    : "";

  const validPayment = validPaymentStatuses.includes(
    payment as (typeof validPaymentStatuses)[number]
  )
    ? (payment as (typeof validPaymentStatuses)[number])
    : "";

  const orders = await prisma.order.findMany({
    where: {
      AND: [
        normalizedSearch
          ? {
              OR: [
                {
                  invoice: {
                    contains: normalizedSearch,
                    mode: "insensitive",
                  },
                },
                {
                  user: {
                    name: {
                      contains: normalizedSearch,
                      mode: "insensitive",
                    },
                  },
                },
                {
                  user: {
                    email: {
                      contains: normalizedSearch,
                      mode: "insensitive",
                    },
                  },
                },
              ],
            }
          : {},

        validStatus
          ? {
              status: validStatus,
            }
          : {},

        validPayment
          ? {
              payment: {
                is: {
                  status: validPayment,
                },
              },
            }
          : {},
      ],
    },

    include: {
      user: true,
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
  });

  const getOrderStatusStyle = (orderStatus: string) => {
    switch (orderStatus) {
      case "SUCCESS":
        return "bg-green-500/20 text-green-400";

      case "PROCESS":
        return "bg-blue-500/20 text-blue-400";

      case "PAID":
        return "bg-emerald-500/20 text-emerald-400";

      case "FAILED":
      case "CANCELED":
        return "bg-red-500/20 text-red-400";

      case "PENDING":
      default:
        return "bg-yellow-500/20 text-yellow-400";
    }
  };

  const getPaymentStatusStyle = (paymentStatus?: string) => {
    switch (paymentStatus) {
      case "PAID":
        return "bg-green-500/20 text-green-400";

      case "FAILED":
      case "EXPIRED":
        return "bg-red-500/20 text-red-400";

      case "PENDING":
        return "bg-yellow-500/20 text-yellow-400";

      default:
        return "bg-zinc-700 text-zinc-300";
    }
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div>
        <h1 className="text-3xl font-bold text-white">
          Order
        </h1>

        <p className="mt-2 text-zinc-400">
          Kelola semua pesanan customer Paid Pedia.
        </p>
      </div>

      {/* SEARCH & FILTER */}
      <form
        method="GET"
        className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5"
      >
        <div className="grid gap-4 lg:grid-cols-4">
          {/* SEARCH */}
          <div className="lg:col-span-2">
            <label className="mb-2 block text-sm text-zinc-400">
              Cari Order
            </label>

            <input
              type="text"
              name="search"
              defaultValue={search}
              placeholder="Invoice, nama atau email customer..."
              className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3 text-white outline-none placeholder:text-zinc-500 focus:border-yellow-400"
            />
          </div>

          {/* STATUS ORDER */}
          <div>
            <label className="mb-2 block text-sm text-zinc-400">
              Status Order
            </label>

            <select
              name="status"
              defaultValue={validStatus}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3 text-white outline-none focus:border-yellow-400"
            >
              <option value="">
                Semua Status
              </option>

              <option value="PENDING">
                PENDING
              </option>

              <option value="PAID">
                PAID
              </option>

              <option value="PROCESS">
                PROCESS
              </option>

              <option value="SUCCESS">
                SUCCESS
              </option>

              <option value="FAILED">
                FAILED
              </option>

              <option value="CANCELED">
                CANCELED
              </option>
            </select>
          </div>

          {/* STATUS PAYMENT */}
          <div>
            <label className="mb-2 block text-sm text-zinc-400">
              Status Pembayaran
            </label>

            <select
              name="payment"
              defaultValue={validPayment}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3 text-white outline-none focus:border-yellow-400"
            >
              <option value="">
                Semua Pembayaran
              </option>

              <option value="PENDING">
                PENDING
              </option>

              <option value="PAID">
                PAID
              </option>

              <option value="FAILED">
                FAILED
              </option>

              <option value="EXPIRED">
                EXPIRED
              </option>
            </select>
          </div>
        </div>

        {/* BUTTON */}
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="submit"
            className="rounded-xl bg-yellow-400 px-5 py-3 font-bold text-black transition hover:bg-yellow-300"
          >
            Cari & Filter
          </button>

          <Link
            href="/dashboard/orders"
            className="rounded-xl border border-zinc-700 px-5 py-3 font-semibold text-zinc-300 transition hover:bg-zinc-800"
          >
            Reset
          </Link>
        </div>
      </form>

      {/* TOTAL HASIL */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-zinc-400">
          Menampilkan{" "}
          <span className="font-semibold text-white">
            {orders.length}
          </span>{" "}
          order
        </p>
      </div>

      {/* TABLE */}
      <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">
        <div className="overflow-x-auto">
          <table className="w-full text-white">
            <thead className="bg-zinc-800">
              <tr>
                <th className="p-4 text-left">
                  Invoice
                </th>

                <th className="p-4 text-left">
                  Customer
                </th>

                <th className="p-4 text-left">
                  Produk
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
              {orders.map((order) => {
                const subtotal =
                  order.subtotal !== null
                    ? Number(order.subtotal)
                    : order.items.reduce(
                        (sum, item) =>
                          sum + Number(item.price) * item.qty,
                        0
                      );

                const discount = Number(order.discount);

                return (
                  <tr
                    key={order.id}
                    className="border-t border-zinc-800 transition hover:bg-zinc-800/50"
                  >
                    {/* INVOICE */}
                    <td className="p-4">
                      <p className="font-medium">
                        {order.invoice}
                      </p>

                      {order.voucherCode && (
                        <p className="mt-1 text-xs text-yellow-400">
                          Voucher: {order.voucherCode}
                        </p>
                      )}
                    </td>

                    {/* CUSTOMER */}
                    <td className="p-4">
                      <p>
                        {order.user.name}
                      </p>

                      <p className="mt-1 text-xs text-zinc-500">
                        {order.user.email}
                      </p>
                    </td>

                    {/* PRODUK */}
                    <td className="p-4">
                      <div className="max-w-xs space-y-1">
                        {order.items.map((item) => (
                          <div
                            key={item.id}
                            className="text-sm"
                          >
                            <span className="text-zinc-200">
                              {item.product.name}
                            </span>

                            <span className="ml-2 text-zinc-500">
                              x{item.qty}
                            </span>
                          </div>
                        ))}
                      </div>
                    </td>

                    {/* TOTAL */}
                    <td className="p-4">
                      <p className="font-semibold text-green-400">
                        Rp{" "}
                        {Number(order.total).toLocaleString(
                          "id-ID"
                        )}
                      </p>

                      {discount > 0 && (
                        <div className="mt-1 text-xs text-zinc-500">
                          <p>
                            Subtotal: Rp{" "}
                            {subtotal.toLocaleString("id-ID")}
                          </p>

                          <p className="text-red-400">
                            Diskon: -Rp{" "}
                            {discount.toLocaleString("id-ID")}
                          </p>
                        </div>
                      )}
                    </td>

                    {/* PAYMENT */}
                    <td className="p-4">
                      <span
                        className={`rounded-lg px-3 py-1 text-xs font-semibold ${getPaymentStatusStyle(
                          order.payment?.status
                        )}`}
                      >
                        {order.payment?.status || "BELUM PILIH"}
                      </span>

                      {order.payment?.provider && (
                        <p className="mt-2 text-xs uppercase text-zinc-500">
                          {order.payment.provider}
                        </p>
                      )}
                    </td>

                    {/* ORDER STATUS */}
                    <td className="p-4">
                      <span
                        className={`rounded-lg px-3 py-1 text-xs font-semibold ${getOrderStatusStyle(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>
                    </td>

                    {/* TANGGAL */}
                    <td className="p-4 text-sm text-zinc-400">
                      {new Date(
                        order.createdAt
                      ).toLocaleDateString("id-ID", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>

                    {/* AKSI */}
                    <td className="p-4">
                      <div className="flex justify-center">
                        <Link
                          href={`/dashboard/orders/${order.id}`}
                          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
                        >
                          Detail
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {orders.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="p-10 text-center text-zinc-500"
                  >
                    Order tidak ditemukan.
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