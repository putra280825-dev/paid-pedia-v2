"use client";

import { Bell, Search, UserCircle } from "lucide-react";

export default function Navbar() {
  return (
    <header className="h-16 border-b border-zinc-800 bg-zinc-950 flex items-center justify-between px-6">
      <div className="flex items-center gap-3">
        <Search className="text-zinc-400" size={20} />

        <input
          placeholder="Cari..."
          className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white outline-none w-72"
        />
      </div>

      <div className="flex items-center gap-5">
        <Bell className="text-zinc-400 cursor-pointer" size={20} />

        <div className="flex items-center gap-2">
          <UserCircle className="text-zinc-300" size={30} />

          <div>
            <p className="text-sm text-white font-medium">
              Administrator
            </p>

            <p className="text-xs text-zinc-500">
              Super Admin
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}