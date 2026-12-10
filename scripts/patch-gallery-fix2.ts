// Perbaikan kecil terakhir: tsc web error di hero detail produk —
// src={product.thumbnail} tidak lagi bisa di-narrow TS jadi string
// karena kondisi luar sekarang "(images...) || product.thumbnail".
// Ubah baris src DI DALAM blok hero itu saja menjadi
// src={product.thumbnail ?? undefined} (runtime tidak berubah: cabang
// ini hanya tampil saat thumbnail terisi).
// Jangkar: baris unik className max-h-[240px], src ada 2 baris di atasnya.
// Jalan: pnpm.cmd exec tsx scripts/patch-gallery-fix2.ts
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
  console.error(`GAGAL: baris max-h-[240px] ditemukan ${hits.length}x (harus 1x). Tidak diubah.`);
  process.exit(1);
}
const c = hits[0];
let srcIdx = -1;
for (let j = c; j >= Math.max(0, c - 4); j--) {
  if (lines[j].trim() === 'src={product.thumbnail}') { srcIdx = j; break; }
}
if (srcIdx === -1) {
  console.error('GAGAL: baris src={product.thumbnail} tidak ditemukan di dekat hero. Tidak diubah.');
  console.error('Baris sekitar target:\n' + lines.slice(Math.max(0, c - 5), c + 2).join('\n'));
  process.exit(1);
}
const ind = lines[srcIdx].match(/^\s*/)?.[0] ?? '';
lines[srcIdx] = `${ind}src={product.thumbnail ?? undefined}`;
copyFileSync(PATH, PATH + '.bak-fix2');
writeFileSync(PATH, hadCRLF ? lines.join('\n').replace(/\n/g, '\r\n') : lines.join('\n'), 'utf8');
console.log('OK:', PATH, '(backup .bak-fix2)');
