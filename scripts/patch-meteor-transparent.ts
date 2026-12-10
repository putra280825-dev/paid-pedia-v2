// Bikin lapisan AnimatedBackground transparan agar background asli halaman
// (gambar latar beranda) tetap kelihatan di belakang animasi.
// Penyebab background hilang: kontainer varian animasi membawa warna latar
// opak sendiri (bg-zinc-950) yang menutupi background halaman begitu
// lapisannya naik ke atas (perbaikan isolate sebelumnya).
// Perubahan di apps/web/components/AnimatedBackground.tsx:
//   - root varian particles/ambient/meteor: buang " bg-zinc-950" (3x)
//   - varian grid: hapus div latar opak <div className="absolute inset-0
//     bg-zinc-950" /> (1 baris)
// Vignette radial di tiap varian dipertahankan (tengahnya transparan).
// Verifikasi jumlah penanda dulu; gagal = tidak ada file yang diubah.
// Backup: AnimatedBackground.tsx.bak-transparent. Tahan CRLF.
// Jalan: pnpm.cmd exec tsx scripts/patch-meteor-transparent.ts
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';

const PATH = 'apps/web/components/AnimatedBackground.tsx';
const raw = readFileSync(PATH, 'utf8');
const hadCRLF = raw.includes('\r\n');
let src = raw.replace(/\r\n/g, '\n');

const rootClass = 'pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-zinc-950';
const rootCount = src.split(rootClass).length - 1;
if (rootCount !== 3) {
  console.error(`GAGAL: kelas root bg-zinc-950 ditemukan ${rootCount}x (harus 3x). Tidak diubah.`);
  process.exit(1);
}
src = src.split(rootClass).join('pointer-events-none absolute inset-0 -z-10 overflow-hidden');

const lines = src.split('\n');
const gridBg = lines
  .map((ln, i) => (ln.trim() === '<div className="absolute inset-0 bg-zinc-950" />' ? i : -1))
  .filter((i) => i !== -1);
if (gridBg.length !== 1) {
  console.error(`GAGAL: div latar grid ditemukan ${gridBg.length}x (harus 1x). Tidak diubah.`);
  process.exit(1);
}
lines.splice(gridBg[0], 1);
const out = lines.join('\n');

copyFileSync(PATH, PATH + '.bak-transparent');
writeFileSync(PATH, hadCRLF ? out.replace(/\n/g, '\r\n') : out, 'utf8');
console.log('OK:', PATH, '(backup .bak-transparent)');
console.log('Selesai. Refresh beranda — background asli + meteor harusnya tampil barengan.');
