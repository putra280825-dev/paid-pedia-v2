// Import massal produk Top Up Honor of Kings (referensi harga: Codashop,
// semua harga sudah ditambah Rp 2.000 dari harga Codashop)
// Catatan: HOK di Codashop model voucher redeem code
// (redeem via Midasbuy), bukan top up langsung.
// File terpisah di folder scripts/ — tidak mengubah kode aplikasi.
// Pola mengikuti prisma/seed.ts: upsert + createMany skipDuplicates,
// jadi aman dijalankan ulang (tidak membuat duplikat).
// Kategori "Honor of Kings" BELUM ada — script ini membuatnya
// (slug: honor-of-kings) sekaligus isi ProductType + produknya.
//
// Cara jalan:
//   Tes 3 produk : $env:IMPORT_LIMIT = "3"; pnpm.cmd exec tsx scripts/import-topup-hok.ts; Remove-Item Env:IMPORT_LIMIT
//   Semua produk : pnpm.cmd exec tsx scripts/import-topup-hok.ts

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

const CATEGORY_NAME = "Honor of Kings";
const CATEGORY_SLUG = "honor-of-kings";
const STOCK = 999;

// [grup, nama produk, harga jual final]
const DATA: Array<[string, string, number]> = [
  ["Tokens", "16 Tokens", 5800],
  ["Tokens", "80 Tokens", 20400],
  ["Tokens", "240 Tokens", 58000],
  ["Tokens", "400 Tokens", 95000],
  ["Tokens", "560 Tokens", 132000],
  ["Tokens", "830 Tokens", 188000],
  ["Tokens", "1245 Tokens", 281000],
  ["Tokens", "2508 Tokens", 560000],
  ["Tokens", "4180 Tokens", 921000],
  ["Tokens", "8360 Tokens", 1840000],
];

async function main() {
  const limit = Number(process.env.IMPORT_LIMIT ?? 0);
  const rows = limit > 0 ? DATA.slice(0, limit) : DATA;

  console.log(
    `Import top up HoK: memproses ${rows.length} dari ${DATA.length} produk...`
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
      description: `Top Up Honor of Kings - ${group}`,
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
