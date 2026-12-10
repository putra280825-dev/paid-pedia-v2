// Galeri detail produk jadi FULL-BLEED memenuhi area hero.
//   1. apps/web/components/ProductGallery.tsx: tambah prop "fill" —
//      galeri mengisi penuh wadahnya (tinggi 100%, tanpa aspect 16/9,
//      tanpa border/rounded sendiri), titik navigasi naik ke bottom-16
//      agar tidak tertutup bar info bawah hero.
//   2. apps/web/app/products/[slug]/page.tsx: blok hero ditulis ulang —
//      bila produk punya foto galeri, galeri dirender sebagai lapisan
//      absolute inset-0 -z-10 (di atas background, di bawah badge & bar
//      bawah yang memang melayang). Sisanya (ikon / fallback) tetap.
// Semua penanda diverifikasi dulu; gagal = tidak ada file yang diubah.
// Backup: <file>.bak-full. Tahan CRLF.
// Jalan: pnpm.cmd exec tsx scripts/patch-gallery-fullbleed.ts
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';

function load(path: string) {
  const raw = readFileSync(path, 'utf8');
  return { hadCRLF: raw.includes('\r\n'), src: raw.replace(/\r\n/g, '\n') };
}
function save(path: string, src: string, hadCRLF: boolean) {
  copyFileSync(path, path + '.bak-full');
  writeFileSync(path, hadCRLF ? src.replace(/\n/g, '\r\n') : src, 'utf8');
  console.log('OK:', path, '(backup .bak-full)');
}
function rep(src: string, anchor: string, replacement: string, path: string): string | null {
  const count = src.split(anchor).length - 1;
  if (count !== 1) {
    console.error(`GAGAL: penanda ditemukan ${count}x (harus 1x) di ${path}: ${anchor.slice(0, 60)}`);
    return null;
  }
  return src.replace(anchor, replacement);
}

// ---------- 1. ProductGallery: prop fill ----------
const GAL = 'apps/web/components/ProductGallery.tsx';
const g = load(GAL);
let gOut: string | null = g.src;
if (gOut.includes('fill?: boolean')) {
  console.error(`GAGAL: ${GAL} sepertinya SUDAH pernah dipatch (ada fill?: boolean).`);
  gOut = null;
}
const gEdits: Array<[string, string]> = [
  ['  variant?: "card" | "detail";', '  variant?: "card" | "detail";\n  fill?: boolean;'],
  ['  variant = "card",', '  variant = "card",\n  fill = false,'],
  ['        "relative w-full overflow-hidden " +', '        "relative w-full overflow-hidden " + (fill ? "h-full " : "") +'],
  ['          ? "rounded-2xl border border-white/10"', '          ? (fill ? "" : "rounded-2xl border border-white/10")'],
  ['className="flex transition-transform duration-500 ease-out"', 'className={"flex transition-transform duration-500 ease-out" + (fill ? " h-full" : "")}'],
  ['className="aspect-[16/9] w-full flex-none object-cover"', 'className={(fill ? "h-full" : "aspect-[16/9]") + " w-full flex-none object-cover"}'],
  ['className="absolute bottom-2.5 left-1/2 flex -translate-x-1/2 gap-1.5"', 'className={"absolute left-1/2 flex -translate-x-1/2 gap-1.5 " + (fill ? "bottom-16" : "bottom-2.5")}'],
];
if (gOut !== null) {
  for (const [a, r] of gEdits) {
    gOut = rep(gOut, a, r, GAL);
    if (gOut === null) break;
  }
}

// ---------- 2. Detail produk: blok hero ----------
const DET = 'apps/web/app/products/[slug]/page.tsx';
const d = load(DET);
let dOut: string | null = null;
{
  const lines = d.src.split('\n');
  const hits: number[] = [];
  lines.forEach((ln, i) => {
    if (ln.trim() === '{(product.images && product.images.length > 0) || product.thumbnail ? (') hits.push(i);
  });
  if (hits.length !== 1) {
    console.error(`GAGAL: baris awal blok hero ditemukan ${hits.length}x (harus 1x) di ${DET}`);
  } else {
    const s = hits[0];
    const ok =
      (lines[s + 4] ?? '').includes('ProductGallery') &&
      (lines[s + 4] ?? '').includes('variant="detail"') &&
      (lines[s + 16] ?? '').trim() === ') : (' &&
      (lines[s + 18] ?? '').includes('Gamepad2') &&
      (lines[s + 20] ?? '').trim() === ')}';
    if (!ok) {
      console.error(`GAGAL: struktur blok hero tidak sesuai dugaan di ${DET}. Tidak diubah.`);
      console.error('Baris blok saat ini:\n' + lines.slice(s, s + 21).join('\n'));
    } else {
      const ind = lines[s].match(/^\s*/)?.[0] ?? '              ';
      const i1 = ind + '  ', i2 = ind + '    ';
      const block = [
        `${ind}{product.images && product.images.length > 0 ? (`,
        `${i1}<div className="absolute inset-0 -z-10">`,
        `${i2}<ProductGallery images={product.images} name={product.name} variant="detail" fill />`,
        `${i1}</div>`,
        `${ind}) : product.thumbnail ? (`,
        `${i1}<span className="icon-fx relative z-10 max-w-[85%]">`,
        `${i2}<img`,
        `${i2}  src={product.thumbnail ?? undefined}`,
        `${i2}  alt={product.name}`,
        `${i2}  className="icon-fx-img max-h-[240px] w-auto object-contain sm:max-h-[340px] lg:max-h-[390px]"`,
        `${i1}  />`,
        `${i1}</span>`,
        `${ind}) : (`,
        `${i1}<div className="relative z-10 flex h-32 w-32 items-center justify-center rounded-3xl border border-white/10 bg-black/30 text-yellow-300 shadow-2xl sm:h-40 sm:w-40">`,
        `${i2}<Gamepad2 className="h-14 w-14 sm:h-16 sm:w-16" />`,
        `${i1}</div>`,
        `${ind})}`,
      ];
      lines.splice(s, 21, ...block);
      dOut = lines.join('\n');
    }
  }
}

if (gOut === null || dOut === null) {
  console.error('Ada penanda yang gagal. TIDAK ada file yang diubah.');
  process.exit(1);
}
save(GAL, gOut, g.hadCRLF);
save(DET, dOut, d.hadCRLF);
console.log('Selesai. Galeri detail sekarang full-bleed memenuhi hero.');
