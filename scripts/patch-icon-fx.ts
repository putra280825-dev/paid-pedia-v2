// Patch tampilan ikon produk: buang kotak hitam di belakang thumbnail +
// pasang animasi combo kilau + melayang (jalan terus, tanpa hover, sama di semua kartu).
// Akar kotak hitam: tag <img> thumbnail memakai kelas bg-black/40 + border +
// object-cover, jadi area transparan PNG terlihat sebagai kotak hitam.
// Perbaikan: img dibungkus <span class="icon-fx">, img jadi object-contain
// transparan; efeknya (float + shine sweep + drop-shadow ngikutin bentuk ikon)
// didefinisikan sekali di apps/web/app/globals.css.
// File yang disentuh:
//   1. apps/web/app/globals.css                 (append blok .icon-fx)
//   2. apps/web/app/products/page.tsx           (kartu produk)
//   3. apps/web/app/page.tsx                    (grid Produk Terbaru homepage)
//   4. apps/web/app/categories/[slug]/page.tsx  (kartu produk kategori)
// Semua penanda diverifikasi dulu; satu gagal = tidak ada file yang diubah.
// Backup tiap file: <file>.bak-iconfx. Tahan CRLF.
// Jalan: pnpm.cmd exec tsx scripts/patch-icon-fx.ts
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';

const L = (...lines: string[]) => lines.join('\n');

const CSS_BLOCK = L(
  '',
  '/* icon-fx: ikon produk melayang + kilau menyapu (terus jalan, tanpa hover) */',
  '.icon-fx {',
  '  position: relative;',
  '  display: inline-flex;',
  '  overflow: hidden;',
  '  border-radius: 1rem;',
  '  flex: none;',
  '}',
  '.icon-fx-img {',
  '  animation: icon-float 3.6s ease-in-out infinite;',
  '  filter: drop-shadow(0 10px 14px rgba(0, 0, 0, 0.45));',
  '  will-change: transform;',
  '}',
  '.icon-fx::after {',
  '  content: "";',
  '  position: absolute;',
  '  inset: 0;',
  '  pointer-events: none;',
  '  background: linear-gradient(115deg, transparent 32%, rgba(255, 255, 255, 0.38) 48%, rgba(250, 204, 21, 0.28) 52%, transparent 68%);',
  '  transform: translateX(-130%) skewX(-18deg);',
  '  animation: icon-shine 3.6s ease-in-out infinite;',
  '}',
  '@keyframes icon-float {',
  '  0%, 100% { transform: translateY(1px) scale(0.97); }',
  '  50% { transform: translateY(-3px) scale(1); }',
  '}',
  '@keyframes icon-shine {',
  '  0% { transform: translateX(-130%) skewX(-18deg); }',
  '  55%, 100% { transform: translateX(130%) skewX(-18deg); }',
  '}',
  '@media (prefers-reduced-motion: reduce) {',
  '  .icon-fx-img, .icon-fx::after { animation: none; }',
  '}',
  ''
);

type Edit = { anchor: string; replacement: string };
const imgEdits: Array<{ path: string; edits: Edit[] }> = [
  {
    path: 'apps/web/app/products/page.tsx',
    edits: [
      {
        anchor:
          '<img src={product.thumbnail} alt={product.name} className="h-12 w-12 rounded-xl border border-white/15 bg-black/40 object-cover shadow-xl transition duration-300 group-hover:scale-105 sm:h-16 sm:w-16" />',
        replacement:
          '<span className="icon-fx h-12 w-12 sm:h-16 sm:w-16"><img src={product.thumbnail} alt={product.name} className="icon-fx-img h-full w-full object-contain" /></span>',
      },
    ],
  },
  {
    path: 'apps/web/app/page.tsx',
    edits: [
      {
        anchor:
          '<img src={product.thumbnail} alt={product.name} className="h-16 w-16 rounded-xl border border-white/15 bg-black/40 object-cover shadow-xl transition duration-300 group-hover:scale-105 sm:h-20 sm:w-20" />',
        replacement:
          '<span className="icon-fx h-16 w-16 sm:h-20 sm:w-20"><img src={product.thumbnail} alt={product.name} className="icon-fx-img h-full w-full object-contain" /></span>',
      },
    ],
  },
  {
    path: 'apps/web/app/categories/[slug]/page.tsx',
    edits: [
      {
        anchor: L(
          '              <img',
          '                src={product.thumbnail}',
          '                alt={product.name}',
          '                className="h-14 w-14 rounded-xl border border-white/15 bg-black/40 object-cover shadow-xl transition duration-300 group-hover:scale-105 sm:h-20 sm:w-20"',
          '              />'
        ),
        replacement: L(
          '              <span className="icon-fx h-14 w-14 sm:h-20 sm:w-20">',
          '                <img',
          '                  src={product.thumbnail}',
          '                  alt={product.name}',
          '                  className="icon-fx-img h-full w-full object-contain"',
          '                />',
          '              </span>'
        ),
      },
    ],
  },
];

// --- globals.css: append saja (cek marker biar tidak dobel) ---
const CSS_PATH = 'apps/web/app/globals.css';
const cssRaw = readFileSync(CSS_PATH, 'utf8');
const cssHadCRLF = cssRaw.includes('\r\n');
let cssOut = cssRaw.replace(/\r\n/g, '\n');
const cssAlready = cssOut.includes('.icon-fx {');
if (!cssAlready) cssOut = cssOut.replace(/\s*$/, '\n') + CSS_BLOCK;

// --- Verifikasi penanda img di 3 file ---
const prepared: Array<{ path: string; out: string; hadCRLF: boolean }> = [];
let failed = false;
for (const fp of imgEdits) {
  const raw = readFileSync(fp.path, 'utf8');
  const hadCRLF = raw.includes('\r\n');
  let src = raw.replace(/\r\n/g, '\n');
  for (const e of fp.edits) {
    const count = src.split(e.anchor).length - 1;
    if (count !== 1) {
      console.error(`GAGAL: penanda ditemukan ${count}x (harus 1x) di ${fp.path}`);
      failed = true;
      continue;
    }
    src = src.replace(e.anchor, e.replacement);
  }
  prepared.push({ path: fp.path, out: src, hadCRLF });
}
if (failed) {
  console.error('Ada penanda yang gagal. TIDAK ada file yang diubah.');
  process.exit(1);
}

copyFileSync(CSS_PATH, CSS_PATH + '.bak-iconfx');
writeFileSync(CSS_PATH, cssHadCRLF ? cssOut.replace(/\n/g, '\r\n') : cssOut, 'utf8');
console.log('OK:', CSS_PATH, cssAlready ? '(icon-fx sudah ada, dilewati)' : '(blok .icon-fx ditambahkan)');
for (const p of prepared) {
  copyFileSync(p.path, p.path + '.bak-iconfx');
  writeFileSync(p.path, p.hadCRLF ? p.out.replace(/\n/g, '\r\n') : p.out, 'utf8');
  console.log('OK:', p.path, '(backup .bak-iconfx)');
}
console.log('Selesai. Thumbnail sekarang transparan menyatu + animasi kilau-melayang.');
