// Setel mode form pemesanan kategori existing — sekali jalan.
// File terpisah di folder scripts/ — tidak mengubah kode aplikasi.
// Pola mengikuti script import: baca .env sendiri, PrismaClient langsung,
// update berdasarkan slug (idempotent — aman dijalankan ulang).
//
// Pemetaan (sesuai kesepakatan 2026-12-06):
//   joki-mobile-legends                              -> JOKI
//   top-up-mobile-legends (kategori ML yang sudah
//   diganti nama/slug-nya oleh Putra), magic-chess-go-go,
//   pubg-mobile, free-fire, valorant, honor-of-kings,
//   call-of-duty-mobile                             -> TOPUP
//   social-media                                     -> SOSMED
// Kategori lain tidak disentuh (tetap GENERAL).
//
// Cara jalan:
//   pnpm.cmd exec tsx scripts/set-category-modes.ts

import { existsSync, readFileSync } from "fs";
import { PrismaClient } from "@prisma/client";

// PrismaClient butuh DATABASE_URL di process.env.
// Saat dijalankan langsung dengan tsx, .env belum tentu terbaca —
// jadi kita baca sendiri dari .env root project.
if (!process.env.DATABASE_URL && existsSync(".env")) {
  for (const line of readFileSync(".env", "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([^#=\s]+)\s*=\s*(.*)\s*$/);
    if (match && !process.env[match[1]]) {
      process.env[match[1]] = match[2].replace(/^["']|["']$/g, "");
    }
  }
}

const prisma = new PrismaClient();

const MODES: Array<[string, "JOKI" | "TOPUP" | "SOSMED"]> = [
  ["joki-mobile-legends", "JOKI"],
  ["top-up-mobile-legends", "TOPUP"],
  ["magic-chess-go-go", "TOPUP"],
  ["pubg-mobile", "TOPUP"],
  ["free-fire", "TOPUP"],
  ["valorant", "TOPUP"],
  ["honor-of-kings", "TOPUP"],
  ["call-of-duty-mobile", "TOPUP"],
  ["social-media", "SOSMED"],
];

async function main() {
  for (const [slug, mode] of MODES) {
    const result = await prisma.category.updateMany({
      where: { slug },
      data: { orderFormType: mode },
    });
    if (result.count === 0) {
      console.log(`- ${slug}: TIDAK DITEMUKAN (dilewati)`);
    } else {
      console.log(`- ${slug}: -> ${mode}`);
    }
  }

  const summary = await prisma.category.groupBy({
    by: ["orderFormType"],
    _count: { _all: true },
  });
  console.log("Ringkasan mode kategori sekarang:");
  for (const row of summary) {
    console.log(`- ${row.orderFormType}: ${row._count._all} kategori`);
  }
}

main()
  .catch((error) => {
    console.error("Set mode kategori gagal:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
