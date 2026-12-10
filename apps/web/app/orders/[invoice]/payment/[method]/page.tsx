import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, CheckCircle2, Copy, CreditCard, Landmark, QrCode, Smartphone } from "lucide-react";
import { prisma } from "@paidpedia/database";
import AnimatedCard from "@/components/AnimatedCard";
import PageShell from "@/components/PageShell";
import SiteNavbar from "@/components/SiteNavbar";
import OrderStatusAutoRefresh from "@/components/OrderStatusAutoRefresh";
import { createPayment } from "./actions/createPayment";

type Props = {
  params: Promise<{ invoice: string; method: string }>;
};

const money = (value: unknown) =>
  `Rp${Number(value ?? 0).toLocaleString("id-ID")}`;

const allowedMethods = new Set(["qris", "dana", "bca"]);
const terminalOrderStatuses = new Set([
  "PAID",
  "PROCESSING",
  "COMPLETED",
  "SUCCESS",
  "FAILED",
  "CANCELED",
  "CANCELLED",
]);

export default async function PaymentMethodPage({ params }: Props) {
  const { invoice, method: rawMethod } = await params;
  const method = rawMethod.toLowerCase();
  if (!allowedMethods.has(method)) notFound();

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
      select: {
        siteName: true,
        qrisImage: true,
        danaNumber: true,
        danaName: true,
        bcaNumber: true,
        bcaName: true,
      },
    }),
  ]);

  if (!order) notFound();
  const orderStatus = String(order.status).toUpperCase();
  const paymentStatus = String(order.payment?.status ?? "").toUpperCase();
  if (terminalOrderStatuses.has(orderStatus) || paymentStatus === "PAID") {
    redirect(`/orders/${invoice}`);
  }

  const siteName = settings?.siteName?.trim() || "PAID PEDIA";
  const handleCreatePayment = createPayment.bind(null, invoice, method);
  const content = {
    qris: {
      name: "QRIS",
      subtitle: "Pindai kode QR menggunakan aplikasi pembayaran yang mendukung QRIS.",
      icon: QrCode,
      configured: Boolean(settings?.qrisImage),
    },
    dana: {
      name: "DANA",
      subtitle: "Transfer ke akun DANA sesuai nomor tujuan di bawah.",
      icon: Smartphone,
      configured: Boolean(settings?.danaNumber),
    },
    bca: {
      name: "Transfer BCA",
      subtitle: "Lakukan transfer ke rekening BCA sesuai instruksi.",
      icon: Landmark,
      configured: Boolean(settings?.bcaNumber),
    },
  }[method as "qris" | "dana" | "bca"];
  const Icon = content.icon;

  return (
    <PageShell>
      <SiteNavbar siteName={siteName} />
      <OrderStatusAutoRefresh invoice={order.invoice} initialOrderStatus={orderStatus} initialPaymentStatus={paymentStatus || "PENDING"} />
      <main className="mx-auto min-h-screen w-full max-w-5xl px-4 py-7 text-white sm:px-6 sm:py-10 lg:px-8">
        <Link href={`/orders/${invoice}/payment`} className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-400 transition hover:text-yellow-300">
          <ArrowLeft className="h-4 w-4" /> Ganti metode pembayaran
        </Link>

        <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_340px] lg:items-start">
          <section>
            <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-yellow-300">Instruksi pembayaran</p>
            <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Bayar dengan {content.name}</h1>
            <p className="mt-3 text-sm leading-6 text-zinc-400">{content.subtitle}</p>

            <AnimatedCard className="mt-6">
              <div className="p-5 sm:p-7">
                <div className="flex items-center gap-3 border-b border-white/10 pb-5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-yellow-300/15 bg-yellow-300/10 text-yellow-300"><Icon className="h-6 w-6" /></div>
                  <div>
                    <h2 className="font-extrabold">Tujuan pembayaran</h2>
                    <p className="mt-1 text-xs text-zinc-500">Gunakan informasi resmi yang dikonfigurasi admin.</p>
                  </div>
                </div>

                {method === "qris" && (
                  settings?.qrisImage ? (
                    <div className="mt-6 rounded-2xl border border-white/10 bg-white p-4 text-center">
                      <img src={settings.qrisImage} alt="Kode QRIS pembayaran Paid Pedia" className="mx-auto max-h-[360px] max-w-full object-contain" />
                    </div>
                  ) : (
                    <div className="mt-6 rounded-xl border border-amber-300/20 bg-amber-300/[0.06] p-4 text-sm text-amber-100">Kode QRIS belum dikonfigurasi. Hubungi admin sebelum melakukan pembayaran.</div>
                  )
                )}

                {method === "dana" && (
                  settings?.danaNumber ? (
                    <div className="mt-6 rounded-xl border border-white/10 bg-[#111113] p-5">
                      <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">Nomor DANA</p>
                      <p className="mt-2 break-all text-2xl font-black tracking-wide text-white">{settings.danaNumber}</p>
                      {settings.danaName && <p className="mt-2 text-sm text-zinc-400">Atas nama <span className="font-bold text-white">{settings.danaName}</span></p>}
                    </div>
                  ) : (
                    <div className="mt-6 rounded-xl border border-amber-300/20 bg-amber-300/[0.06] p-4 text-sm text-amber-100">Nomor DANA belum dikonfigurasi. Hubungi admin sebelum melakukan pembayaran.</div>
                  )
                )}

                {method === "bca" && (
                  settings?.bcaNumber ? (
                    <div className="mt-6 rounded-xl border border-white/10 bg-[#111113] p-5">
                      <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">Nomor rekening BCA</p>
                      <p className="mt-2 break-all text-2xl font-black tracking-wide text-white">{settings.bcaNumber}</p>
                      {settings.bcaName && <p className="mt-2 text-sm text-zinc-400">Atas nama <span className="font-bold text-white">{settings.bcaName}</span></p>}
                    </div>
                  ) : (
                    <div className="mt-6 rounded-xl border border-amber-300/20 bg-amber-300/[0.06] p-4 text-sm text-amber-100">Rekening BCA belum dikonfigurasi. Hubungi admin sebelum melakukan pembayaran.</div>
                  )
                )}

                <div className="mt-5 flex items-start gap-3 rounded-xl border border-sky-300/15 bg-sky-300/[0.05] p-4">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-sky-200" />
                  <div>
                    <p className="text-sm font-bold text-sky-100">Periksa jumlah pembayaran</p>
                    <p className="mt-1 text-xs leading-5 text-zinc-400">Bayarkan sesuai total invoice. Simpan bukti pembayaran jika dibutuhkan untuk konfirmasi.</p>
                  </div>
                </div>

                <form action={handleCreatePayment} className="mt-6">
                  <button type="submit" className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-yellow-300 px-5 py-3 text-sm font-extrabold text-black transition hover:bg-yellow-200 focus:outline-none focus:ring-2 focus:ring-yellow-200/60">
                    <CreditCard className="h-4 w-4" /> Buat / perbarui instruksi pembayaran
                  </button>
                </form>
                <p className="mt-3 text-center text-xs leading-5 text-zinc-500">Tindakan ini mencatat metode pembayaran untuk invoice, bukan memverifikasi transfer secara otomatis.</p>
              </div>
            </AnimatedCard>
          </section>

          <aside className="lg:sticky lg:top-28">
            <AnimatedCard>
              <div className="p-5 sm:p-6">
                <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">Ringkasan transaksi</p>
                <p className="mt-2 break-all text-sm font-extrabold">{order.invoice}</p>
                <div className="my-5 border-t border-white/10" />
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between gap-4 text-zinc-400"><span>Subtotal</span><span className="text-white">{money(order.subtotal)}</span></div>
                  <div className="flex justify-between gap-4 text-zinc-400"><span>Diskon</span><span className="text-emerald-300">−{money(order.discount)}</span></div>
                  {order.voucherCode && <div className="flex justify-between gap-4 text-zinc-400"><span>Voucher</span><span className="break-all text-right font-bold text-yellow-300">{order.voucherCode}</span></div>}
                </div>
                <div className="my-5 border-t border-white/10" />
                <div className="flex items-end justify-between gap-3"><span className="text-sm text-zinc-400">Total</span><span className="text-2xl font-black text-yellow-300">{money(order.total)}</span></div>
                <Link href={`/orders/${invoice}`} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm font-bold text-zinc-300 transition hover:bg-white/[0.05] hover:text-white">
                  <Copy className="h-4 w-4" /> Kembali ke invoice
                </Link>
              </div>
            </AnimatedCard>
          </aside>
        </div>
      </main>
    </PageShell>
  );
}
