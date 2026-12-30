import * as fs from 'fs';
import * as path from 'path';

function patchFile(file: string, edits: Array<[string, string, string, number?]>) {
  const raw = fs.readFileSync(file, 'utf8');
  const crlf = raw.includes('\r\n');
  let s = raw.replace(/\r\n/g, '\n');
  for (const [label, from, to, expect] of edits) {
    const n = s.split(from).length - 1;
    const want = expect ?? 1;
    if (n !== want) { console.error(`STOP: penanda "${label}" ketemu ${n}x (mau ${want}) di ${file}, file tidak diubah.`); process.exit(1); }
    s = s.split(from).join(to);
  }
  fs.copyFileSync(file, file + '.bak-redesign1');
  fs.writeFileSync(file, crlf ? s.replace(/\n/g, '\r\n') : s);
  console.log('OK:', file);
}
function newFile(file: string, content: string) {
  if (fs.existsSync(file)) { console.error('STOP: ' + file + ' sudah ada.'); process.exit(1); }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
  console.log('OK: dibuat', file);
}

// 1) Schema: kolom pengaturan tampilan baru
patchFile('prisma/schema.prisma', [[
  'backgroundAnimation schema',
  '  backgroundAnimation String   @default("ambient")\n',
  '  backgroundAnimation String   @default("ambient")\n  slogan              String?\n  tickerText          String?\n  tickerEnabled       Boolean  @default(true)\n  bottomNavEnabled    Boolean  @default(true)\n',
]]);

// 2) API settings admin
patchFile('apps/admin/app/api/settings/route.ts', [
  ['select settings', '  buttonAnimation: true,\n};', '  buttonAnimation: true,\n  slogan: true,\n  tickerText: true,\n  tickerEnabled: true,\n  bottomNavEnabled: true,\n};'],
  ['default settings', '        buttonAnimation: "shimmer",\n      },', '        buttonAnimation: "shimmer",\n        slogan: null,\n        tickerText: null,\n        tickerEnabled: true,\n        bottomNavEnabled: true,\n      },'],
  ['parse settings',
   '    const buttonAnimation = typeof input.buttonAnimation === "string" && input.buttonAnimation.trim() ? input.buttonAnimation.trim().slice(0, 50) : "shimmer";\n',
   '    const buttonAnimation = typeof input.buttonAnimation === "string" && input.buttonAnimation.trim() ? input.buttonAnimation.trim().slice(0, 50) : "shimmer";\n    const slogan = typeof input.slogan === "string" && input.slogan.trim() ? input.slogan.trim().slice(0, 120) : null;\n    const tickerText = typeof input.tickerText === "string" && input.tickerText.trim() ? input.tickerText.trim().slice(0, 300) : null;\n    const tickerEnabled = typeof input.tickerEnabled === "boolean" ? input.tickerEnabled : true;\n    const bottomNavEnabled = typeof input.bottomNavEnabled === "boolean" ? input.bottomNavEnabled : true;\n'],
  ['data settings', '      buttonAnimation,\n    };', '      buttonAnimation,\n      slogan,\n      tickerText,\n      tickerEnabled,\n      bottomNavEnabled,\n    };'],
]);

// 3) Halaman Pengaturan admin: type, default, load, form
patchFile('apps/admin/app/dashboard/settings/page.tsx', [
  ['type Settings', '  adminWhatsApp: string;\n};', '  adminWhatsApp: string;\n  slogan: string;\n  tickerText: string;\n  tickerEnabled: boolean;\n  bottomNavEnabled: boolean;\n};'],
  ['defaultSettings', '  adminWhatsApp: "",\n};', '  adminWhatsApp: "",\n  slogan: "",\n  tickerText: "",\n  tickerEnabled: true,\n  bottomNavEnabled: true,\n};'],
  ['load settings',
   '              adminWhatsApp:\n                data.settings.adminWhatsApp || "",\n',
   '              adminWhatsApp:\n                data.settings.adminWhatsApp || "",\n\n            slogan:\n              data.settings.slogan || "",\n\n            tickerText:\n              data.settings.tickerText || "",\n\n            tickerEnabled:\n              data.settings.tickerEnabled ??\n              true,\n\n            bottomNavEnabled:\n              data.settings.bottomNavEnabled ??\n              true,\n'],
  ['form general',
   '          <p className="mt-2 text-xs text-zinc-500">\n            Nama ini akan digunakan di navbar dan halaman customer.\n          </p>\n        </div>\n      </section>\n',
   `          <p className="mt-2 text-xs text-zinc-500">
            Nama ini akan digunakan di navbar dan halaman customer.
          </p>
        </div>

        <div className="mt-6">
          <label htmlFor="slogan" className="mb-2 block text-sm font-semibold text-zinc-300">Slogan Beranda</label>
          <input id="slogan" type="text" value={settings.slogan} onChange={(event) => updateSetting("slogan", event.target.value)} placeholder="PAID PEDIA SELALU ON POINT" className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none transition focus:border-yellow-400" />
          <p className="mt-2 text-xs text-zinc-500">Tampil besar di atas banner beranda. Kosongkan untuk menyembunyikan.</p>
        </div>

        <div className="mt-6">
          <label htmlFor="tickerText" className="mb-2 block text-sm font-semibold text-zinc-300">Teks Ticker Pengumuman</label>
          <input id="tickerText" type="text" value={settings.tickerText} onChange={(event) => updateSetting("tickerText", event.target.value)} placeholder="Promo joki turun harga! Cek kategori Joki Mobile Legends" className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none transition focus:border-yellow-400" />
          <p className="mt-2 text-xs text-zinc-500">Teks berjalan di bawah banner. Kosongkan untuk menyembunyikan.</p>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <button type="button" onClick={() => updateSetting("tickerEnabled", !settings.tickerEnabled)} className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-left">
            <p className="font-bold text-white">Ticker Pengumuman: {settings.tickerEnabled ? "Nyala" : "Mati"}</p>
            <p className="mt-1 text-sm text-zinc-500">Klik untuk {settings.tickerEnabled ? "mematikan" : "menyalakan"} teks berjalan.</p>
          </button>
          <button type="button" onClick={() => updateSetting("bottomNavEnabled", !settings.bottomNavEnabled)} className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-left">
            <p className="font-bold text-white">Bottom Nav Mobile: {settings.bottomNavEnabled ? "Nyala" : "Mati"}</p>
            <p className="mt-1 text-sm text-zinc-500">Menu bawah layar HP (Beranda, Top Up, Joki, Akun, Pesanan).</p>
          </button>
        </div>
      </section>
`],
]);

// 4) Komponen ticker + bottom nav
newFile('apps/web/components/PromoTicker.tsx', `"use client";

export default function PromoTicker({ text }: { text: string }) {
  const items = text.split("|").map((t) => t.trim()).filter(Boolean);
  if (items.length === 0) return null;
  const row = [...items, ...items, ...items, ...items];
  return (
    <div className="overflow-hidden border-y border-yellow-300/20 bg-black/40 py-2" aria-label="Pengumuman">
      <div className="promo-ticker flex w-max items-center gap-8 whitespace-nowrap px-4">
        {row.map((item, i) => (
          <span key={i} className="flex items-center gap-8 text-xs font-extrabold uppercase tracking-wide text-yellow-200 sm:text-sm">
            {item}
            <span aria-hidden="true" className="text-yellow-300">✦</span>
          </span>
        ))}
      </div>
      <style jsx>{\`
        .promo-ticker { animation: promo-ticker-move 28s linear infinite; }
        @keyframes promo-ticker-move { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        @media (prefers-reduced-motion: reduce) { .promo-ticker { animation: none; } }
      \`}</style>
    </div>
  );
}
`);

newFile('apps/web/components/BottomNav.tsx', `"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, Crown, Gamepad2, House, WalletCards } from "lucide-react";

const items = [
  { href: "/", label: "Beranda", icon: House },
  { href: "/products", label: "Top Up", icon: WalletCards },
  { href: "/categories/joki-mobile-legends", label: "Joki", icon: Crown },
  { href: "/categories/akun-mlbb", label: "Akun", icon: Gamepad2 },
  { href: "/orders", label: "Pesanan", icon: ClipboardList },
];

export default function BottomNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Navigasi bawah" className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#101012]/95 backdrop-blur-xl lg:hidden" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
      <div className="mx-auto grid max-w-[1440px] grid-cols-5">
        {items.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={\`flex min-h-14 touch-manipulation flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-bold transition \${active ? "text-yellow-300" : "text-zinc-400"}\`}>
              <Icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
`);

// 5) Layout: bottom nav + ruang bawah mobile
patchFile('apps/web/app/layout.tsx', [
  ['import layout', 'import "./globals.css";', 'import BottomNav from "@/components/BottomNav";\nimport "./globals.css";'],
  ['select layout', '        buttonAnimation: true,\n      },', '        buttonAnimation: true,\n        bottomNavEnabled: true,\n      },'],
  ['return appearance', '      button: normalizeAnimationMode(settings?.buttonAnimation, "button"),\n    };', '      button: normalizeAnimationMode(settings?.buttonAnimation, "button"),\n      bottomNav: settings?.bottomNavEnabled ?? true,\n    };'],
  ['fallback appearance', '      button: "default",\n    };', '      button: "default",\n      bottomNav: true,\n    };'],
  ['body layout',
   '      <body className={`${geist.variable} bg-zinc-950 text-white antialiased`}>\n        {children}\n      </body>',
   '      <body className={`${geist.variable} bg-zinc-950 pb-16 text-white antialiased lg:pb-0`}>\n        {children}\n        {appearance.bottomNav && <BottomNav />}\n      </body>'],
]);

// 6) Beranda: slogan + ticker dari Pengaturan
patchFile('apps/web/app/page.tsx', [
  ['import ticker', 'import HeroBannerCarousel from "@/components/HeroBannerCarousel";', 'import HeroBannerCarousel from "@/components/HeroBannerCarousel";\nimport PromoTicker from "@/components/PromoTicker";'],
  ['select page settings',
   '        siteName: true,\n        animationsEnabled: true,\n        backgroundAnimation: true,\n',
   '        siteName: true,\n        animationsEnabled: true,\n        backgroundAnimation: true,\n        slogan: true,\n        tickerText: true,\n        tickerEnabled: true,\n'],
  ['hero section',
   '      {/* HERO / BANNER */}\n      <section className="mx-auto max-w-[1440px] px-4 pt-5 sm:px-6 sm:pt-7 lg:px-10">\n',
   '      {settings?.slogan?.trim() && (\n        <p className="mx-auto max-w-[1440px] px-4 pt-5 text-center text-sm font-black uppercase tracking-[0.18em] text-yellow-300 sm:px-6 sm:pt-7 sm:text-base lg:px-10">{settings.slogan.trim()}</p>\n      )}\n\n      {/* HERO / BANNER */}\n      <section className="mx-auto max-w-[1440px] px-4 pt-4 sm:px-6 lg:px-10">\n'],
  ['ticker setelah hero',
   '      {/* QUICK TRUST STRIP */}\n',
   '      {settings?.tickerEnabled && settings?.tickerText?.trim() && (\n        <div className="mt-4"><PromoTicker text={settings.tickerText.trim()} /></div>\n      )}\n\n      {/* QUICK TRUST STRIP */}\n'],
]);

// 7) Navbar: pencarian aman iOS (16px) + menu Joki & Beli Akun
patchFile('apps/web/components/SiteNavbar.tsx', [
  ['search desktop 16px', 'rounded-xl border border-white/10 bg-[#232326] pl-11 pr-4 text-sm text-white', 'rounded-xl border border-white/10 bg-[#232326] pl-11 pr-4 text-base text-white'],
  ['search mobile 16px', 'rounded-xl border border-white/10 bg-[#232326] pl-9 pr-3 text-sm text-white', 'rounded-xl border border-white/10 bg-[#232326] pl-9 pr-3 text-base text-white'],
  ['menu joki akun',
   '          <Link\n            href="/orders"\n            className="inline-flex shrink-0 items-center gap-1 border-b-2 sm:gap-2 border-transparent px-1.5 py-2.5 text-[11px] font-semibold text-zinc-300 transition hover:border-white/20 hover:bg-white/[0.04] hover:text-white sm:px-4 sm:text-sm"\n          >\n            <ClipboardList className="h-4 w-4" />\n            <span className="sm:hidden">Transaksi</span><span className="hidden sm:inline">{text.transactions}</span>\n          </Link>\n',
   `          <Link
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
`],
]);

console.log('SELESAI redesign tahap 1. Lanjut: prisma generate + db push lokal & Neon + tsc web/admin.');
