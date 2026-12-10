// Pasang gambar massal Paid Pedia v2: logo + hero kategori, ikon mata uang + hero produk.
// Sumber file: folder "final" (hasil ekstrak final.zip) di root project — script juga cek "gambar-final".
// File disalin ke apps/web/public/uploads/products DAN apps/admin/public/uploads/products,
// lalu field DB diisi path "/uploads/products/<nama-file>" (format sama seperti upload dashboard).
// Aman dijalankan ulang (idempotent). Kategori social-media TIDAK disentuh.
// Jalan: pnpm.cmd exec tsx scripts/set-images.ts
import { readFileSync, existsSync, copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { PrismaClient } from '@prisma/client';

function loadDatabaseUrl(): string {
  if (existsSync('.env')) {
    for (const line of readFileSync('.env', 'utf8').split(/\r?\n/)) {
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

const SRC = existsSync('final') ? 'final' : existsSync('gambar-final') ? 'gambar-final' : null;
const DESTS = ['apps/web/public/uploads/products', 'apps/admin/public/uploads/products'];
const URL_PREFIX = '/uploads/products';

// slug kategori -> [file logo, file hero, file ikon mata uang produk]
const MAP: Record<string, { logo: string; hero: string; icon: string }> = {
  'top-up-mobile-legends': { logo: 'logo-ml.png', hero: 'hero-ml.jpg', icon: 'icon-mlbb-diamond.png' },
  'joki-mobile-legends': { logo: 'logo-ml.png', hero: 'hero-ml.jpg', icon: 'icon-mlbb-diamond.png' },
  'magic-chess-go-go': { logo: 'logo-mcgg.png', hero: 'hero-mcgg.jpg', icon: 'icon-mlbb-diamond.png' },
  'free-fire': { logo: 'logo-ff.png', hero: 'hero-ff.jpg', icon: 'icon-ff-diamond.png' },
  'pubg-mobile': { logo: 'logo-pubgm.png', hero: 'hero-pubgm.jpg', icon: 'icon-pubgm-uc.png' },
  'valorant': { logo: 'logo-valorant.png', hero: 'hero-valorant.jpg', icon: 'icon-valorant-vp.png' },
  'honor-of-kings': { logo: 'logo-hok.png', hero: 'hero-hok.jpg', icon: 'icon-hok-token.png' },
  'call-of-duty-mobile': { logo: 'logo-codm.png', hero: 'hero-codm.jpg', icon: 'icon-codm-cp.png' },
};

async function main() {
  if (!SRC) {
    console.error('Folder sumber tidak ditemukan. Ekstrak dulu final.zip di root project (harus ada folder "final" atau "gambar-final").');
    process.exit(1);
  }
  const needed = new Set<string>();
  for (const v of Object.values(MAP)) {
    needed.add(v.logo); needed.add(v.hero); needed.add(v.icon);
  }
  const missing = [...needed].filter((f) => !existsSync(join(SRC, f)));
  if (missing.length > 0) {
    console.error('File berikut tidak ada di folder ' + SRC + ': ' + missing.join(', '));
    process.exit(1);
  }

  for (const dest of DESTS) mkdirSync(dest, { recursive: true });
  for (const f of needed) {
    for (const dest of DESTS) copyFileSync(join(SRC, f), join(dest, f));
  }
  console.log(`${needed.size} file gambar disalin ke ${DESTS.length} folder uploads/products.`);

  let totalProducts = 0;
  for (const [slug, v] of Object.entries(MAP)) {
    const cat = await prisma.category.findUnique({ where: { slug }, select: { id: true } });
    if (!cat) {
      console.log(`- ${slug}: TIDAK DITEMUKAN (dilewati)`);
      continue;
    }
    await prisma.category.update({
      where: { id: cat.id },
      data: { icon: `${URL_PREFIX}/${v.logo}`, backgroundImage: `${URL_PREFIX}/${v.hero}` },
    });
    const res = await prisma.product.updateMany({
      where: { categoryId: cat.id },
      data: { thumbnail: `${URL_PREFIX}/${v.icon}`, backgroundImage: `${URL_PREFIX}/${v.hero}` },
    });
    totalProducts += res.count;
    console.log(`- ${slug}: kategori OK, ${res.count} produk dipasang gambar`);
  }
  console.log(`Selesai. Total produk diperbarui: ${totalProducts}. Kategori social-media tidak disentuh.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
