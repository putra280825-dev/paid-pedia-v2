import PublicFaq from "@/components/PublicFaq";
import PublicSocialLinks from "@/components/PublicSocialLinks";
import LiveChatWidget from "@/components/LiveChatWidget";
import SiteNavbar from "@/components/SiteNavbar";
import AnimatedBackground from "@/components/AnimatedBackground";
import HeroBannerCarousel from "@/components/HeroBannerCarousel";
import PromoTicker from "@/components/PromoTicker";
import Link from "next/link";
import { prisma } from "@paidpedia/database";
import BrandName from "@/components/BrandName";
import {
  ArrowRight,
  Calculator,
  ChevronRight,
  ClipboardList,
  Gamepad2,
  Headphones,
  Newspaper,
  Search,
  Trophy,
  UserRound,
  WalletCards,
} from "lucide-react";

export const dynamic = "force-dynamic";

const money = (value: unknown) =>
  `Rp${Number(value ?? 0).toLocaleString("id-ID")}`;

export default async function Home() {
  const [settings, banners, categories, products] = await Promise.all([
    prisma.paymentSetting.findFirst({
      select: {
        siteName: true,
        animationsEnabled: true,
        backgroundAnimation: true,
        slogan: true,
        tickerText: true,
        tickerEnabled: true,
      },
    }),
    prisma.banner.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.category.findMany({
      where: {
        products: { some: { isActive: true } },
      },
      orderBy: [{ isPinned: "desc" }, { name: "asc" }],
      include: {
        products: {
          where: { isActive: true },
          orderBy: { createdAt: "desc" },
          take: 1,
          select: { id: true },
        },
      },
    }),
    prisma.product.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
      take: 8,
      include: {
        category: true,
        productType: true,
      },
    }),
  ]);

  const siteName = settings?.siteName?.trim() || "PAID PEDIA";
  const animationsEnabled = settings?.animationsEnabled ?? true;
  const backgroundAnimation = settings?.backgroundAnimation || "ambient";

  return (
    <main className="isolate min-h-screen overflow-hidden bg-[#101010] text-white">
      {animationsEnabled && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
          <AnimatedBackground
            variant={
              backgroundAnimation === "grid" ||
              backgroundAnimation === "particles" ||
              backgroundAnimation === "meteor"
                ? backgroundAnimation
                : "ambient"
            }
          />
        </div>
      )}
      <SiteNavbar siteName={siteName} />

      {settings?.slogan?.trim() && (
        <p className="mx-auto max-w-[1440px] px-4 pt-5 text-center text-sm font-black uppercase tracking-[0.18em] text-yellow-300 sm:px-6 sm:pt-7 sm:text-base lg:px-10">{settings.slogan.trim()}</p>
      )}

      {/* HERO / BANNER */}
      <section className="mx-auto max-w-[1440px] px-4 pt-4 sm:px-6 lg:px-10">
        <HeroBannerCarousel
          siteName={siteName}
          banners={banners.map((banner) => ({
            id: banner.id,
            title: banner.title,
            image: banner.image,
            link: banner.link,
          }))}
        />
      </section>

      {settings?.tickerEnabled && settings?.tickerText?.trim() && (
        <div className="mt-4"><PromoTicker text={settings.tickerText.trim()} /></div>
      )}

      {/* QUICK TRUST STRIP */}
      <section className="mx-auto grid max-w-[1440px] grid-cols-3 gap-2 px-3 py-4 sm:gap-3 sm:px-6 sm:py-5 lg:px-10">
        <div className="flex flex-col items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.025] px-2 py-3 text-center sm:flex-row sm:gap-3 sm:px-4 sm:text-left">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg sm:h-10 sm:w-10 bg-yellow-300/10 text-yellow-300"><WalletCards className="h-5 w-5" /></span>
          <div><p className="text-[11px] font-bold leading-tight sm:text-sm">Pemesanan Praktis</p><p className="mt-0.5 hidden text-xs text-zinc-400 sm:block">Pilih produk dan pesan online</p></div>
        </div>
        <div className="flex flex-col items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.025] px-2 py-3 text-center sm:flex-row sm:gap-3 sm:px-4 sm:text-left">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg sm:h-10 sm:w-10 bg-green-400/10 text-green-300"><ClipboardList className="h-5 w-5" /></span>
          <div><p className="text-[11px] font-bold leading-tight sm:text-sm">Status Transaksi</p><p className="mt-0.5 hidden text-xs text-zinc-400 sm:block">Pantau pesanan kapan saja</p></div>
        </div>
        <div className="flex flex-col items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.025] px-2 py-3 text-center sm:flex-row sm:gap-3 sm:px-4 sm:text-left">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg sm:h-10 sm:w-10 bg-sky-400/10 text-sky-300"><Headphones className="h-5 w-5" /></span>
          <div><p className="text-[11px] font-bold leading-tight sm:text-sm">Bantuan Pelanggan</p><p className="mt-0.5 hidden text-xs text-zinc-400 sm:block">Bantuan untuk pemesananmu</p></div>
        </div>
      </section>

      {/* CATEGORY CATALOG */}
      <section id="kategori" className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-yellow-300">Jelajahi</p>
            <h2 className="mt-2 text-2xl font-black sm:text-3xl">Pilih Game Favoritmu</h2>
            <p className="mt-2 text-sm text-zinc-400">Temukan kategori game dan layanan yang tersedia.</p>
          </div>
          <Link href="/products" className="hidden items-center gap-1 text-sm font-bold text-yellow-300 transition hover:text-yellow-200 sm:flex">Semua produk <ChevronRight className="h-4 w-4" /></Link>
        </div>

        {categories.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
            {categories.map((category) => (
              <Link key={category.id} href={`/categories/${category.slug}`} className="group relative flex min-h-36 flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#1b1b1d] p-4 transition duration-200 hover:-translate-y-1 hover:border-yellow-300/50 hover:bg-[#222225] sm:min-h-44 sm:p-5">
                {category.backgroundImage && <img src={category.backgroundImage} alt="" className="absolute inset-0 h-full w-full object-cover opacity-20 transition group-hover:opacity-30" />}
                <div className="absolute inset-0 bg-gradient-to-t from-[#111112] via-[#111112]/35 to-transparent" />
                <div className="relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-black/35 text-xl font-black text-yellow-300">
                  {category.icon ? <img src={category.icon} alt={category.name} className="h-full w-full object-cover" /> : <Gamepad2 className="h-6 w-6" />}
                </div>
                <div className="relative mt-5">
                  <h3 className="line-clamp-2 text-sm font-extrabold sm:text-base">{category.name}</h3>
                  <p className="mt-1 text-xs text-zinc-400">{category.products.length ? "Produk tersedia" : "Lihat layanan"}</p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-[#1b1b1d] p-10 text-center"><p className="font-bold">Kategori belum tersedia</p><p className="mt-2 text-sm text-zinc-400">Kategori akan tampil setelah produk aktif ditambahkan.</p></div>
        )}
      </section>

      {/* PRODUCT GRID */}
      <section id="produk" className="border-y border-white/[0.08] bg-[#151516]">
        <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div><p className="text-xs font-extrabold uppercase tracking-[0.22em] text-yellow-300">Pilihan untukmu</p><h2 className="mt-2 text-2xl font-black sm:text-3xl">Produk Terbaru</h2><p className="mt-2 text-sm text-zinc-400">Lihat produk dan layanan yang siap dipesan.</p></div>
            <Link href="/products" className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-yellow-300 transition hover:text-yellow-200">Lihat semua <ChevronRight className="h-4 w-4" /></Link>
          </div>

          {products.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-4">
              {products.map((product) => (
                <Link key={product.id} href={`/products/${product.slug}`} className="group overflow-hidden rounded-2xl border border-white/10 bg-[#202022] transition duration-200 hover:-translate-y-1 hover:border-yellow-300/45 hover:shadow-[0_12px_35px_rgba(0,0,0,0.24)]">
                  <div className="relative aspect-[1.55/1] overflow-hidden bg-[#121213]">
                    {product.backgroundImage && <img src={product.backgroundImage} alt="" className="absolute inset-0 h-full w-full object-cover opacity-45 transition duration-500 group-hover:scale-105 group-hover:opacity-60" />}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#171719] via-black/10 to-transparent" />
                    <div className="absolute left-3 top-3 rounded-md border border-white/10 bg-black/55 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-zinc-200 backdrop-blur">{product.category.name}</div>
                    <div className="absolute inset-0 flex items-center justify-center p-5">
                      {product.thumbnail ? <span className="icon-fx h-16 w-16 sm:h-20 sm:w-20"><img src={product.thumbnail} alt={product.name} className="icon-fx-img h-full w-full object-contain" /></span> : <span className="flex h-16 w-16 items-center justify-center rounded-xl border border-white/10 bg-black/40 text-2xl font-black text-yellow-300 sm:h-20 sm:w-20">{product.name.slice(0, 1).toUpperCase()}</span>}
                    </div>
                  </div>
                  <div className="p-3.5 sm:p-4">
                    {product.productType && <p className="mb-1 line-clamp-1 text-[10px] font-extrabold uppercase tracking-wide text-yellow-300 sm:text-xs">{product.productType.name}</p>}
                    <h3 className="line-clamp-2 min-h-10 text-sm font-extrabold leading-5 text-white sm:text-base">{product.name}</h3>
                    {product.description && <p className="mt-1 line-clamp-2 text-xs leading-5 text-zinc-400">{product.description}</p>}
                    <div className="mt-4 flex items-end justify-between gap-2 border-t border-white/[0.08] pt-3">
                      <div><p className="text-[10px] text-zinc-500">Harga mulai</p><p className="mt-1 text-sm font-black text-yellow-300 sm:text-base">{money(product.price)}</p></div>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-yellow-300 text-black transition group-hover:bg-yellow-200"><ArrowRight className="h-4 w-4" /></span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-[#202022] p-10 text-center"><p className="font-bold">Belum ada produk aktif</p><p className="mt-2 text-sm text-zinc-400">Produk aktif yang ditambahkan melalui Admin akan muncul di sini.</p></div>
          )}
        </div>
      </section>

      {/* CUSTOMER CTA / FOOTER */}
      <section id="info" className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
        <div className="flex flex-col gap-6 rounded-2xl border border-yellow-300/15 bg-[radial-gradient(ellipse_at_top_right,rgba(250,204,21,0.10),transparent_38%),#1b1b1d] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-9">
          <div><p className="text-xs font-extrabold uppercase tracking-[0.2em] text-yellow-300">Butuh bantuan?</p><h2 className="mt-2 text-2xl font-black">Pesananmu, tetap mudah dipantau.</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-400">Gunakan halaman cek transaksi untuk melihat status pesanan yang sudah kamu buat.</p></div>
          <Link href="/orders" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-yellow-300 px-5 py-3 text-sm font-black text-black transition hover:bg-yellow-200">Cek Pesanan <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>

      <PublicFaq />

      <footer className="border-t border-white/[0.08] bg-[#0c0c0d]">
      <div className="mx-auto w-full max-w-[1440px] px-4 pt-5 sm:px-6 lg:px-10"><PublicSocialLinks /></div>
        <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-4 py-7 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-10">
          <p>© {new Date().getFullYear()} {siteName}. Semua hak dilindungi.</p>
          <div className="flex flex-wrap gap-4"><Link href="/products" className="transition hover:text-yellow-300">Produk</Link><Link href="/orders" className="transition hover:text-yellow-300">Cek transaksi</Link><span>Digital · Gaming · Services</span></div>
        </div>
      </footer>
    <LiveChatWidget />
    </main>
  );
}
