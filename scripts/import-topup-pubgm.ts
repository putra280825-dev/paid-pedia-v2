// Import massal produk Top Up PUBG Mobile (referensi harga: Codashop,
// harga jual = harga NORMAL Codashop + Rp 2.000 — bukan harga promo,
// sesuai keputusan Putra 2026-12-08 agar aman saat promo berakhir)
// Catatan: PUBGM di Codashop sekarang model voucher redeem code
// (redeem via Midasbuy pakai Game ID), bukan top up langsung.
// File terpisah di folder scripts/ — tidak mengubah kode aplikasi.
// Pola mengikuti prisma/seed.ts: upsert + createMany skipDuplicates,
// jadi aman dijalankan ulang (tidak membuat duplikat).
// Kategori "PUBG Mobile" sudah ada dari seed (slug: pubg-mobile),
// script ini hanya menambah ProductType + produk di dalamnya.
//
// Cara jalan:
//   Tes 3 produk : $env:IMPORT_LIMIT = "3"; pnpm.cmd exec tsx scripts/import-topup-pubgm.ts; Remove-Item Env:IMPORT_LIMIT
//   Semua produk : pnpm.cmd exec tsx scripts/import-topup-pubgm.ts

import { existsSync, readFileSync } from "fs";
import { PrismaClient } from "@prisma/client";

// PrismaClient butuh DATABASE_URL di process.env.
// Saat dijalankan langsung dengan tsx (bukan lewat `prisma db seed`),
// .env belum tentu terbaca — jadi kita baca sendiri dari .env root project.
if (!process.env.DATABASE_URL && existsSync(".env")) {
  for (const line of readFileSync(".env", "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([^#=\s]+)\s*=\s*(.*)\s*$/);
    if (match && !process.env[match[1]]) {
      process.env[match[1]] = match[2].replace(/^["']|["']$/g, "");
    }
  }
}

const prisma = new PrismaClient();

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const CATEGORY_NAME = "PUBG Mobile";
const CATEGORY_SLUG = "pubg-mobile";
const STOCK = 999;

// [grup, nama produk, harga jual final]
const DATA: Array<[string, string, number]> = [
  ["UC", "60 UC", 23506],
  ["UC", "325 UC", 109531],
  ["UC", "660 UC", 217063],
  ["UC", "1800 UC", 539656],
  ["UC", "3850 UC", 1077310],
  ["UC", "8100 UC", 2152620],
];

async function main() {
  const limit = Number(process.env.IMPORT_LIMIT ?? 0);
  const rows = limit > 0 ? DATA.slice(0, limit) : DATA;

  console.log(
    `Import top up PUBGM: memproses ${rows.length} dari ${DATA.length} produk...`
  );

  const category = await prisma.category.upsert({
    where: { slug: CATEGORY_SLUG },
    update: {},
    create: { name: CATEGORY_NAME, slug: CATEGORY_SLUG },
  });

  const groupNames = [...new Set(rows.map(([group]) => group))];
  const typeIdByGroup = new Map<string, string>();

  for (const group of groupNames) {
    const slug = slugify(group);
    const type = await prisma.productType.upsert({
      where: { categoryId_slug: { categoryId: category.id, slug } },
      update: {},
      create: { categoryId: category.id, name: group, slug },
    });
    typeIdByGroup.set(group, type.id);
  }

  const result = await prisma.product.createMany({
    data: rows.map(([group, name, price]) => ({
      name,
      slug: slugify(name),
      categoryId: category.id,
      productTypeId: typeIdByGroup.get(group) ?? null,
      price,
      stock: STOCK,
      description: `Top Up PUBG Mobile - ${group}`,
      isActive: true,
    })),
    skipDuplicates: true,
  });

  const total = await prisma.product.count({
    where: { categoryId: category.id },
  });

  console.log(
    `Selesai. Produk baru dibuat: ${result.count}. Total produk di kategori "${CATEGORY_NAME}": ${total} (termasuk produk lama yang sudah ada sebelumnya).`
  );
}

main()
  .catch((error) => {
    console.error("Import gagal:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
