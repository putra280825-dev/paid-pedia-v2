import Link from "next/link";
import { cookies } from "next/headers";
import { prisma } from "@paidpedia/database";
import {
  ArrowRight,
  ClipboardList,
  Gamepad2,
  Headphones,
  House,
  Search,
  WalletCards,
} from "lucide-react";

import BrandName from "./BrandName";
import LanguageSwitcher from "./LanguageSwitcher";

type SiteNavbarProps = {
  siteName?: string | null;
};

export default async function SiteNavbar({
  siteName,
}: SiteNavbarProps) {
  const cookieStore = await cookies();

  const language: "id" | "en" =
    cookieStore.get("paidpedia-language")?.value === "en"
      ? "en"
      : "id";

  const settings = siteName
    ? null
    : await prisma.paymentSetting.findFirst({
        select: { siteName: true },
      });

  const displayName =
    siteName?.trim() ||
    settings?.siteName?.trim() ||
    "PAID PEDIA";

  const text =
    language === "en"
      ? {
          tagline: "Top up games and digital services in one place.",
          track: "Track orders",
          search: "Search games, top-ups, or services...",
          searchLabel: "Search games or products",
          home: "Home",
          products: "Top Up & Products",
          categories: "Game Categories",
          transactions: "Transactions",
          help: "Support",
          checkOrders: "Check Orders",
          currency: "IDR / Rupiah",
        }
      : {
          tagline: "Top up game dan layanan digital dalam satu tempat.",
          track: "Pantau pesanan",
          search: "Cari game, top up, atau layanan...",
          searchLabel: "Cari game atau produk",
          home: "Beranda",
          products: "Top Up & Produk",
          categories: "Kategori Game",
          transactions: "Cek Transaksi",
          help: "Bantuan",
          checkOrders: "Cek Pesanan",
          currency: "IDR / Rupiah",
        };

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#101012]/95 text-white shadow-[0_10px_35px_rgba(0,0,0,0.28)] backdrop-blur-xl">
      <div className="border-b border-white/[0.06] bg-black/25">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-2 text-[11px] font-medium text-zinc-400 sm:px-6 lg:px-10">
          <p className="truncate">{text.tagline}</p>

          <Link
            href="/orders"
            className="hidden shrink-0 items-center gap-1.5 font-bold text-yellow-300 transition hover:text-yellow-200 sm:inline-flex"
          >
            {text.track}
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="flex min-h-[68px] items-center gap-3 sm:gap-5">
          <Link
            href="/"
            aria-label={`${displayName} homepage`}
            className="flex shrink-0 items-center gap-2.5"
          >
            <span className="paid-logo-wrap relative flex h-11 w-10 shrink-0 items-center justify-center sm:h-12 sm:w-11">
  <img
    src="/images/paid-pedia-logo.png"
    alt="Paid Pedia"
    className="paidpedia-logo-image h-full w-full object-contain"
  />

  <svg
    aria-hidden="true"
    viewBox="0 0 24 32"
    className="paid-logo-lightning pointer-events-none absolute left-1/2 top-[32%] h-[42%] w-[42%] -translate-x-1/2 -translate-y-1/2"
    fill="none"
  >
    <path
      d="M14 1 5 17h6l-2 14 10-18h-7l2-12Z"
      fill="#FFD95A"
      stroke="#FFF1B5"
      strokeWidth="0.8"
      strokeLinejoin="round"
    />
  </svg>
</span>

            <span className="hidden min-w-0 sm:block">
              <span className="block text-base font-black tracking-tight sm:text-lg">
                <BrandName name={displayName} />
              </span>

              <span className="mt-0.5 block text-[9px] font-bold uppercase tracking-[0.22em] text-zinc-500">
                Game & Digital Store
              </span>
            </span>
          </Link>

          <form
            action="/products"
            method="GET"
            className="relative hidden min-w-0 flex-1 lg:block"
          >
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />

            <input
              name="search"
              type="search"
              placeholder={text.search}
              aria-label={text.searchLabel}
              className="h-11 w-full rounded-xl border border-white/10 bg-[#232326] pl-11 pr-4 text-base text-white outline-none transition placeholder:text-zinc-500 focus:border-yellow-300/60 focus:bg-[#28282b] focus:ring-2 focus:ring-yellow-300/10"
            />
          </form>

          <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
            <div className="flex flex-col items-stretch gap-1.5">
              <LanguageSwitcher language={language} />

              <div className="hidden items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-bold text-zinc-300 md:flex">
                <span className="flex h-5 w-5 items-center justify-center rounded-md bg-white/10 text-[10px] font-black">
                  ID
                </span>

                <span>{text.currency}</span>
              </div>
            </div>

            <Link
              href="/orders"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-yellow-300 px-3 text-xs font-extrabold text-black transition hover:-translate-y-0.5 hover:bg-yellow-200 sm:h-11 sm:px-4 sm:text-sm"
            >
              <ClipboardList className="h-4 w-4" />
              <span>{text.checkOrders}</span>
            </Link>
          </div>
        </div>

        <form
          action="/products"
          method="GET"
          className="relative pb-3 lg:hidden"
        >
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-[calc(50%+6px)] text-zinc-500" />

          <input
            name="search"
            type="search"
            placeholder={text.search}
            aria-label={text.searchLabel}
            className="h-10 w-full rounded-xl border border-white/10 bg-[#232326] pl-9 pr-3 text-base text-white outline-none transition placeholder:text-zinc-500 focus:border-yellow-300/60 focus:ring-2 focus:ring-yellow-300/10"
          />
        </form>
      </div>

      <nav aria-label="Navigasi utama" className="border-t border-white/[0.07]">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-0 px-2 sm:justify-start sm:gap-1 sm:px-6 lg:px-10">
          <Link
            href="/"
            className="inline-flex shrink-0 items-center gap-1 border-b-2 sm:gap-2 border-transparent px-1.5 py-2.5 text-[11px] font-semibold text-zinc-300 transition hover:border-yellow-300 hover:bg-white/[0.04] hover:text-yellow-300 sm:px-4 sm:text-sm"
          >
            <House className="h-4 w-4" />
            {text.home}
          </Link>

          <Link
            href="/products"
            className="inline-flex shrink-0 items-center gap-1 border-b-2 sm:gap-2 border-yellow-300 px-1.5 py-2.5 text-[11px] font-extrabold text-yellow-300 transition hover:bg-white/[0.04] sm:px-4 sm:text-sm"
          >
            <WalletCards className="h-4 w-4" />
            <span className="sm:hidden">Produk</span><span className="hidden sm:inline">{text.products}</span>
          </Link>

          <Link
            href="/#kategori"
            className="inline-flex shrink-0 items-center gap-1 border-b-2 sm:gap-2 border-transparent px-1.5 py-2.5 text-[11px] font-semibold text-zinc-300 transition hover:border-white/20 hover:bg-white/[0.04] hover:text-white sm:px-4 sm:text-sm"
          >
            <Gamepad2 className="h-4 w-4" />
            <span className="sm:hidden">Kategori</span><span className="hidden sm:inline">{text.categories}</span>
          </Link>

          <Link
            href="/categories/joki-mobile-legends"
            className="hidden shrink-0 items-center gap-1 border-b-2 sm:inline-flex sm:gap-2 border-transparent px-1.5 py-2.5 text-[11px] font-semibold text-zinc-300 transition hover:border-white/20 hover:bg-white/[0.04] hover:text-white sm:px-4 sm:text-sm"
          >
            Joki
          </Link>

          <Link
            href="/categories/akun-mlbb"
            className="hidden shrink-0 items-center gap-1 border-b-2 sm:inline-flex sm:gap-2 border-transparent px-1.5 py-2.5 text-[11px] font-semibold text-zinc-300 transition hover:border-white/20 hover:bg-white/[0.04] hover:text-white sm:px-4 sm:text-sm"
          >
            Beli Akun
          </Link>

          <Link
            href="/orders"
            className="inline-flex shrink-0 items-center gap-1 border-b-2 sm:gap-2 border-transparent px-1.5 py-2.5 text-[11px] font-semibold text-zinc-300 transition hover:border-white/20 hover:bg-white/[0.04] hover:text-white sm:px-4 sm:text-sm"
          >
            <ClipboardList className="h-4 w-4" />
            <span className="sm:hidden">Transaksi</span><span className="hidden sm:inline">{text.transactions}</span>
          </Link>

          <Link
            href="/#info"
            className="ml-auto hidden shrink-0 items-center gap-2 px-3 py-3 text-sm font-semibold text-zinc-400 transition hover:text-yellow-300 md:inline-flex"
          >
            <Headphones className="h-4 w-4" />
            {text.help}
          </Link>
        </div>
      </nav>
    </header>
  );
}