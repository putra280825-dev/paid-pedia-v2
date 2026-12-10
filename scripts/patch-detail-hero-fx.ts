// Patch hero gambar di halaman detail produk — v2 (berbasis baris).
// v1 gagal aman (penanda 0x): pencocokan blok persis terlalu rapuh terhadap
// selisih spasi di file asli. v2 mencari baris className yang mengandung
// "max-h-[240px]" (unik untuk hero ini), memverifikasi struktur 5 baris
// <img> di sekitarnya, lalu mengganti blok itu dengan indentasi yang
// dideteksi dari file sendiri.
// File: apps/web/app/products/[slug]/page.tsx
// Hasil: img dibungkus <span class="icon-fx"> (CSS sudah ada di globals.css),
// buang bg-black/30 + border + shadow kotak; bayangan mengikuti bentuk ikon
// dan animasi kilau + melayang sama seperti kartu produk.
// Gagal struktur = tidak ada file yang diubah + baris yang ditemukan dicetak.
// Backup: <file>.bak-iconfx. Tahan CRLF.
// Jalan: pnpm.cmd exec tsx scripts/patch-detail-hero-fx.ts
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';

const PATH = 'apps/web/app/products/[slug]/page.tsx';

const raw = readFileSync(PATH, 'utf8');
const hadCRLF = raw.includes('\r\n');
const lines = raw.replace(/\r\n/g, '\n').split('\n');

const hits: number[] = [];
lines.forEach((ln, i) => {
  if (ln.includes('max-h-[240px]')) hits.push(i);
});

if (hits.length !== 1) {
  console.error(`GAGAL: baris "max-h-[240px]" ditemukan ${hits.length}x (harus 1x). TIDAK ada file yang diubah.`);
  process.exit(1);
}

const c = hits[0]; // baris className
const block = lines.slice(c - 3, c + 2); // <img, src, alt, className, />
const ok =
  block.length === 5 &&
  block[0].trim() === '<img' &&
  block[1].includes('src={product.thumbnail}') &&
  block[2].includes('alt={product.name}') &&
  block[3].includes('className=') &&
  block[4].trim() === '/>';

if (!ok) {
  console.error('GAGAL: struktur blok <img> hero tidak sesuai dugaan. TIDAK ada file yang diubah.');
  console.error('Baris yang ditemukan di sekitar target:');
  console.error(block.join('\n'));
  process.exit(1);
}

const indent = block[0].match(/^\s*/)?.[0] ?? '';
const i1 = indent + '  ';
const i2 = indent + '    ';

const replacement = [
  `${indent}<span className="icon-fx relative z-10 max-w-[85%]">`,
  `${i1}<img`,
  `${i2}src={product.thumbnail}`,
  `${i2}alt={product.name}`,
  `${i2}className="icon-fx-img max-h-[240px] w-auto object-contain sm:max-h-[340px] lg:max-h-[390px]"`,
  `${i1}/>`,
  `${indent}</span>`,
];

lines.splice(c - 3, 5, ...replacement);
const out = lines.join('\n');
copyFileSync(PATH, PATH + '.bak-iconfx');
writeFileSync(PATH, hadCRLF ? out.replace(/\n/g, '\r\n') : out, 'utf8');
console.log('OK:', PATH, '(backup .bak-iconfx)');
console.log('Selesai. Hero detail produk sekarang transparan menyatu + animasi yang sama.');
