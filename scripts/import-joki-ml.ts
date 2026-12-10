// Import massal produk Joki Mobile Legends (referensi: Takapedia)
// File terpisah di folder scripts/ — tidak mengubah kode aplikasi.
// Pola mengikuti prisma/seed.ts: upsert + createMany skipDuplicates,
// jadi aman dijalankan ulang (tidak membuat duplikat).
//
// Cara jalan:
//   Tes 3 produk : $env:IMPORT_LIMIT = "3"; pnpm.cmd exec tsx scripts/import-joki-ml.ts; Remove-Item Env:IMPORT_LIMIT
//   Semua produk : pnpm.cmd exec tsx scripts/import-joki-ml.ts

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

const CATEGORY_NAME = "Joki Mobile Legends";
const CATEGORY_SLUG = "joki-mobile-legends";
const STOCK = 999;

// [grup, nama produk, harga jual]
const DATA: Array<[string, string, number]> = [
  ["10 Day Before End Season", "3 Mythic/Honor", 30000],
  ["10 Day Before End Season", "3 Glory", 48000],
  ["10 Day Before End Season", "5 Mythic/Honor", 50000],
  ["10 Day Before End Season", "3 Immortal", 60000],
  ["10 Day Before End Season", "7 Mythic/Honor", 70000],
  ["10 Day Before End Season", "5 Glory", 80000],
  ["10 Day Before End Season", "5 Immortal", 100000],
  ["10 Day Before End Season", "7 Glory", 112000],
  ["10 Day Before End Season", "7 Immortal", 140000],
  ["Promo Joki Bonus Bintang", "Paket 20 Star Honor + Bonus 5 Star Honor", 245000],
  ["Promo Joki Bonus Bintang", "Paket 20 Star Glory + Bonus 5 Star Glory", 349000],
  ["Promo Joki Bonus Bintang", "Paket 20 Star Immortal + Bonus 5 Star Immortal", 450000],
  ["Joki Rank / Star", "Master / Star", 3999],
  ["Joki Rank / Star", "GM / Star", 4999],
  ["Joki Rank / Star", "Epic / Star", 6089],
  ["Joki Rank / Star", "Legend / Star", 7089],
  ["Joki Rank / Star", "Mythic / Star", 11089],
  ["Joki Rank / Star", "Mythic Honor / Star", 13089],
  ["Joki Rank / Star", "Mythic Glory / Star", 18089],
  ["Joki Rank / Star", "Mythic Immortal / Star", 23089],
  ["Paket Grand Master", "GM V - Epic V", 125000],
  ["Paket Grand Master", "GM V - Legend V", 275089],
  ["Paket Grand Master", "GM I - Mythic", 350089],
  ["Paket Grand Master", "GM II - Mythic", 375089],
  ["Paket Grand Master", "GM III - Mythic", 400089],
  ["Paket Grand Master", "GM IV - Mythic", 425089],
  ["Paket Grand Master", "GM V - Mythic", 450089],
  ["Paket Epic", "Epic V - Legend V", 150089],
  ["Paket Epic", "Epic I - Mythic", 205089],
  ["Paket Epic", "Epic II - Mythic", 235089],
  ["Paket Epic", "Epic III - Mythic", 265089],
  ["Paket Epic", "Epic IV - Mythic", 295089],
  ["Paket Epic", "Epic V - Mythic", 325089],
  ["Paket Legend", "Legend V - Mythic", 175089],
  ["Paket Legend", "Legend V - Mythic Honor", 395089],
  ["Paket Legend", "Legend V - Mythic Glory", 720089],
  ["Paket Legend", "Legend V - Mythic Immortal", 1620089],
  ["Paket Mythic", "Open Grading (Auto Star 15)", 110089],
  ["Paket Mythic", "Mythic Grading - Mythic Honor (25)", 220089],
  ["Paket Mythic", "Mythic Grading - Mythic Glory (50)", 545089],
  ["Paket Mythic", "Mythic Grading - Mythic Immortal (100)", 1445089],
  ["Paket Mythic Honor", "Mythic Honor (25) - Mythic Glory (50)", 325089],
  ["Paket Mythic Honor", "Mythic Honor (25) - Mythic Immortal (100)", 1225089],
  ["Paket Mythic Glory", "Mythic Glory (50) - Mythic Immortal (100)", 900089],
];

async function main() {
  const limit = Number(process.env.IMPORT_LIMIT ?? 0);
  const rows = limit > 0 ? DATA.slice(0, limit) : DATA;

  console.log(
    `Import joki: memproses ${rows.length} dari ${DATA.length} produk...`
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
      description: `Jasa Joki Rank Mobile Legends - ${group}`,
      isActive: true,
    })),
    skipDuplicates: true,
  });

  const total = await prisma.product.count({
    where: { categoryId: category.id },
  });

  console.log(
    `Selesai. Produk baru dibuat: ${result.count}. Total produk di kategori "${CATEGORY_NAME}": ${total}.`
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
