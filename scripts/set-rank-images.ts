// Pasang lambang rank ML sebagai thumbnail produk Joki Mobile Legends (per produk,
// sesuai rank tujuannya). Background produk tidak diubah. Idempotent.
// Sumber gambar: folder rank-final (hasil ekstrak rank-final.zip) di root project.
// Jalan: pnpm.cmd exec tsx scripts/set-rank-images.ts
// v2: dibungkus async main() — top-level await tidak didukung format cjs project ini.
import { readFileSync, existsSync, copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { PrismaClient } from '@prisma/client';

// Baca DATABASE_URL dari .env root sendiri
for (const line of readFileSync('.env', 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*DATABASE_URL\s*=\s*"?([^"\n]+)"?\s*$/);
  if (m) process.env.DATABASE_URL = m[1];
}
if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL tidak ditemukan di .env root.');
  process.exit(1);
}

const SRC_DIR = existsSync('rank-final') ? 'rank-final' : existsSync('gambar-rank') ? 'gambar-rank' : null;
if (!SRC_DIR) {
  console.error('Folder rank-final tidak ditemukan. Ekstrak dulu rank-final.zip di root project.');
  process.exit(1);
}

const RANKS = ['master', 'grandmaster', 'epic', 'legend', 'mythic', 'honor', 'glory', 'immortal'];
for (const r of RANKS) {
  if (!existsSync(join(SRC_DIR, `rank-${r}.png`))) {
    console.error(`File rank-${r}.png tidak ada di ${SRC_DIR}. Berhenti.`);
    process.exit(1);
  }
}

// [nama produk persis di DB, rank lambangnya] — paket joki memakai rank TUJUAN.
const MAP: Array<[string, string]> = [
  ['3 Mythic/Honor', 'honor'],
  ['3 Glory', 'glory'],
  ['5 Mythic/Honor', 'honor'],
  ['3 Immortal', 'immortal'],
  ['7 Mythic/Honor', 'honor'],
  ['5 Glory', 'glory'],
  ['5 Immortal', 'immortal'],
  ['7 Glory', 'glory'],
  ['7 Immortal', 'immortal'],
  ['Paket 20 Star Honor + Bonus 5 Star Honor', 'honor'],
  ['Paket 20 Star Glory + Bonus 5 Star Glory', 'glory'],
  ['Paket 20 Star Immortal + Bonus 5 Star Immortal', 'immortal'],
  ['Master / Star', 'master'],
  ['GM / Star', 'grandmaster'],
  ['Epic / Star', 'epic'],
  ['Legend / Star', 'legend'],
  ['Mythic / Star', 'mythic'],
  ['Mythic Honor / Star', 'honor'],
  ['Mythic Glory / Star', 'glory'],
  ['Mythic Immortal / Star', 'immortal'],
  ['GM V - Epic V', 'epic'],
  ['GM V - Legend V', 'legend'],
  ['GM I - Mythic', 'mythic'],
  ['GM II - Mythic', 'mythic'],
  ['GM III - Mythic', 'mythic'],
  ['GM IV - Mythic', 'mythic'],
  ['GM V - Mythic', 'mythic'],
  ['Epic V - Legend V', 'legend'],
  ['Epic I - Mythic', 'mythic'],
  ['Epic II - Mythic', 'mythic'],
  ['Epic III - Mythic', 'mythic'],
  ['Epic IV - Mythic', 'mythic'],
  ['Epic V - Mythic', 'mythic'],
  ['Legend V - Mythic', 'mythic'],
  ['Legend V - Mythic Honor', 'honor'],
  ['Legend V - Mythic Glory', 'glory'],
  ['Legend V - Mythic Immortal', 'immortal'],
  ['Open Grading (Auto Star 15)', 'mythic'],
  ['Mythic Grading - Mythic Honor (25)', 'honor'],
  ['Mythic Grading - Mythic Glory (50)', 'glory'],
  ['Mythic Grading - Mythic Immortal (100)', 'immortal'],
  ['Mythic Honor (25) - Mythic Glory (50)', 'glory'],
  ['Mythic Honor (25) - Mythic Immortal (100)', 'immortal'],
  ['Mythic Glory (50) - Mythic Immortal (100)', 'immortal'],
];

const DESTS = ['apps/web/public/uploads/products', 'apps/admin/public/uploads/products'];
for (const d of DESTS) mkdirSync(d, { recursive: true });
for (const r of RANKS) {
  for (const d of DESTS) copyFileSync(join(SRC_DIR, `rank-${r}.png`), join(d, `rank-${r}.png`));
}
console.log('8 file lambang rank disalin ke folder uploads/products web + admin.');

async function main() {
  const prisma = new PrismaClient();
  try {
    const category = await prisma.category.findUnique({ where: { slug: 'joki-mobile-legends' } });
    if (!category) {
      console.error('Kategori joki-mobile-legends TIDAK DITEMUKAN. Berhenti.');
      process.exit(1);
    }
    let updated = 0;
    const missing: string[] = [];
    for (const [name, rank] of MAP) {
      const product = await prisma.product.findFirst({ where: { name, categoryId: category.id } });
      if (!product) {
        missing.push(name);
        continue;
      }
      await prisma.product.update({
        where: { id: product.id },
        data: { thumbnail: `/uploads/products/rank-${rank}.png` },
      });
      updated++;
    }
    console.log(`Selesai. ${updated} produk joki dipasang lambang rank.`);
    if (missing.length > 0) console.log('Produk TIDAK ditemukan (nama beda di DB):', missing);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
