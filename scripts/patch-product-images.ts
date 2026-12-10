// Tambah kolom galeri foto ke model Product: images String[] @default([])
// Dipakai produk akun (banyak foto per produk). Produk lama tidak terpengaruh
// (default array kosong -> tampilan tetap seperti sekarang).
// File: prisma/schema.prisma. Penanda diverifikasi tepat 1x; gagal = berhenti
// aman tanpa mengubah file. Backup: schema.prisma.bak-gallery. Tahan CRLF.
// Jalan: pnpm.cmd exec tsx scripts/patch-product-images.ts
// Setelah itu (server web+admin MATI dulu): pnpm.cmd exec prisma db push
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';

const PATH = 'prisma/schema.prisma';
const L = (...lines: string[]) => lines.join('\n');

const anchor = L(
  '  backgroundImage String?',
  '  productTypeId   String?'
);
const replacement = L(
  '  backgroundImage String?',
  '  images          String[]     @default([])',
  '  productTypeId   String?'
);

const raw = readFileSync(PATH, 'utf8');
const hadCRLF = raw.includes('\r\n');
const src = raw.replace(/\r\n/g, '\n');

if (src.includes('images          String[]')) {
  console.error('Kolom images SUDAH ada di model Product. Berhenti, tidak ada yang diubah.');
  process.exit(1);
}

const count = src.split(anchor).length - 1;
if (count !== 1) {
  console.error(`GAGAL: penanda ditemukan ${count}x (harus 1x) di ${PATH}. TIDAK ada file yang diubah.`);
  process.exit(1);
}

const out = src.replace(anchor, replacement);
copyFileSync(PATH, PATH + '.bak-gallery');
writeFileSync(PATH, hadCRLF ? out.replace(/\n/g, '\r\n') : out, 'utf8');
console.log('OK:', PATH, '(backup .bak-gallery)');
console.log('Selesai. Berikutnya (server mati): pnpm.cmd exec prisma db push');
