import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@paidpedia/database";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Gamepad2,
  PackageCheck,
  ShieldCheck,
  ShoppingCart,
} from "lucide-react";
import AnimatedButton from "@/components/AnimatedButton";
import AnimatedCard from "@/components/AnimatedCard";
import PageShell from "@/components/PageShell";
import SiteNavbar from "@/components/SiteNavbar";
import ProductGallery from "@/components/ProductGallery";
import StructuredData from "@/components/StructuredData";

type Props = {
  params: Promise<{
    slug: string;
  }>;
};

const money = (value: unknown) =>
  `Rp${Number(value ?? 0).toLocaleString("id-ID")}`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;

  const [product, settings] = await Promise.all([
    prisma.product.findUnique({
      where: { slug },
      select: {
        name: true,
        description: true,
        isActive: true,
        category: { select: { name: true, slug: true } },
        productType: { select: { name: true } },
      },
    }),
    prisma.paymentSetting.findFirst({ select: { siteName: true } }),
  ]);

  const siteName = settings?.siteName?.trim() || "PAID PEDIA";
  if (!product || !product.isActive) {
    return {
      title: "Produk tidak ditemukan",
      robots: { index: false, follow: true },
    };
  }

  const title = `${product.name} - ${product.category.name}`;
  const detail = product.description?.replace(/\s+/g, " ").trim();
  const description = (detail || `Lihat harga dan pesan ${product.name} dari kategori ${product.category.name} di ${siteName}.`).slice(0, 160);

  return {
    title,
    description,
    keywords: [product.name, product.category.name, product.productType?.name, "top up game", "layanan digital", siteName].filter(Boolean) as string[],
    alternates: { canonical: `/products/${slug}` },
    openGraph: {
      type: "website",
      locale: "id_ID",
      siteName,
      title: `${title} | ${siteName}`,
      description,
      url: `/products/${slug}`,
    },
    twitter: {
      card: "summary",
      title: `${title} | ${siteName}`,
      description,
    },
  };
}

export default async function ProductDetailPage({ params }: Props) {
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
  const inStock = product.stock > 0;
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
  const absoluteUrl = (value: string) => {
    try {
      return new URL(value, `${siteUrl}/`).toString();
    } catch {
      return value;
    }
  };
  const productImages = [product.thumbnail, product.backgroundImage]
    .filter((value): value is string => Boolean(value))
    .map(absoluteUrl);

  const productStructuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    ...(product.description ? { description: product.description } : {}),
    ...(productImages.length > 0 ? { image: productImages } : {}),
    category: product.category.name,
    offers: {
      "@type": "Offer",
      url: `${siteUrl}/products/${product.slug}`,
      priceCurrency: "IDR",
      price: Number(product.price).toString(),
      availability: inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
    },
  };

  const breadcrumbStructuredData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Beranda", item: `${siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "Produk", item: `${siteUrl}/products` },
      { "@type": "ListItem", position: 3, name: product.category.name, item: `${siteUrl}/categories/${product.category.slug}` },
      { "@type": "ListItem", position: 4, name: product.name, item: `${siteUrl}/products/${product.slug}` },
    ],
  };

  return (
    <PageShell>
      <StructuredData data={productStructuredData} />
      <StructuredData data={breadcrumbStructuredData} />
      <SiteNavbar siteName={siteName} />

      <main className="mx-auto min-h-screen max-w-[1440px] px-4 py-5 text-white sm:px-6 sm:py-8 lg:px-10">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center gap-2 text-xs text-zinc-400 sm:text-sm"
        >
          <Link href="/" className="transition hover:text-yellow-300">
            Beranda
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/products" className="transition hover:text-yellow-300">
            Produk
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href={`/categories/${product.category.slug}`}
            className="transition hover:text-yellow-300"
          >
            {product.category.name}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="max-w-[45vw] truncate font-semibold text-white sm:max-w-none">
            {product.name}
          </span>
        </nav>

        <Link
          href={`/categories/${product.category.slug}`}
          className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-zinc-400 transition hover:text-yellow-300"
        >
          <ArrowLeft className="h-4 w-4" /> Kembali ke {product.category.name}
        </Link>

        <section className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(360px,0.85fr)] lg:gap-7">
          <AnimatedCard className="h-full overflow-hidden">
            <div className="relative isolate flex min-h-[300px] items-center justify-center overflow-hidden bg-[#171719] p-5 sm:min-h-[430px] sm:p-8 lg:min-h-[520px]">
              {product.backgroundImage ? (
                <img
                  src={product.backgroundImage}
                  alt=""
                  className="absolute inset-0 -z-20 h-full w-full object-cover opacity-50"
                />
              ) : (
                <div className="absolute inset-0 -z-20 bg-[radial-gradient(ellipse_at_50%_38%,rgba(250,204,21,0.16),transparent_40%),linear-gradient(145deg,#202023,#111112)]" />
              )}
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#101011] via-black/25 to-black/15" />

              <div className="absolute left-4 top-4 flex flex-wrap gap-2 sm:left-5 sm:top-5">
                <span className="rounded-full border border-white/15 bg-black/45 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-white/90 backdrop-blur sm:text-xs">
                  {product.category.name}
                </span>
                {product.productType && (
                  <span className="rounded-full border border-yellow-300/25 bg-yellow-300/10 px-3 py-1.5 text-[10px] font-bold text-yellow-200 backdrop-blur sm:text-xs">
                    {product.productType.name}
                  </span>
                )}
              </div>

              {product.images && product.images.length > 0 ? (
                <div className="absolute inset-0 -z-10">
                  <ProductGallery images={product.images} name={product.name} variant="detail" fill />
                </div>
              ) : product.thumbnail ? (
                <span className="icon-fx relative z-10 max-w-[85%]">
                  <img
                    src={product.thumbnail ?? undefined}
                    alt={product.name}
                    className="icon-fx-img max-h-[240px] w-auto object-contain sm:max-h-[340px] lg:max-h-[390px]"
                  />
                </span>
              ) : (
                <div className="relative z-10 flex h-32 w-32 items-center justify-center rounded-3xl border border-white/10 bg-black/30 text-yellow-300 shadow-2xl sm:h-40 sm:w-40">
                  <Gamepad2 className="h-14 w-14 sm:h-16 sm:w-16" />
                </div>
              )}

              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 sm:bottom-5 sm:left-5 sm:right-5">
                <div className="flex items-center gap-2 text-xs font-semibold text-white/75 sm:text-sm">
                  <ShieldCheck className="h-4 w-4 text-yellow-300" />
                  Detail produk
                </div>
                <span className="rounded-lg border border-white/10 bg-black/35 px-2.5 py-1.5 text-[10px] font-semibold text-zinc-300 backdrop-blur sm:text-xs">
                  {inStock ? "Tersedia untuk dipesan" : "Stok sedang habis"}
                </span>
              </div>
            </div>
          </AnimatedCard>

          <div className="flex min-w-0 flex-col gap-5">
            <section className="rounded-2xl border border-white/10 bg-[#171719] p-5 sm:p-7">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-yellow-300 sm:text-xs">
                Detail produk
              </p>
              <h1 className="mt-3 break-words text-3xl font-black leading-tight tracking-tight sm:text-4xl lg:text-[2.7rem]">
                {product.name}
              </h1>
              {product.description ? (
                <p className="mt-4 whitespace-pre-line text-sm leading-7 text-zinc-400 sm:text-base">
                  {product.description}
                </p>
              ) : (
                <p className="mt-4 text-sm leading-6 text-zinc-400">
                  Pilih produk ini untuk melanjutkan pemesanan dan melihat rincian yang diperlukan.
                </p>
              )}

              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-white/[0.08] bg-black/20 p-3.5 sm:p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-zinc-500 sm:text-xs">
                    Kategori
                  </p>
                  <p className="mt-1.5 line-clamp-2 text-sm font-bold text-zinc-100 sm:text-base">
                    {product.category.name}
                  </p>
                </div>
                <div className="rounded-xl border border-white/[0.08] bg-black/20 p-3.5 sm:p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-zinc-500 sm:text-xs">
                    Jenis layanan
                  </p>
                  <p className="mt-1.5 line-clamp-2 text-sm font-bold text-zinc-100 sm:text-base">
                    {product.productType?.name || "Produk digital"}
                  </p>
                </div>
              </div>
            </section>

            <AnimatedCard>
              <div className="p-5 sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-zinc-400">Harga produk</p>
                    <p className="mt-1.5 break-words text-3xl font-black tracking-tight text-yellow-300 sm:text-4xl">
                      {money(product.price)}
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">
                      Harga satuan sebelum diskon voucher jika tersedia.
                    </p>
                  </div>
                  <div
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-bold ${
                      inStock
                        ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
                        : "border-red-400/20 bg-red-400/10 text-red-300"
                    }`}
                  >
                    {inStock ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      <span className="h-2 w-2 rounded-full bg-red-300" />
                    )}
                    {inStock ? "Stok tersedia" : "Stok habis"}
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-y border-white/[0.08] py-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.05] text-zinc-300">
                      <PackageCheck className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold">Ketersediaan</p>
                      <p className="mt-0.5 text-xs text-zinc-500">
                        {inStock ? "Jumlah yang dapat dipesan saat ini" : "Produk belum dapat dipesan"}
                      </p>
                    </div>
                  </div>
                  <p className={`text-lg font-black ${inStock ? "text-emerald-300" : "text-red-300"}`}>
                    {product.stock}
                  </p>
                </div>

                <div className="mt-5">
                  {inStock ? (
                    <AnimatedButton
                      href={`/products/${product.slug}/order`}
                      className="w-full"
                    >
                      <span className="inline-flex items-center justify-center gap-2">
                        <ShoppingCart className="h-4 w-4" /> Pesan Sekarang <ArrowRight className="h-4 w-4" />
                      </span>
                    </AnimatedButton>
                  ) : (
                    <div className="space-y-3">
                      <button
                        type="button"
                        disabled
                        className="w-full cursor-not-allowed rounded-xl border border-white/10 bg-white/[0.05] px-5 py-3.5 text-sm font-bold text-zinc-500"
                      >
                        Stok sedang habis
                      </button>
                      <Link
                        href={`/categories/${product.category.slug}`}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-sm font-bold text-white transition hover:border-yellow-300/40 hover:bg-yellow-300/5 hover:text-yellow-200"
                      >
                        Lihat produk lain <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  )}
                </div>

                <p className="mt-4 text-center text-xs leading-5 text-zinc-500">
                  Periksa data pesanan sebelum melanjutkan ke halaman invoice.
                </p>
              </div>
            </AnimatedCard>
          </div>
        </section>

        <section className="mt-7 rounded-2xl border border-white/10 bg-[#171719] p-5 sm:mt-9 sm:p-7">
          <div className="mb-5">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-yellow-300 sm:text-xs">
              Panduan pemesanan
            </p>
            <h2 className="mt-2 text-xl font-black sm:text-2xl">Cara memesan produk ini</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
            <div className="rounded-xl border border-white/[0.08] bg-black/20 p-4 sm:p-5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-yellow-300/10 text-sm font-black text-yellow-300">01</span>
              <h3 className="mt-4 text-sm font-extrabold">Pilih pesan sekarang</h3>
              <p className="mt-2 text-xs leading-6 text-zinc-400">Pastikan nama produk, harga, dan stok sudah sesuai.</p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-black/20 p-4 sm:p-5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-yellow-300/10 text-sm font-black text-yellow-300">02</span>
              <h3 className="mt-4 text-sm font-extrabold">Isi data pesanan</h3>
              <p className="mt-2 text-xs leading-6 text-zinc-400">Lengkapi nama, email, jumlah, dan voucher jika ada.</p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-black/20 p-4 sm:p-5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-yellow-300/10 text-sm font-black text-yellow-300">03</span>
              <h3 className="mt-4 text-sm font-extrabold">Lanjut ke invoice</h3>
              <p className="mt-2 text-xs leading-6 text-zinc-400">Periksa kembali ringkasan transaksi di halaman pesanan.</p>
            </div>
          </div>
        </section>

        <div className="mt-7 flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.025] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-yellow-300/10 text-yellow-300">
              <Gamepad2 className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold">Mencari layanan lain?</p>
              <p className="mt-0.5 text-xs text-zinc-500">Lihat katalog lain di kategori yang sama.</p>
            </div>
          </div>
          <Link
            href={`/categories/${product.category.slug}`}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm font-bold text-white transition hover:border-yellow-300/40 hover:text-yellow-200"
          >
            Jelajahi kategori <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6">
          <Link href="/products" className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-400 transition hover:text-yellow-300">
            <ArrowLeft className="h-4 w-4" /> Kembali ke semua produk
          </Link>
        </div>
      </main>
    </PageShell>
  );
}
