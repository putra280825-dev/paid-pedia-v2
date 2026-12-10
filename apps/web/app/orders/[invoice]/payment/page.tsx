import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ArrowRight, Building2, CheckCircle2, CreditCard, QrCode, Smartphone } from "lucide-react";
import { prisma } from "@paidpedia/database";
import AnimatedCard from "@/components/AnimatedCard";
import PageShell from "@/components/PageShell";
import SiteNavbar from "@/components/SiteNavbar";
import OrderStatusAutoRefresh from "@/components/OrderStatusAutoRefresh";

type Props = {
  params: Promise<{ invoice: string }>;
};

const money = (value: unknown) =>
  `Rp${Number(value ?? 0).toLocaleString("id-ID")}`;

const methods = [
  {
    slug: "qris",
    name: "QRIS",
    subtitle: "Bayar dengan aplikasi yang mendukung QRIS",
    icon: QrCode,
    badge: "Praktis",
  },
  {
    slug: "dana",
    name: "DANA",
    subtitle: "Transfer ke nomor DANA yang tertera",
    icon: Smartphone,
    badge: "E-wallet",
  },
  {
    slug: "bca",
    name: "Transfer BCA",
    subtitle: "Transfer ke rekening BCA tujuan",
    icon: Building2,
    badge: "Transfer bank",
  },
];

const terminalOrderStatuses = new Set([
  "PAID",
  "PROCESSING",
  "COMPLETED",
  "SUCCESS",
  "FAILED",
  "CANCELED",
  "CANCELLED",
]);

export default async function ChoosePaymentPage({ params }: Props) {
  const { invoice } = await params;

  const [order, settings] = await Promise.all([
    prisma.order.findUnique({
      where: { invoice },
      include: {
        user: true,
        items: { include: { product: true } },
        payment: true,
      },
    }),
    prisma.paymentSetting.findFirst({
      select: { siteName: true },
    }),
  ]);

  if (!order) notFound();

  const orderStatus = String(order.status).toUpperCase();
  const paymentStatus = String(order.payment?.status ?? "").toUpperCase();
  if (terminalOrderStatuses.has(orderStatus) || paymentStatus === "PAID") {
    redirect(`/orders/${invoice}`);
  }

  const siteName = settings?.siteName?.trim() || "PAID PEDIA";
  const itemCount = order.items.reduce((sum, item) => sum + item.qty, 0);

  return (
    <PageShell>
      <SiteNavbar siteName={siteName} />
      <OrderStatusAutoRefresh invoice={order.invoice} initialOrderStatus={orderStatus} initialPaymentStatus={paymentStatus || "PENDING"} />
      <main className="mx-auto min-h-screen w-full max-w-6xl px-4 py-7 text-white sm:px-6 sm:py-10 lg:px-8">
        <Link
          href={`/orders/${invoice}`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-400 transition hover:text-yellow-300"
        >
          <ArrowLeft className="h-4 w-4" /> Kembali ke invoice
        </Link>

        <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_340px] lg:items-start">
          <section>
            <div className="mb-6">
              <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-yellow-300">Pembayaran</p>
              <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Pilih metode pembayaran</h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-400 sm:text-base">
                Pilih metode yang tersedia, lalu ikuti instruksi pembayaran untuk invoice ini.
              </p>
            </div>

            <div className="space-y-3">
              {methods.map((method) => {
                const Icon = method.icon;
                return (
                  <Link
                    key={method.slug}
                    href={`/orders/${invoice}/payment/${method.slug}`}
                    className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-[#19191c] p-4 transition hover:border-yellow-300/50 hover:bg-[#202023] sm:p-5"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-yellow-300/15 bg-yellow-300/10 text-yellow-300 sm:h-14 sm:w-14">
                      <Icon className="h-6 w-6" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-extrabold sm:text-lg">{method.name}</h2>
                        <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-bold text-zinc-400">{method.badge}</span>
                      </div>
                      <p className="mt-1 text-xs leading-5 text-zinc-400 sm:text-sm">{method.subtitle}</p>
                    </div>
                    <ArrowRight className="h-5 w-5 shrink-0 text-zinc-500 transition group-hover:translate-x-1 group-hover:text-yellow-300" />
                  </Link>
                );
              })}
            </div>

            <div className="mt-5 flex items-start gap-3 rounded-2xl border border-emerald-400/15 bg-emerald-400/[0.05] p-4">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
              <div>
                <p className="text-sm font-bold text-emerald-200">Periksa invoice sebelum membayar</p>
                <p className="mt-1 text-xs leading-5 text-zinc-400">Pastikan nomor invoice dan total pembayaran sesuai. Jangan melakukan pembayaran di luar instruksi yang ditampilkan.</p>
              </div>
            </div>
          </section>

          <aside className="lg:sticky lg:top-28">
            <AnimatedCard>
              <div className="p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">Invoice</p>
                    <p className="mt-1 break-all text-sm font-extrabold">{order.invoice}</p>
                  </div>
                  <span className="rounded-full border border-amber-300/20 bg-amber-300/10 px-2.5 py-1 text-[10px] font-extrabold uppercase text-amber-200">Menunggu</span>
                </div>
                <div className="my-5 border-t border-white/10" />
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between gap-4 text-zinc-400"><span>Item</span><span className="font-semibold text-white">{itemCount}</span></div>
                  <div className="flex justify-between gap-4 text-zinc-400"><span>Subtotal</span><span className="text-white">{money(order.subtotal)}</span></div>
                  <div className="flex justify-between gap-4 text-zinc-400"><span>Diskon</span><span className="text-emerald-300">−{money(order.discount)}</span></div>
                  {order.voucherCode && <div className="flex justify-between gap-4 text-zinc-400"><span>Voucher</span><span className="max-w-40 break-all text-right font-bold text-yellow-300">{order.voucherCode}</span></div>}
                </div>
                <div className="my-5 border-t border-white/10" />
                <div className="flex items-end justify-between gap-3">
                  <span className="text-sm text-zinc-400">Total bayar</span>
                  <span className="text-2xl font-black text-yellow-300">{money(order.total)}</span>
                </div>
                <Link href={`/orders/${invoice}`} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm font-bold text-zinc-300 transition hover:bg-white/[0.05] hover:text-white">
                  <CreditCard className="h-4 w-4" /> Lihat detail invoice
                </Link>
              </div>
            </AnimatedCard>
          </aside>
        </div>
      </main>
    </PageShell>
  );
}
