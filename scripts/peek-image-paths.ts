// Cek format path gambar yang tersimpan di DB (thumbnail/backgroundImage produk + icon/backgroundImage kategori).
// Jalan: pnpm.cmd exec tsx scripts/peek-image-paths.ts
import { readFileSync, existsSync } from 'node:fs';
import { PrismaClient } from '@prisma/client';

function loadDatabaseUrl(): string {
  const envPath = '.env';
  if (existsSync(envPath)) {
    for (const line of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*DATABASE_URL\s*=\s*(.+)\s*$/);
      if (m) {
        let v = m[1].trim();
        if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
          v = v.slice(1, -1);
        }
        return v;
      }
    }
  }
  return process.env.DATABASE_URL ?? '';
}

process.env.DATABASE_URL = loadDatabaseUrl();
const prisma = new PrismaClient();

async function main() {
  const products = await prisma.product.findMany({
    where: { OR: [{ thumbnail: { not: null } }, { backgroundImage: { not: null } }] },
    select: { slug: true, thumbnail: true, backgroundImage: true },
    take: 10,
  });
  console.log(`Produk yang sudah punya gambar: ${products.length}`);
  for (const p of products) {
    console.log(`- ${p.slug} | thumbnail=${p.thumbnail ?? '-'} | background=${p.backgroundImage ?? '-'}`);
  }

  const categories = await prisma.category.findMany({
    where: { OR: [{ icon: { not: null } }, { backgroundImage: { not: null } }] },
    select: { slug: true, icon: true, backgroundImage: true },
    take: 10,
  });
  console.log(`Kategori yang sudah punya gambar: ${categories.length}`);
  for (const c of categories) {
    console.log(`- ${c.slug} | icon=${c.icon ?? '-'} | background=${c.backgroundImage ?? '-'}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
