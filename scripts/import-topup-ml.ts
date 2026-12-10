// Import massal produk Top Up Mobile Legends (referensi harga: Codashop,
// semua harga sudah ditambah Rp 1.000, Weekly Diamond Pass ditambah Rp 2.000)
// File terpisah di folder scripts/ — tidak mengubah kode aplikasi.
// Pola mengikuti prisma/seed.ts: upsert + createMany skipDuplicates,
// jadi aman dijalankan ulang (tidak membuat duplikat).
// Kategori "Mobile Legends" sudah ada dari seed (slug: mobile-legends),
// script ini hanya menambah ProductType + produk di dalamnya.
//
// Cara jalan:
//   Tes 3 produk : $env:IMPORT_LIMIT = "3"; pnpm.cmd exec tsx scripts/import-topup-ml.ts; Remove-Item Env:IMPORT_LIMIT
//   Semua produk : pnpm.cmd exec tsx scripts/import-topup-ml.ts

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

const CATEGORY_NAME = "Mobile Legends";
const CATEGORY_SLUG = "mobile-legends";
const STOCK = 999;

// [grup, nama produk, harga jual final]
const DATA: Array<[string, string, number]> = [
  ["2x Recharge Bonus", "100 Diamonds (50+50)", 17326],
  ["2x Recharge Bonus", "300 Diamonds (150+150)", 49698],
  ["2x Recharge Bonus", "500 Diamonds (250+250)", 82191],
  ["2x Recharge Bonus", "1000 Diamonds (500+500)", 164254],
  ["Diamonds", "5 Diamonds", 2687],
  ["Diamonds", "12 Diamonds (11+1 Bonus)", 4823],
  ["Diamonds", "19 Diamonds (17+2 Bonus)", 7006],
  ["Diamonds", "28 Diamonds (25+3 Bonus)", 9736],
  ["Diamonds", "44 Diamonds (40+4 Bonus)", 14105],
  ["Diamonds", "59 Diamonds (53+6 Bonus)", 18472],
  ["Diamonds", "85 Diamonds (77+8 Bonus)", 26116],
  ["Diamonds", "170 Diamonds (154+16 Bonus)", 51232],
  ["Diamonds", "240 Diamonds (217+23 Bonus)", 71980],
  ["Diamonds", "296 Diamonds (256+40 Bonus)", 88360],
  ["Diamonds", "408 Diamonds (367+41 Bonus)", 121121],
  ["Diamonds", "568 Diamonds (503+65 Bonus)", 164800],
  ["Diamonds", "875 Diamonds (774+101 Bonus)", 252160],
  ["Diamonds", "2010 Diamonds (1708+302 Bonus)", 547000],
  ["Diamonds", "4830 Diamonds (4003+827 Bonus)", 1311400],
  ["Twilight Pass", "Twilight Pass", 164254],
  ["Weekly Diamond Pass", "Weekly Diamond Pass", 33668],
  ["Monthly Limited", "Monthly Elite Pack", 82191],
  ["Weekly Limited", "Weekly Elite Pack", 17326],
];

async function main() {
  const limit = Number(process.env.IMPORT_LIMIT ?? 0);
  const rows = limit > 0 ? DATA.slice(0, limit) : DATA;

  console.log(
    `Import top up ML: memproses ${rows.length} dari ${DATA.length} produk...`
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
      description: `Top Up Mobile Legends - ${group}`,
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
