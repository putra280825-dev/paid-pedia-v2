// Patch bedah: hapus blok teks overlay (badge, judul, deskripsi, tombol, titik statis)
// dari hero inline di apps/web/app/page.tsx. Label pojok "PAID PEDIA / GAME STORE" dipertahankan.
// Backup dibuat sebagai page.tsx.bak-herotext. Aman: berhenti tanpa menulis bila penanda tidak ketemu.
// Jalan: pnpm.cmd exec tsx scripts/patch-hero-page.ts
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';

const FILE = 'apps/web/app/page.tsx';
const START = '<div className="relative flex min-h-[300px] flex-col justify-center p-6 sm:min-h-[390px]';
const END = '<div className="pointer-events-none absolute bottom-5 right-5 hidden';

const src = readFileSync(FILE, 'utf8');
const i = src.indexOf(START);
const j = src.indexOf(END);

if (i === -1 || j === -1 || j <= i) {
  console.error('Penanda tidak ditemukan (start=' + i + ', end=' + j + '). File TIDAK diubah.');
  process.exit(1);
}

copyFileSync(FILE, FILE + '.bak-herotext');
const out = src.slice(0, i) + src.slice(j);
writeFileSync(FILE, out, 'utf8');
console.log('OK: blok teks hero dihapus dari page.tsx (' + (j - i) + ' karakter). Backup: page.tsx.bak-herotext');
