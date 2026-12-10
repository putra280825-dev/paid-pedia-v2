import Link from "next/link";
import { prisma } from "@paidpedia/database";
import { notFound } from "next/navigation";
import AnimatedCard from "@/components/AnimatedCard";
import PageShell from "@/components/PageShell";
import SiteNavbar from "@/components/SiteNavbar";
import OrderStatusAutoRefresh from "@/components/OrderStatusAutoRefresh";

type Props = {
  params: Promise<{
    invoice: string;
  }>;
};

const statusConfig = {
  PENDING: {
    title: "Menunggu Pembayaran",
    description:
      "Silakan lakukan pembayaran untuk melanjutkan pesanan.",
    className:
      "border-yellow-400/20 bg-yellow-400/5 text-yellow-400",
  },

  PAID: {
    title: "Pembayaran Berhasil",
    description:
      "Pembayaran sudah diterima dan pesanan akan segera diproses.",
    className:
      "border-green-400/20 bg-green-400/5 text-green-400",
  },

  PROCESS: {
    title: "Pesanan Sedang Diproses",
    description:
      "Pembayaran sudah dikonfirmasi. Pesanan kamu sedang diproses.",
    className:
      "border-blue-400/20 bg-blue-400/5 text-blue-400",
  },

  SUCCESS: {
    title: "Pesanan Selesai",
    description:
      "Pesanan kamu sudah selesai. Terima kasih sudah menggunakan Paid Pedia!",
    className:
      "border-green-400/20 bg-green-400/5 text-green-400",
  },

  FAILED: {
    title: "Pesanan Gagal",
    description:
      "Pesanan tidak dapat diproses. Silakan hubungi admin.",
    className:
      "border-red-400/20 bg-red-400/5 text-red-400",
  },

  CANCELED: {
    title: "Pesanan Dibatalkan",
    description:
      "Pesanan ini telah dibatalkan.",
    className:
      "border-red-400/20 bg-red-400/5 text-red-400",
  },
} as const;

const paymentStatusConfig = {
  PENDING: {
    label: "PENDING",
    className: "bg-yellow-400/10 text-yellow-400",
  },

  PAID: {
    label: "PAID",
    className: "bg-green-400/10 text-green-400",
  },

  FAILED: {
    label: "FAILED",
    className: "bg-red-400/10 text-red-400",
  },

  EXPIRED: {
    label: "EXPIRED",
    className: "bg-red-400/10 text-red-400",
  },
} as const;

export default async function OrderPage({
  params,
}: Props) {
  const { invoice } = await params;

  const [order, settings] = await Promise.all([
    prisma.order.findUnique({
      where: {
        invoice,
      },

      include: {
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

        user: true,
        payment: true,
      },
    }),

    prisma.paymentSetting.findFirst({
      select: {
        siteName: true,
        adminWhatsApp: true,
      },
    }),
  ]);

  if (!order) {
    notFound();
  }

  const siteName =
    settings?.siteName?.trim() || "PAID PEDIA";

  const paymentStatus =
    order.payment?.status || "PENDING";

    const adminWhatsApp = (settings?.adminWhatsApp || "").replace(/\D/g, "");

    const needsAdminContact = order.items.some((item) => {
      const mode = item.product.category.orderFormType;
      return mode === "JOKI" || mode === "ACCOUNT";
    });

    const waText = encodeURIComponent(
      `Halo Admin ${siteName}, saya sudah menyelesaikan pembayaran pesanan ${order.invoice}. Mohon info untuk proses pengerjaan selanjutnya ya. Terima kasih.`
    );

    const waLink = adminWhatsApp
      ? `https://wa.me/${adminWhatsApp}?text=${waText}`
      : "";

    const showWaButton =
      paymentStatus === "PAID" && needsAdminContact && waLink !== "";

  const currentStatus =
    statusConfig[
      order.status as keyof typeof statusConfig
    ] || statusConfig.PENDING;

  const currentPaymentStatus =
    paymentStatusConfig[
      paymentStatus as keyof typeof paymentStatusConfig
    ] || paymentStatusConfig.PENDING;

  const subtotal =
    order.subtotal !== null
      ? Number(order.subtotal)
      : order.items.reduce(
          (total, item) =>
            total + Number(item.price) * item.qty,
          0
        );

  const discount = Number(order.discount);
  const total = Number(order.total);

  const canPay =
    order.status === "PENDING" &&
    paymentStatus !== "PAID";

  return (
    <PageShell>
      <SiteNavbar siteName={siteName} />
      <OrderStatusAutoRefresh invoice={order.invoice} initialOrderStatus={String(order.status)} initialPaymentStatus={paymentStatus} />

      <section className="mx-auto max-w-4xl px-6 py-12">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-yellow-400">
            DETAIL PESANAN
          </p>

          <h1 className="mt-2 text-3xl font-black">
            {order.invoice}
          </h1>

          <p className="mt-2 text-sm text-zinc-500">
            {new Date(order.createdAt).toLocaleString(
              "id-ID",
              {
                dateStyle: "long",
                timeStyle: "short",
              }
            )}
          </p>
        </div>

        {/* STATUS */}
        <div
          className={`rounded-2xl border p-6 ${currentStatus.className}`}
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide">
                Status Pesanan
              </p>

              <h2 className="mt-2 text-2xl font-black">
                {currentStatus.title}
              </h2>

              <p className="mt-2 text-sm opacity-80">
                {currentStatus.description}
              </p>
            </div>

            <div className="rounded-xl border border-current/20 px-4 py-3 text-center">
              <p className="text-xs opacity-70">
                STATUS
              </p>

              <p className="mt-1 font-bold">
                {order.status}
              </p>
            </div>
          </div>
        </div>

        {/* CUSTOMER */}
        <AnimatedCard className="mt-6">
          <div className="p-6">
            <h2 className="text-lg font-bold">
              Data Customer
            </h2>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <p className="text-sm text-zinc-500">
                  Nama
                </p>

                <p className="mt-1 font-semibold">
                  {order.user.name}
                </p>
              </div>

              <div>
                <p className="text-sm text-zinc-500">
                  Email
                </p>

                <p className="mt-1 break-all font-semibold">
                  {order.user.email}
                </p>
              </div>
            </div>
          </div>
        </AnimatedCard>

        {/* PRODUCTS */}
        <AnimatedCard className="mt-6">
          <div className="p-6">
            <h2 className="text-lg font-bold">
              Detail Produk
            </h2>

            <div className="mt-5 space-y-3">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 transition-all duration-300 hover:border-zinc-700"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-semibold">
                        {item.product.name}
                      </p>

                      <div className="mt-2 flex flex-wrap gap-2">
                        <span className="rounded-lg bg-zinc-800 px-2.5 py-1 text-xs text-zinc-400">
                          {item.product.category.name}
                        </span>

                        {item.product.productType && (
                          <span className="rounded-lg bg-zinc-800 px-2.5 py-1 text-xs text-zinc-400">
                            {item.product.productType.name}
                          </span>
                        )}
                      </div>

                      <p className="mt-3 text-sm text-zinc-500">
                        Rp{" "}
                        {Number(item.price).toLocaleString(
                          "id-ID"
                        )}{" "}
                        × {item.qty}
                      </p>
                    </div>

                    <p className="text-lg font-bold text-green-400">
                      Rp{" "}
                      {(
                        Number(item.price) * item.qty
                      ).toLocaleString("id-ID")}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </AnimatedCard>

        {/* PAYMENT SUMMARY */}
        <AnimatedCard className="mt-6">
          <div className="p-6">
            <h2 className="text-lg font-bold">
              Ringkasan Pembayaran
            </h2>

            <div className="mt-5 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <span className="text-zinc-400">
                  Subtotal
                </span>

                <span className="font-semibold">
                  Rp{" "}
                  {subtotal.toLocaleString("id-ID")}
                </span>
              </div>

              {order.voucherCode && (
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-zinc-400">
                      Voucher
                    </p>

                    <p className="mt-1 text-xs font-semibold text-yellow-400">
                      {order.voucherCode}
                    </p>
                  </div>

                  <span className="font-semibold text-red-400">
                    -Rp{" "}
                    {discount.toLocaleString("id-ID")}
                  </span>
                </div>
              )}

              {!order.voucherCode && discount > 0 && (
                <div className="flex items-center justify-between gap-4">
                  <span className="text-zinc-400">
                    Diskon
                  </span>

                  <span className="font-semibold text-red-400">
                    -Rp{" "}
                    {discount.toLocaleString("id-ID")}
                  </span>
                </div>
              )}

              <div className="border-t border-zinc-800 pt-4">
                <div className="flex items-center justify-between gap-4">
                  <span className="font-semibold text-zinc-300">
                    Total Pembayaran
                  </span>

                  <span className="text-2xl font-black text-green-400">
                    Rp{" "}
                    {total.toLocaleString("id-ID")}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </AnimatedCard>

        {/* PAYMENT STATUS */}
        <AnimatedCard className="mt-6">
          <div className="p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-zinc-500">
                  Status Pembayaran
                </p>

                <span
                  className={`mt-2 inline-block rounded-lg px-3 py-1 text-sm font-bold ${currentPaymentStatus.className}`}
                >
                  {currentPaymentStatus.label}
                </span>
              </div>

              {order.payment?.provider && (
                <div className="sm:text-right">
                  <p className="text-sm text-zinc-500">
                    Metode Pembayaran
                  </p>

                  <p className="mt-1 font-bold uppercase">
                    {order.payment.provider}
                  </p>
                </div>
              )}
            </div>

            {order.payment?.reference && (
              <div className="mt-5 border-t border-zinc-800 pt-5">
                <p className="text-sm text-zinc-500">
                  Referensi Pembayaran
                </p>

                <p className="mt-1 break-all text-sm font-semibold">
                  {order.payment.reference}
                </p>
              </div>
            )}
          </div>
        </AnimatedCard>

        {/* PAYMENT */}
        {canPay && (
          <div className="mt-6">
            <Link
              href={`/orders/${order.invoice}/payment`}
              className="group relative block overflow-hidden rounded-xl bg-yellow-400 px-5 py-4 text-center font-bold text-black transition-all duration-300 hover:-translate-y-0.5 hover:bg-yellow-300 hover:shadow-[0_10px_35px_rgba(250,204,21,0.2)]"
            >
              <span className="relative z-10">
                Bayar Sekarang
              </span>

              <span
                aria-hidden="true"
                className="absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/40 blur-md transition-transform duration-700 group-hover:translate-x-[500%]"
              />
            </Link>
          </div>
        )}

        {/* WAITING */}
        {order.status === "PENDING" &&
          paymentStatus === "PENDING" &&
          order.payment && (
            <AnimatedCard className="mt-6 border-yellow-400/20">
              <div className="p-5 text-center">
                <p className="font-bold text-yellow-400">
                  Menunggu Konfirmasi Pembayaran
                </p>

                <p className="mt-2 text-sm text-zinc-400">
                  Silakan lakukan pembayaran sesuai metode yang
                  dipilih. Admin akan mengonfirmasi pembayaran kamu.
                </p>
              </div>
            </AnimatedCard>
          )}

        {/* PAID */}
        {paymentStatus === "PAID" && (
          <AnimatedCard className="mt-6 border-green-400/20">
            <div className="p-5 text-center">
              <p className="font-bold text-green-400">
                ✓ Pembayaran Berhasil
              </p>

              <p className="mt-2 text-sm text-zinc-400">
                Pembayaran kamu sudah berhasil diterima.
              </p>

              {showWaButton && (
                <>
                  <p className="mt-3 text-sm text-zinc-400">
                    Pesananmu memerlukan proses manual dari admin. Klik tombol di bawah untuk menghubungi admin dan melanjutkan proses pengerjaan pesananmu.
                  </p>

                  <a
                    href={waLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-block rounded-xl bg-green-500 px-6 py-3.5 font-black text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-green-400"
                  >
                    Hubungi Admin via WhatsApp
                  </a>
                </>
              )}
            </div>
          </AnimatedCard>
        )}

        {/* FAILED */}
        {paymentStatus === "FAILED" && (
          <AnimatedCard className="mt-6 border-red-400/20">
            <div className="p-5 text-center">
              <p className="font-bold text-red-400">
                Pembayaran Gagal
              </p>

              <p className="mt-2 text-sm text-zinc-400">
                Pembayaran gagal atau ditolak. Silakan hubungi admin.
              </p>
            </div>
          </AnimatedCard>
        )}

        {/* EXPIRED */}
        {paymentStatus === "EXPIRED" && (
          <AnimatedCard className="mt-6 border-red-400/20">
            <div className="p-5 text-center">
              <p className="font-bold text-red-400">
                Pembayaran Kedaluwarsa
              </p>

              <p className="mt-2 text-sm text-zinc-400">
                Pembayaran sudah kedaluwarsa.
              </p>
            </div>
          </AnimatedCard>
        )}

        <Link
          href="/orders"
          className="mt-6 block rounded-xl border border-zinc-700 px-5 py-4 text-center font-bold text-zinc-300 transition-all duration-300 hover:-translate-y-0.5 hover:bg-zinc-800"
        >
          Kembali ke Riwayat Pesanan
        </Link>
      </section>
    </PageShell>
  );
}