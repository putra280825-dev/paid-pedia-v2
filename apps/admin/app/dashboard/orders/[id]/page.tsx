import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@paidpedia/database";
import { updateOrderStatus } from "../actions/updateOrderStatus";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

const orderStatuses = [
  "PENDING",
  "PAID",
  "PROCESS",
  "SUCCESS",
  "FAILED",
  "CANCELED",
] as const;

const paymentStatuses = [
  "PENDING",
  "PAID",
  "FAILED",
  "EXPIRED",
] as const;

export default async function OrderDetailPage({
  params,
}: Props) {
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: {
      id,
    },
    include: {
      user: true,
      items: {
        include: {
          product: {
            include: {
              category: true,
              productType: true,
            },
          },
        },
      },
      payment: true,
    },
  });


  if (!order) {
    notFound();
  }

  const isTerminal =
    order.status === "FAILED" ||
    order.status === "CANCELED";

  const isPaymentPaid =
    order.payment?.status === "PAID";

  const subtotal =
    order.subtotal !== null
      ? Number(order.subtotal)
      : Number(order.total) + Number(order.discount);

  const discount = Number(order.discount);
  const total = Number(order.total);

  const hasOrderData = Boolean(
    order.whatsapp ||
      order.gameUserId ||
      order.gameServerId ||
      order.loginVia ||
      order.accountIdentifier ||
      order.accountPassword ||
      order.requestHero ||
      order.targetAccount ||
      order.customerNote
  );

  return (
    <main className="min-h-screen bg-zinc-950 p-6 text-white">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6">
          <Link
            href="/dashboard/orders"
            className="text-sm text-zinc-400 transition hover:text-white"
          >
            ← Kembali ke Orders
          </Link>

          <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="text-3xl font-bold">
                Detail Order
              </h1>

              <p className="mt-1 text-sm text-zinc-500">
                {order.invoice}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <span className="rounded-full border border-zinc-700 bg-zinc-900 px-3 py-1 text-xs font-semibold">
                Order: {order.status}
              </span>

              <span className="rounded-full border border-zinc-700 bg-zinc-900 px-3 py-1 text-xs font-semibold">
                Payment:{" "}
                {order.payment?.status ?? "BELUM ADA"}
              </span>
            </div>
          </div>
        </div>

        {isTerminal && (
          <div className="mb-6 rounded-2xl border border-red-500/20 bg-red-500/5 p-5">
            <p className="font-semibold text-red-400">
              Order sudah final
            </p>

            <p className="mt-1 text-sm text-zinc-400">
              Order {order.status} tidak dapat diaktifkan
              kembali karena stok sudah dikembalikan dan
              dicatat pada order.
            </p>

            {order.stockRestoredAt && (
              <p className="mt-2 text-xs text-zinc-500">
                Stock dikembalikan pada{" "}
                {order.stockRestoredAt.toLocaleString(
                  "id-ID"
                )}
              </p>
            )}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-3">
          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 lg:col-span-2">
            <h2 className="text-lg font-bold">
              Informasi Customer
            </h2>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-zinc-500">
                  Nama
                </p>

                <p className="mt-1 font-medium">
                  {order.user.name}
                </p>
              </div>

              <div>
                <p className="text-xs text-zinc-500">
                  Email
                </p>

                <p className="mt-1 break-all font-medium">
                  {order.user.email}
                </p>
              </div>

              <div>
                <p className="text-xs text-zinc-500">
                  Invoice
                </p>

                <p className="mt-1 break-all font-medium">
                  {order.invoice}
                </p>
              </div>

              <div>
                <p className="text-xs text-zinc-500">
                  Dibuat
                </p>

                <p className="mt-1 font-medium">
                  {order.createdAt.toLocaleString(
                    "id-ID"
                  )}
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
            <h2 className="text-lg font-bold">
              Ringkasan Pembayaran
            </h2>

            <div className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-zinc-500">
                  Subtotal
                </span>

                <span>
                  Rp {subtotal.toLocaleString("id-ID")}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-zinc-500">
                  Diskon
                </span>

                <span className="text-green-400">
                  -Rp {discount.toLocaleString("id-ID")}
                </span>
              </div>

              {order.voucherCode && (
                <div className="flex justify-between gap-4">
                  <span className="text-zinc-500">
                    Voucher
                  </span>

                  <span className="font-semibold">
                    {order.voucherCode}
                  </span>
                </div>
              )}

              <div className="border-t border-zinc-800 pt-3">
                <div className="flex justify-between gap-4">
                  <span className="font-semibold">
                    Total
                  </span>

                  <span className="text-lg font-bold text-yellow-400">
                    Rp {total.toLocaleString("id-ID")}
                  </span>
                </div>
              </div>
            </div>
          </section>
        </div>

        {hasOrderData && (
          <section className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
            <h2 className="text-lg font-bold">
              Data Akun & Kontak
            </h2>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {order.whatsapp && (
                <div>
                  <p className="text-xs text-zinc-500">
                    WhatsApp
                  </p>

                  <a
                    href={"https://wa.me/" + order.whatsapp.replace(/\D/g, "").replace(/^0/, "62")}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 block font-medium text-emerald-400 hover:underline"
                  >
                    {order.whatsapp}
                  </a>
                </div>
              )}

              {order.gameUserId && (
                <div>
                  <p className="text-xs text-zinc-500">
                    User ID Game
                  </p>

                  <p className="mt-1 font-medium">
                    {order.gameUserId}
                  </p>
                </div>
              )}

              {order.gameServerId && (
                <div>
                  <p className="text-xs text-zinc-500">
                    Server ID
                  </p>

                  <p className="mt-1 font-medium">
                    {order.gameServerId}
                  </p>
                </div>
              )}

              {order.startRank && (
                <div>
                  <p className="text-xs text-zinc-500">
                    Rank Awal
                  </p>

                  <p className="mt-1 font-medium">
                    {order.startRank}
                  </p>
                </div>
              )}

              {order.targetRank && (
                <div>
                  <p className="text-xs text-zinc-500">
                    Rank Tujuan
                  </p>

                  <p className="mt-1 font-medium">
                    {order.targetRank}
                  </p>
                </div>
              )}

              {order.loginVia && (
                <div>
                  <p className="text-xs text-zinc-500">
                    Login Via
                  </p>

                  <p className="mt-1 font-medium">
                    {order.loginVia}
                  </p>
                </div>
              )}

              {order.accountIdentifier && (
                <div>
                  <p className="text-xs text-zinc-500">
                    Email / ID Akun
                  </p>

                  <p className="mt-1 break-all font-medium">
                    {order.accountIdentifier}
                  </p>
                </div>
              )}

              {order.accountPassword && (
                <div>
                  <p className="text-xs text-zinc-500">
                    Password Akun
                  </p>

                  <p className="mt-1 font-medium">
                    {order.accountPassword}
                  </p>
                </div>
              )}

              {order.requestHero && (
                <div>
                  <p className="text-xs text-zinc-500">
                    Request Hero
                  </p>

                  <p className="mt-1 font-medium">
                    {order.requestHero}
                  </p>
                </div>
              )}

              {order.targetAccount && (
                <div>
                  <p className="text-xs text-zinc-500">
                    Target Sosmed
                  </p>

                  <p className="mt-1 break-all font-medium">
                    {order.targetAccount}
                  </p>
                </div>
              )}

              {order.customerNote && (
                <div className="sm:col-span-2">
                  <p className="text-xs text-zinc-500">
                    Catatan Pembeli
                  </p>

                  <p className="mt-1 font-medium">
                    {order.customerNote}
                  </p>
                </div>
              )}

            </div>
          </section>
        )}

        <section className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
          <h2 className="text-lg font-bold">
            Produk
          </h2>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-500">
                  <th className="px-4 py-3 font-medium">
                    Produk
                  </th>

                  <th className="px-4 py-3 font-medium">
                    Kategori
                  </th>

                  <th className="px-4 py-3 font-medium">
                    Jenis
                  </th>

                  <th className="px-4 py-3 text-center font-medium">
                    Qty
                  </th>

                  <th className="px-4 py-3 text-right font-medium">
                    Harga
                  </th>

                  <th className="px-4 py-3 text-right font-medium">
                    Total
                  </th>
                </tr>
              </thead>

              <tbody>
                {order.items.map((item) => {
                  const itemPrice = Number(item.price);
                  const itemTotal =
                    itemPrice * item.qty;

                  return (
                    <tr
                      key={item.id}
                      className="border-b border-zinc-800/70 last:border-0"
                    >
                      <td className="px-4 py-4 font-medium">
                        {item.product.name}
                      </td>

                      <td className="px-4 py-4 text-zinc-400">
                        {item.product.category.name}
                      </td>

                      <td className="px-4 py-4 text-zinc-400">
                        {item.product.productType?.name ??
                          "-"}
                      </td>

                      <td className="px-4 py-4 text-center">
                        {item.qty}
                      </td>

                      <td className="px-4 py-4 text-right">
                        Rp{" "}
                        {itemPrice.toLocaleString(
                          "id-ID"
                        )}
                      </td>

                      <td className="px-4 py-4 text-right font-semibold">
                        Rp{" "}
                        {itemTotal.toLocaleString(
                          "id-ID"
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {order.items.length === 0 && (
            <p className="mt-5 text-sm text-zinc-500">
              Belum ada item.
            </p>
          )}
        </section>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
            <h2 className="text-lg font-bold">
              Informasi Payment
            </h2>

            {order.payment ? (
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-zinc-500">
                    Provider
                  </p>

                  <p className="mt-1 font-semibold">
                    {order.payment.provider}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-zinc-500">
                    Status
                  </p>

                  <p className="mt-1 font-semibold">
                    {order.payment.status}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-zinc-500">
                    Amount
                  </p>

                  <p className="mt-1 font-semibold">
                    Rp{" "}
                    {Number(
                      order.payment.amount
                    ).toLocaleString("id-ID")}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-zinc-500">
                    Reference
                  </p>

                  <p className="mt-1 break-all font-semibold">
                    {order.payment.reference ?? "-"}
                  </p>
                </div>
              </div>
            ) : (
              <p className="mt-5 text-sm text-zinc-500">
                Customer belum memilih metode pembayaran.
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
            <h2 className="text-lg font-bold">
              Update Status
            </h2>

            <form
              action={updateOrderStatus}
              className="mt-5 space-y-5"
            >
              <input
                type="hidden"
                name="id"
                value={order.id}
              />

              {!order.payment && (
                <input
                  type="hidden"
                  name="paymentStatus"
                  value="PENDING"
                />
              )}

              {isPaymentPaid && (
                <input
                  type="hidden"
                  name="paymentStatus"
                  value="PAID"
                />
              )}

              <div>
                <label
                  htmlFor="status"
                  className="mb-2 block text-sm font-medium"
                >
                  Status Order
                </label>

                <select
                  id="status"
                  name="status"
                  defaultValue={order.status}
                  disabled={isTerminal}
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none transition focus:border-yellow-400 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {orderStatuses.map((status) => (
                    <option
                      key={status}
                      value={status}
                    >
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="paymentStatusSelect"
                  className="mb-2 block text-sm font-medium"
                >
                  Status Payment
                </label>

                {order.payment ? (
                  <>
                    <select
                      id="paymentStatusSelect"
                      name={
                        isPaymentPaid
                          ? undefined
                          : "paymentStatus"
                      }
                      defaultValue={order.payment.status}
                      disabled={
                        isTerminal || isPaymentPaid
                      }
                      className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none transition focus:border-yellow-400 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {paymentStatuses.map((status) => (
                        <option
                          key={status}
                          value={status}
                        >
                          {status}
                        </option>
                      ))}
                    </select>

                    {isPaymentPaid && (
                      <p className="mt-2 text-xs text-emerald-400">
                        Pembayaran sudah PAID. Status
                        pembayaran dikunci; ubah status
                        order pada pilihan di atas.
                      </p>
                    )}
                  </>
                ) : (
                  <div className="rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-zinc-500">
                    Belum ada payment
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={isTerminal}
                className="w-full rounded-xl bg-yellow-400 px-5 py-3 font-bold text-black transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {isTerminal
                  ? "Order Sudah Final"
                  : "Update Status"}
              </button>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}