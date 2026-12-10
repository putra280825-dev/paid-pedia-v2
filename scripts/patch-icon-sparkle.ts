// Ganti efek kilau ikon produk: sapuan cahaya (shine sweep) -> bintang emas
// berkelip (sparkle). Keluhan Putra: sapuan cahayanya memperlihatkan bentuk
// kotak area ikon. Bintang berkelip muncul di titik sudut sebagai bintang
// kecil saja, tanpa bidang kotak sama sekali.
// Hanya menyentuh blok CSS .icon-fx di apps/web/app/globals.css (markup kartu
// tidak berubah). Efek melayang (icon-float) dipertahankan.
// Blok lama dicari dari komentar "/* icon-fx:" sampai akhir blok
// @media prefers-reduced-motion miliknya; tidak ketemu = berhenti aman.
// Backup: globals.css.bak-sparkle. Tahan CRLF.
// Jalan: pnpm.cmd exec tsx scripts/patch-icon-sparkle.ts
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';

const PATH = 'apps/web/app/globals.css';
const L = (...lines: string[]) => lines.join('\n');

const NEW_BLOCK = L(
  '/* icon-fx: ikon produk melayang + kilauan bintang emas (terus jalan, tanpa hover) */',
  '.icon-fx {',
  '  position: relative;',
  '  display: inline-flex;',
  '  flex: none;',
  '}',
  '.icon-fx-img {',
  '  animation: icon-float 3.6s ease-in-out infinite;',
  '  filter: drop-shadow(0 10px 14px rgba(0, 0, 0, 0.45));',
  '  will-change: transform;',
  '}',
  '.icon-fx::before,',
  '.icon-fx::after {',
  '  content: "";',
  '  position: absolute;',
  '  z-index: 2;',
  '  pointer-events: none;',
  '  background: linear-gradient(135deg, #fffbe6 0%, #fde047 45%, #f59e0b 100%);',
  '  clip-path: polygon(50% 0%, 63% 37%, 100% 50%, 63% 63%, 50% 100%, 37% 63%, 0% 50%, 37% 37%);',
  '  filter: drop-shadow(0 0 6px rgba(250, 204, 21, 0.9));',
  '  opacity: 0;',
  '  animation: icon-twinkle 2.8s ease-in-out infinite;',
  '}',
  '.icon-fx::before {',
  '  width: 20px;',
  '  height: 20px;',
  '  top: -4px;',
  '  right: -4px;',
  '}',
  '.icon-fx::after {',
  '  width: 13px;',
  '  height: 13px;',
  '  bottom: 2px;',
  '  left: -3px;',
  '  animation-delay: 1.4s;',
  '}',
  '@keyframes icon-float {',
  '  0%, 100% { transform: translateY(1px) scale(0.97); }',
  '  50% { transform: translateY(-3px) scale(1); }',
  '}',
  '@keyframes icon-twinkle {',
  '  0%, 100% { opacity: 0; transform: scale(0.2) rotate(0deg); }',
  '  50% { opacity: 1; transform: scale(1) rotate(35deg); }',
  '}',
  '@media (prefers-reduced-motion: reduce) {',
  '  .icon-fx-img, .icon-fx::before, .icon-fx::after { animation: none; }',
  '}'
);

const raw = readFileSync(PATH, 'utf8');
const hadCRLF = raw.includes('\r\n');
const src = raw.replace(/\r\n/g, '\n');

if (src.includes('icon-twinkle')) {
  console.error('Efek bintang (icon-twinkle) SUDAH ada di globals.css. Berhenti, tidak ada yang diubah.');
  process.exit(1);
}

const start = src.indexOf('/* icon-fx:');
const endMarker = '  .icon-fx-img, .icon-fx::after { animation: none; }\n}';
const endIdx = src.indexOf(endMarker);
if (start === -1 || endIdx === -1 || endIdx < start) {
  console.error('GAGAL: blok .icon-fx lama tidak ditemukan utuh di globals.css. TIDAK ada file yang diubah.');
  process.exit(1);
}
const end = endIdx + endMarker.length;

const out = src.slice(0, start) + NEW_BLOCK + src.slice(end);
copyFileSync(PATH, PATH + '.bak-sparkle');
writeFileSync(PATH, hadCRLF ? out.replace(/\n/g, '\r\n') : out, 'utf8');
console.log('OK:', PATH, '(backup .bak-sparkle)');
console.log('Selesai. Efek kilau sekarang bintang emas berkelip, bukan sapuan kotak.');
