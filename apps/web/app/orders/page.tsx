import Link from "next/link";
import { prisma } from "@paidpedia/database";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock3,
  CreditCard,
  Mail,
  Package,
  Search,
  XCircle,
} from "lucide-react";
import AnimatedCard from "@/components/AnimatedCard";
import AnimatedButton from "@/components/AnimatedButton";
import PageShell from "@/components/PageShell";
import SiteNavbar from "@/components/SiteNavbar";
import { searchOrder } from "./search/actions/searchOrder";

type Props = {
  searchParams: Promise<{
    email?: string;
  }>;
};

const money = (value: unknown) =>
  `Rp${Number(value ?? 0).toLocaleString("id-ID")}`;

const dateTime = (value: Date) =>
  new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);

function getOrderStatus(status: string) {
  const normalized = status.toUpperCase();

  if (["PAID", "PROCESSING", "COMPLETED", "SUCCESS", "SUCCESSFUL"].includes(normalized)) {
    return {
      label:
        normalized === "COMPLETED" || normalized === "SUCCESS" || normalized === "SUCCESSFUL"
          ? "Selesai"
          : normalized === "PROCESSING"
            ? "Sedang diproses"
            : "Pembayaran diterima",
      className: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
      icon: CheckCircle2,
    };
  }

  if (["FAILED", "CANCELED", "CANCELLED", "EXPIRED"].includes(normalized)) {
    return {
      label: normalized === "EXPIRED" ? "Kedaluwarsa" : normalized === "FAILED" ? "Gagal" : "Dibatalkan",
      className: "border-red-400/20 bg-red-400/10 text-red-300",
      icon: XCircle,
    };
  }

  return {
    label: "Menunggu pembayaran",
    className: "border-amber-400/20 bg-amber-400/10 text-amber-200",
    icon: Clock3,
  };
}

export default async function OrdersPage({ searchParams }: Props) {
  const { email: emailParam } = await searchParams;
  const email = emailParam?.trim().toLowerCase() ?? "";

  const [settings, orders] = await Promise.all([
    prisma.paymentSetting.findFirst({ select: { siteName: true } }),
    email
      ? prisma.order.findMany({
          where: { user: { email } },
          orderBy: { createdAt: "desc" },
          take: 20,
          include: {
            items: {
              include: {
                product: {
                  select: {
                    name: true,
                    slug: true,
                    thumbnail: true,
                  },
                },
              },
            },
            payment: true,
          },
        })
      : Promise.resolve([]),
  ]);

  const siteName = settings?.siteName?.trim() || "PAID PEDIA";

  return (
    <PageShell>
      <SiteNavbar siteName={siteName} />

      <main className="mx-auto min-h-screen max-w-[1100px] px-4 py-8 text-white sm:px-6 sm:py-12">
        <div className="mb-8">
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-yellow-300">
            {siteName}
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
            Cek Transaksi
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-400 sm:text-base">
            Masukkan email yang digunakan saat membuat pesanan untuk melihat invoice dan status transaksi terbaru.
          </p>
        </div>

        <AnimatedCard>
          <div className="p-5 sm:p-7">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-yellow-300/20 bg-yellow-300/10 text-yellow-300">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-extrabold">Cari pesanan berdasarkan email</h2>
                <p className="mt-1 text-sm leading-6 text-zinc-400">
                  Gunakan alamat email yang sama persis dengan yang dimasukkan ketika checkout.
                </p>
              </div>
            </div>

            <form action={searchOrder} className="mt-5 flex flex-col gap-3 sm:flex-row">
              <label htmlFor="order-email" className="sr-only">
                Email pesanan
              </label>
              <input
                id="order-email"
                type="email"
                name="email"
                required
                defaultValue={email}
                autoComplete="email"
                placeholder="email@example.com"
                className="min-h-12 min-w-0 flex-1 rounded-xl border border-white/10 bg-[#171719] px-4 text-sm text-white outline-none transition placeholder:text-zinc-500 focus:border-yellow-300/60 focus:ring-2 focus:ring-yellow-300/10"
              />
              <button
                type="submit"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-yellow-300 px-6 text-sm font-extrabold text-black transition hover:bg-yellow-200 focus:outline-none focus:ring-2 focus:ring-yellow-200/50"
              >
                <Search className="h-4 w-4" />
                Cari Pesanan
              </button>
            </form>
          </div>
        </AnimatedCard>

        {!email ? (
          <div className="py-10 sm:py-14">
            <AnimatedCard>
              <div className="px-6 py-10 text-center sm:px-10">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-yellow-300">
                  <ClipboardList className="h-7 w-7" />
                </div>
                <h2 className="mt-4 text-xl font-extrabold">Pesanan kamu ada di sini</h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-zinc-400">
                  Masukkan email checkout di atas untuk melihat invoice, jumlah pembayaran, dan status transaksi.
                </p>
                <div className="mt-6 flex justify-center">
                  <AnimatedButton href="/products">Lihat Produk</AnimatedButton>
                </div>
              </div>
            </AnimatedCard>
          </div>
        ) : (
          <section className="mt-8">
            <div className="mb-5 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-xl font-black sm:text-2xl">Hasil pencarian</h2>
                <p className="mt-1 break-all text-sm text-zinc-400">{email}</p>
              </div>
              <p className="text-xs text-zinc-500">
                {orders.length} pesanan ditemukan{orders.length === 20 ? " · menampilkan 20 terbaru" : ""}
              </p>
            </div>

            {orders.length > 0 ? (
              <div className="space-y-4">
                {orders.map((order) => {
                  const status = getOrderStatus(String(order.status));
                  const StatusIcon = status.icon;
                  const itemSummary = order.items
                    .map((item) => `${item.product.name} × ${item.qty}`)
                    .join(", ");
                  const paymentStatus = order.payment?.status
                    ? String(order.payment.status).toUpperCase()
                    : "";
                  const isTerminal = ["FAILED", "CANCELED", "CANCELLED", "EXPIRED"].includes(String(order.status).toUpperCase());
                  const canPay = !isTerminal && !["PAID", "SUCCESS", "SUCCESSFUL"].includes(paymentStatus) && !["PAID", "PROCESSING", "COMPLETED", "SUCCESS", "SUCCESSFUL"].includes(String(order.status).toUpperCase());

                  return (
                    <AnimatedCard key={order.id}>
                      <div className="p-5 sm:p-6">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                          <div className="min-w-0">
                            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-zinc-500">Nomor invoice</p>
                            <Link
                              href={`/orders/${order.invoice}`}
                              className="mt-1 inline-flex max-w-full items-center gap-2 break-all text-base font-black text-white transition hover:text-yellow-300 sm:text-lg"
                            >
                              {order.invoice}
                              <ArrowRight className="h-4 w-4 shrink-0" />
                            </Link>
                            <p className="mt-2 text-xs text-zinc-500">Dibuat {dateTime(order.createdAt)}</p>
                          </div>
                          <span className={`inline-flex w-fit shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold ${status.className}`}>
                            <StatusIcon className="h-3.5 w-3.5" />
                            {status.label}
                          </span>
                        </div>

                        <div className="mt-5 rounded-xl border border-white/[0.07] bg-black/20 p-4">
                          <div className="flex items-start gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/[0.05] text-yellow-300">
                              <Package className="h-5 w-5" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-semibold leading-6 text-zinc-200">{itemSummary}</p>
                              <p className="mt-1 text-xs text-zinc-500">{order.items.reduce((sum, item) => sum + item.qty, 0)} unit</p>
                            </div>
                          </div>
                        </div>

                        <div className="mt-5 flex flex-col gap-4 border-t border-white/[0.07] pt-4 sm:flex-row sm:items-end sm:justify-between">
                          <div className="grid grid-cols-2 gap-x-8 gap-y-2">
                            <div>
                              <p className="text-xs text-zinc-500">Subtotal</p>
                              <p className="mt-1 text-sm font-semibold text-zinc-300">{money(order.subtotal)}</p>
                            </div>
                            <div>
                              <p className="text-xs text-zinc-500">Diskon</p>
                              <p className="mt-1 text-sm font-semibold text-emerald-300">−{money(order.discount)}</p>
                            </div>
                            {order.voucherCode ? (
                              <div className="col-span-2">
                                <p className="text-xs text-zinc-500">Voucher</p>
                                <p className="mt-1 text-xs font-bold text-yellow-300">{order.voucherCode}</p>
                              </div>
                            ) : null}
                          </div>
                          <div className="sm:text-right">
                            <p className="text-xs text-zinc-500">Total pembayaran</p>
                            <p className="mt-1 text-2xl font-black text-yellow-300">{money(order.total)}</p>
                            <div className="mt-3 flex flex-wrap gap-2 sm:justify-end">
                              <Link
                                href={`/orders/${order.invoice}`}
                                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-white/10 px-4 text-xs font-bold text-white transition hover:bg-white/[0.05]"
                              >
                                <ClipboardList className="h-4 w-4" /> Detail Invoice
                              </Link>
                              {canPay ? (
                                <Link
                                  href={`/orders/${order.invoice}/payment`}
                                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-yellow-300 px-4 text-xs font-extrabold text-black transition hover:bg-yellow-200"
                                >
                                  <CreditCard className="h-4 w-4" /> Bayar Sekarang
                                </Link>
                              ) : null}
                            </div>
                          </div>
                        </div>
                      </div>
                    </AnimatedCard>
                  );
                })}
              </div>
            ) : (
              <AnimatedCard>
                <div className="px-6 py-10 text-center sm:px-10 sm:py-12">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-zinc-400">
                    <Search className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 text-lg font-extrabold">Pesanan belum ditemukan</h3>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-zinc-400">
                    Tidak ada pesanan untuk email tersebut. Periksa kembali email yang digunakan saat checkout.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <Link href="/products" className="inline-flex min-h-11 items-center justify-center rounded-xl bg-yellow-300 px-5 text-sm font-extrabold text-black transition hover:bg-yellow-200">
                      Cari Produk
                    </Link>
                    <Link href="/" className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/10 px-5 text-sm font-bold text-white transition hover:bg-white/[0.05]">
                      Kembali ke Beranda
                    </Link>
                  </div>
                </div>
              </AnimatedCard>
            )}
          </section>
        )}

        <div className="mt-8 flex items-start gap-3 rounded-xl border border-white/[0.08] bg-white/[0.025] p-4 text-xs leading-5 text-zinc-500">
          <CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" />
          <p>Jangan bagikan nomor invoice atau informasi pembayaran kepada orang yang tidak kamu percaya. Jika status belum berubah setelah membayar, buka detail invoice untuk melihat informasi terbaru.</p>
        </div>
      </main>
    </PageShell>
  );
}
