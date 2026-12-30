"use client";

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
            <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={`flex min-h-14 touch-manipulation flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-bold transition ${active ? "text-yellow-300" : "text-zinc-400"}`}>
              <Icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
