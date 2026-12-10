// Import massal produk Top Up Free Fire (referensi harga: Codashop,
// semua harga sudah ditambah Rp 2.000 dari harga Codashop)
// File terpisah di folder scripts/ — tidak mengubah kode aplikasi.
// Pola mengikuti prisma/seed.ts: upsert + createMany skipDuplicates,
// jadi aman dijalankan ulang (tidak membuat duplikat).
// Kategori "Free Fire" sudah ada dari seed (slug: free-fire),
// script ini hanya menambah ProductType + produk di dalamnya.
// Slug produk diberi akhiran "-ff" karena nama seperti "5 Diamonds"
// sudah dipakai kategori Mobile Legends (slug produk unik global).
//
// Cara jalan:
//   Tes 3 produk : $env:IMPORT_LIMIT = "3"; pnpm.cmd exec tsx scripts/import-topup-ff.ts; Remove-Item Env:IMPORT_LIMIT
//   Semua produk : pnpm.cmd exec tsx scripts/import-topup-ff.ts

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

const CATEGORY_NAME = "Free Fire";
const CATEGORY_SLUG = "free-fire";
const SLUG_SUFFIX = "-ff";
const STOCK = 999;

// [grup, nama produk, harga jual final]
const DATA: Array<[string, string, number]> = [
  ["Diamonds", "5 Diamonds", 2901],
  ["Diamonds", "12 Diamonds", 3802],
  ["Diamonds", "50 Diamonds", 9207],
  ["Diamonds", "70 Diamonds", 11009],
  ["Diamonds", "140 Diamonds", 20018],
  ["Diamonds", "355 Diamonds", 47045],
  ["Diamonds", "720 Diamonds", 92090],
  ["Diamonds", "1450 Diamonds", 182180],
  ["Diamonds", "2180 Diamonds", 272270],
  ["Diamonds", "3640 Diamonds", 452450],
  ["Diamonds", "7290 Diamonds", 902901],
  ["Diamonds", "36500 Diamonds", 4506505],
  ["Diamonds", "73100 Diamonds", 9011009],
];

async function main() {
  const limit = Number(process.env.IMPORT_LIMIT ?? 0);
  const rows = limit > 0 ? DATA.slice(0, limit) : DATA;

  console.log(
    `Import top up FF: memproses ${rows.length} dari ${DATA.length} produk...`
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
      slug: slugify(name) + SLUG_SUFFIX,
      categoryId: category.id,
      productTypeId: typeIdByGroup.get(group) ?? null,
      price,
      stock: STOCK,
      description: `Top Up Free Fire - ${group}`,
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
