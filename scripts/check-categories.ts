// Cek daftar kategori: nama, slug, mode form, jumlah produk.
// File terpisah di folder scripts/ — hanya membaca, tidak mengubah apa pun.
//
// Cara jalan:
//   pnpm.cmd exec tsx scripts/check-categories.ts

import { existsSync, readFileSync } from "fs";
import { PrismaClient } from "@prisma/client";

if (!process.env.DATABASE_URL && existsSync(".env")) {
  for (const line of readFileSync(".env", "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([^#=\s]+)\s*=\s*(.*)\s*$/);
    if (match && !process.env[match[1]]) {
      process.env[match[1]] = match[2].replace(/^["']|["']$/g, "");
    }
  }
}

const prisma = new PrismaClient();

async function main() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });

  console.log(`Total kategori: ${categories.length}`);
  for (const c of categories) {
    console.log(
      `- ${c.name} | slug: ${c.slug} | mode: ${c.orderFormType} | produk: ${c._count.products}`
    );
  }
}

main()
  .catch((error) => {
    console.error("Cek kategori gagal:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
