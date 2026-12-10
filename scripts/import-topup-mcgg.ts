// Import massal produk Top Up Magic Chess: Go Go (referensi harga: Codashop,
// semua harga sudah ditambah Rp 2.000)
// File terpisah di folder scripts/ — tidak mengubah kode aplikasi.
// Pola mengikuti prisma/seed.ts: upsert + createMany skipDuplicates,
// jadi aman dijalankan ulang (tidak membuat duplikat).
// Kategori "Magic Chess Go Go" belum ada, script ini membuatnya (upsert).
// Slug produk diberi akhiran "-mcgg" karena slug produk unik global dan
// nama seperti "5 Diamonds" sudah dipakai kategori Mobile Legends.
//
// Cara jalan:
//   Tes 3 produk : $env:IMPORT_LIMIT = "3"; pnpm.cmd exec tsx scripts/import-topup-mcgg.ts; Remove-Item Env:IMPORT_LIMIT
//   Semua produk : pnpm.cmd exec tsx scripts/import-topup-mcgg.ts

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

const CATEGORY_NAME = "Magic Chess Go Go";
const CATEGORY_SLUG = "magic-chess-go-go";
const SLUG_SUFFIX = "-mcgg";
const STOCK = 999;

// [grup, nama produk, harga jual final]
const DATA: Array<[string, string, number]> = [
  ["Diamonds", "5 Diamonds", 3596],
  ["Diamonds", "12 Diamonds", 5511],
  ["Diamonds", "19 Diamonds", 7426],
  ["Diamonds", "28 Diamonds", 9980],
  ["Diamonds", "44 Diamonds", 14768],
  ["Diamonds", "59 Diamonds", 18918],
  ["Diamonds", "85 Diamonds", 26578],
  ["Diamonds", "170 Diamonds", 51157],
  ["Diamonds", "240 Diamonds", 71267],
  ["Diamonds", "296 Diamonds", 83715],
  ["Diamonds", "408 Diamonds", 119147],
  ["Diamonds", "568 Diamonds", 162558],
  ["Diamonds", "875 Diamonds", 249060],
  ["Diamonds", "2010 Diamonds", 547194],
  ["Diamonds", "4830 Diamonds", 1279758],
  ["Weekly Pass", "Weekly Pass", 33920],
];

async function main() {
  const limit = Number(process.env.IMPORT_LIMIT ?? 0);
  const rows = limit > 0 ? DATA.slice(0, limit) : DATA;

  console.log(
    `Import top up MCGG: memproses ${rows.length} dari ${DATA.length} produk...`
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
      description: `Top Up Magic Chess Go Go - ${group}`,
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
