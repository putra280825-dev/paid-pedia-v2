import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@paidpedia/database";
import { ArrowRight, Gamepad2, Search, SlidersHorizontal } from "lucide-react";
import AnimatedCard from "@/components/AnimatedCard";
import AnimatedButton from "@/components/AnimatedButton";
import PageShell from "@/components/PageShell";
import SiteNavbar from "@/components/SiteNavbar";

type Props = {
  searchParams: Promise<{
    search?: string;
  }>;
};

const money = (value: unknown) =>
  `Rp${Number(value ?? 0).toLocaleString("id-ID")}`;

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { search } = await searchParams;
  const query = search?.trim() || "";
  const settings = await prisma.paymentSetting.findFirst({ select: { siteName: true } });
  const siteName = settings?.siteName?.trim() || "PAID PEDIA";

  if (query) {
    const title = `Hasil pencarian: ${query.slice(0, 70)}`;
    const description = `Hasil pencarian produk, kategori, dan jenis layanan untuk “${query.slice(0, 80)}” di ${siteName}.` .slice(0, 160);
    return {
      title,
      description,
      robots: { index: false, follow: true },
      openGraph: {
        type: "website",
        locale: "id_ID",
        siteName,
        title: `${title} | ${siteName}`,
        description,
      },
    };
  }

  const description = `Jelajahi katalog game dan layanan digital di ${siteName}. Cari produk, kategori, serta jenis layanan dan lanjutkan pemesanan dengan mudah.`;
  return {
    title: "Semua Produk",
    description,
    keywords: ["produk game", "top up game", "layanan digital", siteName],
    alternates: { canonical: "/products" },
    openGraph: {
      type: "website",
      locale: "id_ID",
      siteName,
      title: `Semua Produk | ${siteName}`,
      description,
      url: "/products",
    },
    twitter: {
      card: "summary",
      title: `Semua Produk | ${siteName}`,
      description,
    },
  };
}

export default async function ProductsPage({ searchParams }: Props) {
  const { search } = await searchParams;
  const normalizedSearch = search?.trim() || "";

  const [products, settings] = await Promise.all([
    prisma.product.findMany({
      where: {
        isActive: true,
        ...(normalizedSearch
          ? {
              OR: [
                { name: { contains: normalizedSearch, mode: "insensitive" } },
                { category: { name: { contains: normalizedSearch, mode: "insensitive" } } },
                { productType: { name: { contains: normalizedSearch, mode: "insensitive" } } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: "desc" },
      include: { category: true, productType: true },
    }),
    prisma.paymentSetting.findFirst({ select: { siteName: true } }),
  ]);

  const grouped = new Map<
    string,
    { category: (typeof products)[number]["category"]; products: typeof products }
  >();

  for (const product of products) {
    const group = grouped.get(product.categoryId);
    if (group) {
      group.products.push(product);
    } else {
      grouped.set(product.categoryId, { category: product.category, products: [product] });
    }
  }

  const categories = Array.from(grouped.values()).sort((a, b) =>
    a.category.name.localeCompare(b.category.name, "id"),
  );
  const siteName = settings?.siteName?.trim() || "PAID PEDIA";

  return (
    <PageShell>
      <SiteNavbar siteName={siteName} />

      <main className="mx-auto min-h-screen max-w-[1440px] px-3 py-5 text-white sm:px-6 sm:py-8 lg:px-10 lg:py-10">
        <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-2 text-xs text-zinc-500 sm:text-sm">
          <Link href="/" className="transition hover:text-yellow-300">Beranda</Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-zinc-200">Semua Produk</span>
        </nav>

        <section className="relative isolate overflow-hidden rounded-2xl border border-white/10 bg-[#1a1a1d]">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_90%_10%,rgba(250,204,21,0.16),transparent_35%),linear-gradient(120deg,#1b1b1e,#151517_68%)]" />
          <div className="flex flex-col gap-5 p-5 sm:p-8 lg:flex-row lg:items-end lg:justify-between lg:p-10">
            <div className="max-w-2xl">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.24em] text-yellow-300 sm:text-xs">{siteName} / Katalog</p>
              <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">Semua Produk</h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-zinc-400 sm:text-base sm:leading-7">
                Cari game, kategori, atau jenis layanan. Pilih produk yang kamu butuhkan lalu lanjutkan pemesanan dengan mudah.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-3 rounded-xl border border-white/10 bg-black/25 px-4 py-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-yellow-300/10 text-yellow-300"><SlidersHorizontal className="h-5 w-5" /></span>
              <div>
                <p className="text-xs text-zinc-500">Produk ditemukan</p>
                <p className="text-xl font-black">{products.length}</p>
              </div>
            </div>
          </div>
        </section>

        <section aria-label="Pencarian produk" className="mt-5 rounded-2xl border border-white/10 bg-[#18181b] p-3 sm:mt-6 sm:p-4">
          <form action="/products" method="GET" className="flex flex-col gap-3 sm:flex-row">
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="search"
                name="search"
                defaultValue={normalizedSearch}
                placeholder="Cari nama produk, kategori, atau jenis layanan..."
                aria-label="Cari nama produk, kategori, atau jenis layanan"
                className="min-h-12 w-full rounded-xl border border-white/10 bg-[#232326] pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-zinc-500 focus:border-yellow-300/70 focus:ring-2 focus:ring-yellow-300/10 sm:min-h-14"
              />
            </div>
            <button type="submit" className="group relative inline-flex min-h-12 items-center justify-center gap-2 overflow-hidden rounded-xl bg-yellow-300 px-6 text-sm font-black text-black transition hover:-translate-y-0.5 hover:bg-yellow-200 sm:min-h-14">
              <Search className="h-4 w-4" /> Cari Produk
              <span aria-hidden="true" className="absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/40 blur-md transition-transform duration-700 group-hover:translate-x-[500%]" />
            </button>
            {normalizedSearch && (
              <Link href="/products" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/10 px-4 text-sm font-bold text-zinc-300 transition hover:bg-white/5 hover:text-white sm:min-h-14">Reset</Link>
            )}
          </form>
          {normalizedSearch && (
            <p className="px-1 pt-3 text-sm text-zinc-400">
              Hasil pencarian untuk <span className="font-bold text-white">“{normalizedSearch}”</span>
            </p>
          )}
        </section>

        {categories.length > 0 && !normalizedSearch && (
          <nav aria-label="Pilih kategori" className="mt-5 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {categories.map(({ category, products: categoryProducts }) => (
              <Link key={category.id} href={`/categories/${category.slug}`} className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/10 bg-[#1b1b1e] px-3.5 py-2 text-xs font-bold text-zinc-300 transition hover:border-yellow-300/40 hover:text-yellow-200 sm:text-sm">
                <span className="max-w-36 truncate">{category.name}</span>
                <span className="rounded-full bg-white/[0.07] px-1.5 py-0.5 text-[10px] text-zinc-400">{categoryProducts.length}</span>
              </Link>
            ))}
          </nav>
        )}

        <div className="mt-7 space-y-8 sm:mt-9 sm:space-y-10">
          {categories.map(({ category, products: categoryProducts }) => (
            <section key={category.id} id={category.slug} className="overflow-hidden rounded-2xl border border-white/10 bg-[#171719]">
              <div className="relative isolate flex flex-wrap items-center justify-between gap-4 overflow-hidden border-b border-white/10 px-4 py-4 sm:px-6 sm:py-5">
                {category.backgroundImage ? (
                  <img src={category.backgroundImage} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-25" />
                ) : (
                  <div className="absolute inset-0 -z-20 bg-[radial-gradient(ellipse_at_80%_30%,rgba(250,204,21,0.11),transparent_40%)]" />
                )}
                <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#171719]/95 via-[#171719]/85 to-[#171719]/65" />
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-black/35 text-yellow-300">
                    {category.icon ? <img src={category.icon} alt={category.name} className="h-full w-full object-cover" /> : <Gamepad2 className="h-5 w-5" />}
                  </div>
                  <div className="min-w-0">
                    <h2 className="truncate text-lg font-black sm:text-xl">{category.name}</h2>
                    <p className="mt-0.5 text-xs text-zinc-400">{categoryProducts.length} produk tersedia</p>
                  </div>
                </div>
                <Link href={`/categories/${category.slug}`} className="inline-flex shrink-0 items-center gap-1 text-xs font-extrabold text-yellow-300 transition hover:text-yellow-200 sm:text-sm">
                  Lihat kategori <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3 sm:grid-cols-3 sm:gap-4 sm:p-5 lg:grid-cols-4">
                {categoryProducts.map((product) => (
                  <AnimatedCard key={product.id} className="h-full">
                    <Link href={`/products/${product.slug}`} className="group flex h-full min-w-0 flex-col overflow-hidden rounded-xl">
                      <div className="relative aspect-[1.35/1] overflow-hidden bg-[#111113] sm:aspect-[1.5/1]">
                        {product.backgroundImage ? <img src={product.backgroundImage} alt="" className="absolute inset-0 h-full w-full object-cover opacity-45 transition duration-500 group-hover:scale-105 group-hover:opacity-60" /> : <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(250,204,21,0.10),transparent_62%),#151517]" />}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#1b1b1e] via-black/10 to-transparent" />
                        <div className="absolute left-2 top-2 max-w-[calc(100%-16px)] truncate rounded-md border border-white/10 bg-black/55 px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-zinc-200 backdrop-blur sm:left-3 sm:top-3 sm:text-[10px]">{product.category.name}</div>
                        <div className="absolute inset-0 flex items-center justify-center p-3 sm:p-4">
                          {product.thumbnail ? <span className="icon-fx h-12 w-12 sm:h-16 sm:w-16"><img src={product.thumbnail} alt={product.name} className="icon-fx-img h-full w-full object-contain" /></span> : <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-black/40 text-lg font-black text-yellow-300 sm:h-16 sm:w-16 sm:text-xl">{product.name.slice(0, 1).toUpperCase()}</span>}
                        </div>
                      </div>
                      <div className="flex flex-1 flex-col p-3 sm:p-4">
                        {product.productType && <p className="line-clamp-1 text-[9px] font-extrabold uppercase tracking-wide text-yellow-300 sm:text-[10px]">{product.productType.name}</p>}
                        <h3 className="mt-1 line-clamp-2 min-h-9 text-xs font-extrabold leading-4 text-white sm:min-h-10 sm:text-sm sm:leading-5">{product.name}</h3>
                        {product.description && <p className="mt-1 line-clamp-2 text-[10px] leading-4 text-zinc-500 sm:text-xs sm:leading-5">{product.description}</p>}
                        <div className="mt-auto flex items-end justify-between gap-2 border-t border-white/[0.08] pt-3 mt-3">
                          <div className="min-w-0">
                            <p className="text-[9px] text-zinc-500 sm:text-[10px]">Harga</p>
                            <p className="mt-1 truncate text-xs font-black text-yellow-300 sm:text-sm">{money(product.price)}</p>
                          </div>
                          <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-yellow-300 text-black transition group-hover:bg-yellow-200 sm:h-8 sm:w-8"><ArrowRight className="h-4 w-4" /></span>
                        </div>
                      </div>
                    </Link>
                  </AnimatedCard>
                ))}
              </div>
            </section>
          ))}
        </div>

        {categories.length === 0 && (
          <AnimatedCard>
            <div className="p-8 text-center sm:p-12">
              <Gamepad2 className="mx-auto h-10 w-10 text-zinc-500" />
              <h2 className="mt-4 text-lg font-black">Produk tidak ditemukan</h2>
              <p className="mt-2 text-sm leading-6 text-zinc-400">
                {normalizedSearch ? "Coba kata kunci lain atau hapus pencarian untuk melihat semua produk." : "Belum ada produk aktif yang tersedia saat ini."}
              </p>
              <div className="mt-5 flex justify-center">
                <AnimatedButton href="/products">Tampilkan Semua Produk</AnimatedButton>
              </div>
            </div>
          </AnimatedCard>
        )}
      </main>
    </PageShell>
  );
}
