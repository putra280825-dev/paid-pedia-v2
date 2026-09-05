"use client";

import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  Folder,
  ShoppingCart,
  Users,
  Settings,
} from "lucide-react";

const menus = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Produk",
    href: "/dashboard/products",
    icon: Package,
  },
  {
    name: "Kategori",
    href: "/dashboard/categories",
    icon: Folder,
  },
  {
    name: "Order",
    href: "/dashboard/orders",
    icon: ShoppingCart,
  },
  {
    name: "User",
    href: "/dashboard/users",
    icon: Users,
  },
  {
    name: "Pengaturan",
    href: "/dashboard/settings",
    icon: Settings,
  },
];

export default function Sidebar() {
  return (
    <aside className="w-64 min-h-screen bg-zinc-950 border-r border-zinc-800">
      <div className="p-6 border-b border-zinc-800">
        <h1 className="text-2xl font-bold text-white">
          Paid Pedia
        </h1>

        <p className="text-sm text-zinc-500">
          Admin Panel
        </p>
      </div>

      <nav className="p-4 space-y-2">
        {menus.map((menu) => {
          const Icon = menu.icon;

          return (
            <Link
              key={menu.name}
              href={menu.href}
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-zinc-300 hover:bg-zinc-800 hover:text-white transition"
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