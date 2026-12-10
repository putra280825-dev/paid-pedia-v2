import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@paidpedia/database";
import SiteNavbar from "@/components/SiteNavbar";
import ProductGallery from "@/components/ProductGallery";
import {
  ArrowRight,
  ChevronRight,
  Gamepad2,
} from "lucide-react";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{
    slug: string;
  }>;
};

const money = (value: unknown) =>
  `Rp${Number(value ?? 0).toLocaleString("id-ID")}`;

export default async function CategoryDetailPage({
  params,
}: Props) {
  const { slug } = await params;

  const [category, settings] = await Promise.all([
    prisma.category.findUnique({
      where: { slug },
      include: {
        // Ambil semua produk aktif pada kategori,
        // termasuk produk yang tidak punya jenis layanan aktif.
        products: {
          where: { isActive: true },
          orderBy: { createdAt: "desc" },
          include: {
            productType: true,
            category: true,
          },
        },

        // Produk dengan jenis layanan aktif dikelompokkan.
        productTypes: {
          where: {
            isActive: true,
            products: {
              some: { isActive: true },
            },
          },
          orderBy: { name: "asc" },
          include: {
            products: {
              where: { isActive: true },
              orderBy: { createdAt: "desc" },
              include: {
                category: true,
                productType: true,
              },
            },
          },
        },
      },
    }),

    prisma.paymentSetting.findFirst({
      select: { siteName: true },
    }),
  ]);

  if (!category) {
  notFound();
}

const categoryName = category.name;

  const siteName =
    settings?.siteName?.trim() || "PAID PEDIA";

  const groupedProductIds = new Set(
    category.productTypes.flatMap((type) =>
      type.products.map((product) => product.id),
    ),
  );

  // Jangan tampilkan produk dua kali.
  // Produk dengan jenis layanan nonaktif atau tanpa jenis layanan
  // ditampilkan di bagian produk lainnya.
  const otherProducts = category.products.filter(
    (product) => !groupedProductIds.has(product.id),
  );

  const totalProducts =
    category.productTypes.reduce(
      (total, type) => total + type.products.length,
      0,
    ) + otherProducts.length;

  function ProductCard({
    product,
  }: {
    product: NonNullable<typeof category>["products"][number];
  }) {
    const isAccountCard = product.category.orderFormType === "ACCOUNT";
    const galleryImages = product.images ?? [];

    if (isAccountCard && galleryImages.length > 0) {
      return (
        <article className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-white/10 bg-[#202023] transition duration-200 hover:-translate-y-1 hover:border-yellow-300/45 hover:bg-[#252529]">
          <ProductGallery images={galleryImages} name={product.name} variant="card" />

          <Link href={`/products/${product.slug}`} className="flex flex-1 flex-col p-3 sm:p-4">
            <p className="mb-1 line-clamp-1 text-[9px] font-extrabold uppercase tracking-wide text-yellow-300 sm:text-[10px]">
              {product.productType?.name ?? categoryName}
            </p>

            <h4 className="line-clamp-2 min-h-10 text-xs font-extrabold leading-5 sm:text-sm">
              {product.name}
            </h4>

            <div className="mt-auto flex items-end justify-between gap-2 border-t border-white/[0.08] pt-3">
              <div className="min-w-0">
                <p className="text-[9px] text-zinc-500 sm:text-[10px]">Harga</p>

                <p className="mt-1 truncate text-xs font-black text-yellow-300 sm:text-base">
                  {money(product.price)}
                </p>
              </div>

              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-yellow-300 text-black transition group-hover:bg-yellow-200">
                <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </Link>
        </article>
      );
    }

    return (
      <Link
        href={`/products/${product.slug}`}
        className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-white/10 bg-[#202023] transition duration-200 hover:-translate-y-1 hover:border-yellow-300/45 hover:bg-[#252529]"
      >
        <div className="relative aspect-[1.35/1] overflow-hidden bg-[#121213]">
          {product.backgroundImage && (
            <img
              src={product.backgroundImage}
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-45 transition duration-500 group-hover:scale-105 group-hover:opacity-60"
            />
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-[#171719] via-black/10 to-transparent" />

          <div className="absolute inset-0 flex items-center justify-center p-4">
            {product.thumbnail ? (
              <span className="icon-fx h-14 w-14 sm:h-20 sm:w-20">
                <img
                  src={product.thumbnail}
                  alt={product.name}
                  className="icon-fx-img h-full w-full object-contain"
                />
              </span>
            ) : (
              <span className="flex h-14 w-14 items-center justify-center rounded-xl border border-white/10 bg-black/40 text-xl font-black text-yellow-300 sm:h-20 sm:w-20">
                {product.name.slice(0, 1).toUpperCase()}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-1 flex-col p-3 sm:p-4">
          <p className="mb-1 line-clamp-1 text-[9px] font-extrabold uppercase tracking-wide text-yellow-300 sm:text-[10px]">
            {product.productType?.name ?? categoryName}
          </p>

          <h4 className="line-clamp-2 min-h-10 text-xs font-extrabold leading-5 sm:text-sm">
            {product.name}
          </h4>

          <div className="mt-auto flex items-end justify-between gap-2 border-t border-white/[0.08] pt-3">
            <div className="min-w-0">
              <p className="text-[9px] text-zinc-500 sm:text-[10px]">
                Harga
              </p>

              <p className="mt-1 truncate text-xs font-black text-yellow-300 sm:text-base">
                {money(product.price)}
              </p>
            </div>

            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-yellow-300 text-black transition group-hover:bg-yellow-200">
              <ArrowRight className="h-4 w-4" />
            </span>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <main className="min-h-screen bg-[#101012] text-white">
      <SiteNavbar siteName={siteName} />

      <section className="mx-auto max-w-[1440px] px-4 pb-14 pt-6 sm:px-6 sm:pt-8 lg:px-10">
        <nav className="mb-6 flex flex-wrap items-center gap-2 text-xs text-zinc-500 sm:text-sm">
          <Link href="/" className="hover:text-yellow-300">
            Beranda
          </Link>
          <ChevronRight className="h-4 w-4" />
          <span className="font-semibold text-zinc-200">
            {category.name}
          </span>
        </nav>

        <header className="relative isolate overflow-hidden rounded-2xl border border-white/10 bg-[#1b1b1e]">
          {category.backgroundImage && (
            <img
              src={category.backgroundImage}
              alt=""
              className="absolute inset-0 -z-20 h-full w-full object-cover opacity-30"
            />
          )}

          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#111113] via-[#111113]/90 to-[#111113]/55" />

          <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:gap-6 sm:p-9 lg:p-12">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-black/35 text-yellow-300 sm:h-20 sm:w-20">
              {category.icon ? (
                <img
                  src={category.icon}
                  alt={category.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Gamepad2 className="h-8 w-8 sm:h-10 sm:w-10" />
              )}
            </div>

            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-yellow-300">
                KATEGORI PRODUK
              </p>

              <h1 className="mt-2 break-words text-3xl font-black sm:text-4xl lg:text-5xl">
                {category.name}
              </h1>

              <p className="mt-3 text-sm leading-6 text-zinc-300 sm:text-base">
                Pilih produk dan layanan yang tersedia pada
                kategori {category.name}.
              </p>

              <p className="mt-3 text-xs font-semibold text-zinc-400">
                {totalProducts} produk aktif
              </p>
            </div>
          </div>
        </header>

        {category.productTypes.length > 0 && (
          <div className="mt-10 space-y-8">
            {category.productTypes.map((type) => (
              <section
                key={type.id}
                className="overflow-hidden rounded-2xl border border-white/10 bg-[#171719]"
              >
                <div className="border-b border-white/10 px-4 py-4 sm:px-6">
                  <h2 className="text-lg font-black sm:text-xl">
                    {type.name}
                  </h2>

                  <p className="mt-1 text-xs text-zinc-400">
                    {type.products.length} produk tersedia
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 sm:gap-4 sm:p-6 lg:grid-cols-4">
                  {type.products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        {otherProducts.length > 0 && (
          <section className="mt-8 overflow-hidden rounded-2xl border border-white/10 bg-[#171719]">
            <div className="border-b border-white/10 px-4 py-4 sm:px-6">
              <h2 className="text-lg font-black sm:text-xl">
                Produk Lainnya
              </h2>

              <p className="mt-1 text-xs text-zinc-400">
                {otherProducts.length} produk tersedia
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 sm:gap-4 sm:p-6 lg:grid-cols-4">
              {otherProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}

        {totalProducts === 0 && (
          <div className="mt-8 rounded-2xl border border-white/10 bg-[#1b1b1e] p-10 text-center">
            <Gamepad2 className="mx-auto h-10 w-10 text-zinc-600" />

            <h2 className="mt-4 text-lg font-bold">
              Belum ada produk aktif
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-zinc-400">
              Periksa status aktif produk serta kategori yang
              dipilih pada dashboard Admin.
            </p>

            <Link
              href="/products"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-yellow-300 px-5 py-3 text-sm font-black text-black transition hover:bg-yellow-200"
            >
              Lihat semua produk
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}