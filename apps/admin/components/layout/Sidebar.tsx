
"use client";

import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  Folder,
  ShoppingCart,
  Users,
  Settings,
  Ticket,
  Image,
  Share2,
  CircleHelp,
  MessageCircle,
} from "lucide-react";

const menus = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Produk", href: "/dashboard/products", icon: Package },
  { name: "Kategori", href: "/dashboard/categories", icon: Folder },
  { name: "Order", href: "/dashboard/orders", icon: ShoppingCart },
  { name: "Voucher", href: "/dashboard/vouchers", icon: Ticket },
  { name: "Banner", href: "/dashboard/banners", icon: Image },
  { name: "Customer", href: "/dashboard/customers", icon: Users },
  { name: "Social Media", href: "/dashboard/social-links", icon: Share2 },
  { name: "FAQ", href: "/dashboard/faqs", icon: CircleHelp },
  { name: "Live Chat", href: "/dashboard/live-chat", icon: MessageCircle },
  { name: "Pengaturan", href: "/dashboard/settings", icon: Settings },
];

export default function Sidebar() {
  return (
    <aside className="min-h-screen w-64 shrink-0 border-r border-zinc-800 bg-zinc-950">
      <div className="border-b border-zinc-800 p-6">
        <h1 className="text-2xl font-bold text-white">Paid Pedia</h1>
        <p className="text-sm text-zinc-500">Admin Panel</p>
      </div>

      <nav className="space-y-2 p-4">
        {menus.map((menu) => {
          const Icon = menu.icon;

          return (
            <Link
              key={menu.name}
              href={menu.href}
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-zinc-300 transition hover:bg-zinc-800 hover:text-white"
            >
              <Icon size={20} />
              <span>{menu.name}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
