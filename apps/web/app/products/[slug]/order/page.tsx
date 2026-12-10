import Link from "next/link";
import { prisma } from "@paidpedia/database";
import { notFound } from "next/navigation";
import { createOrder } from "./actions/createOrder";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Clock3,
  ShieldCheck,
} from "lucide-react";
import PageShell from "@/components/PageShell";
import SiteNavbar from "@/components/SiteNavbar";
import ProductOrderForm from "@/components/ProductOrderForm";

type Props = {
  params: Promise<{
    slug: string;
  }>;
};

function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

export default async function OrderPage({ params }: Props) {
  const { slug } = await params;

  const [product, settings] = await Promise.all([
    prisma.product.findUnique({
      where: { slug },
      include: {
        category: true,
        productType: true,
      },
    }),
    prisma.paymentSetting.findFirst({
      select: { siteName: true },
    }),
  ]);

  if (!product || !product.isActive) {
    notFound();
  }

  const siteName = settings?.siteName?.trim() || "PAID PEDIA";
  const handleCreateOrder = createOrder.bind(null, product.slug);
  const canOrder = product.stock > 0;

  return (
    <PageShell>
      <SiteNavbar siteName={siteName} />

      <main className="min-h-screen bg-[#101010] text-white">
        <div className="mx-auto max-w-[1160px] px-4 py-6 sm:px-6 sm:py-9 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-7 flex flex-wrap items-center gap-2 text-xs text-zinc-500 sm:text-sm">
            <Link href="/" className="transition hover:text-yellow-300">Beranda</Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link href="/products" className="transition hover:text-yellow-300">Produk</Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link href={`/products/${product.slug}`} className="max-w-[180px] truncate transition hover:text-yellow-300">{product.name}</Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-semibold text-zinc-300">Pemesanan</span>
          </nav>

          <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.24em] text-yellow-300">Checkout aman</p>
              <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Buat pesanan</h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-400 sm:text-base">
                Pastikan produk dan data pemesan sudah benar sebelum melanjutkan ke pembayaran.
              </p>
            </div>
            <div className="flex items-center gap-2 self-start rounded-full border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-bold text-zinc-300 sm:self-auto">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-yellow-300 text-[11px] font-black text-black">1</span>
              Data pesanan
              <ChevronRight className="h-3.5 w-3.5 text-zinc-600" />
              <span className="text-zinc-500">Pembayaran</span>
            </div>
          </div>

          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_350px] lg:gap-8">
            <section className="rounded-2xl border border-white/10 bg-[#19191b] p-4 shadow-[0_18px_60px_rgba(0,0,0,0.18)] sm:p-7">
              <ProductOrderForm
                action={handleCreateOrder}
                unitPrice={Number(product.price)}
                stock={product.stock}
                formType={product.category.orderFormType}
              />
            </section>

            <aside className="space-y-4 lg:sticky lg:top-32">
              <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#19191b]">
                <div className="relative flex min-h-44 items-center justify-center overflow-hidden bg-[#121213] p-6">
                  {product.backgroundImage ? (
                    <img src={product.backgroundImage} alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" />
                  ) : (
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(250,204,21,0.12),transparent_62%)]" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#19191b] via-black/10 to-transparent" />
                  {product.thumbnail ? (
                    <img src={product.thumbnail} alt={product.name} className="relative z-10 h-24 w-24 rounded-2xl border border-white/15 bg-black/35 object-cover shadow-2xl sm:h-28 sm:w-28" />
                  ) : (
                    <span className="relative z-10 flex h-24 w-24 items-center justify-center rounded-2xl border border-white/10 bg-black/35 text-4xl font-black text-yellow-300">{product.name.slice(0, 1).toUpperCase()}</span>
                  )}
                </div>
                <div className="p-5 sm:p-6">
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-yellow-300">Ringkasan produk</p>
                  <p className="mt-2 text-xs font-semibold text-zinc-400">{product.category.name}{product.productType ? ` · ${product.productType.name}` : ""}</p>
                  <h2 className="mt-2 text-xl font-black leading-snug">{product.name}</h2>
                  {product.description && <p className="mt-3 line-clamp-3 text-sm leading-6 text-zinc-400">{product.description}</p>}

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
                    <span className="text-sm text-zinc-500">Harga per unit</span>
                    <span className="text-right text-lg font-black text-yellow-300">{formatRupiah(Number(product.price))}</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <span className="text-sm text-zinc-500">Ketersediaan</span>
                    <span className={`inline-flex items-center gap-1.5 text-xs font-bold ${canOrder ? "text-emerald-400" : "text-red-400"}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${canOrder ? "bg-emerald-400" : "bg-red-400"}`} />
                      {canOrder ? `${product.stock} stok tersedia` : "Stok habis"}
                    </span>
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-white/10 bg-[#19191b] p-5">
                <h3 className="font-extrabold">Setelah membuat pesanan</h3>
                <div className="mt-4 space-y-4">
                  <div className="flex gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-400"><CheckCircle2 className="h-4 w-4" /></span>
                    <div><p className="text-sm font-bold">Invoice dibuat</p><p className="mt-1 text-xs leading-5 text-zinc-500">Simpan nomor invoice untuk mengecek transaksi.</p></div>
                  </div>
                  <div className="flex gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-yellow-300/10 text-yellow-300"><Clock3 className="h-4 w-4" /></span>
                    <div><p className="text-sm font-bold">Lanjut ke pembayaran</p><p className="mt-1 text-xs leading-5 text-zinc-500">Ikuti instruksi pembayaran yang muncul setelah pesanan dibuat.</p></div>
                  </div>
                  <div className="flex gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-400/10 text-sky-400"><ShieldCheck className="h-4 w-4" /></span>
                    <div><p className="text-sm font-bold">Cek status kapan saja</p><p className="mt-1 text-xs leading-5 text-zinc-500">Gunakan halaman cek pesanan untuk melihat status transaksi.</p></div>
                  </div>
                </div>
              </section>

              <Link href={`/products/${product.slug}`} className="flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm font-bold text-zinc-300 transition hover:border-white/20 hover:bg-white/[0.04] hover:text-white">
                <ArrowLeft className="h-4 w-4" /> Kembali ke detail produk
              </Link>
            </aside>
          </div>
        </div>
      </main>
    </PageShell>
  );
}
