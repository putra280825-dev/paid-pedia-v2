// Patch: ganti hero banner inline (statis) di apps/web/app/page.tsx dengan
// komponen HeroBannerCarousel (auto-slide 2 detik, titik saja, bisa swipe).
// - menambah import HeroBannerCarousel setelah import SiteNavbar
// - menghapus baris const heroBanner = banners[0];
// - mengganti blok {/* HERO / BANNER */} ... sampai sebelum {/* QUICK TRUST STRIP */}
// Tahan CRLF: line ending dinormalisasi saat diproses lalu dikembalikan seperti semula.
// Backup: page.tsx.bak-carousel. Berhenti tanpa menulis bila penanda tidak ketemu.
// Jalan: pnpm.cmd exec tsx scripts/patch-hero-carousel.ts
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';

const FILE = 'apps/web/app/page.tsx';
const IMPORT_ANCHOR = 'import SiteNavbar from "@/components/SiteNavbar";';
const HERO_START = '{/* HERO / BANNER */}';
const HERO_END = '{/* QUICK TRUST STRIP */}';
const HERO_BANNER_LINE = '  const heroBanner = banners[0];\n';

const raw = readFileSync(FILE, 'utf8');
const hadCRLF = raw.includes('\r\n');
let src = raw.replace(/\r\n/g, '\n');

// 1) Import komponen carousel
if (!src.includes(IMPORT_ANCHOR)) {
  console.error('Penanda import SiteNavbar tidak ditemukan. File TIDAK diubah.');
  process.exit(1);
}
if (!src.includes('HeroBannerCarousel')) {
  src = src.replace(
    IMPORT_ANCHOR,
    IMPORT_ANCHOR + '\nimport HeroBannerCarousel from "@/components/HeroBannerCarousel";'
  );
}

// 2) Hapus baris heroBanner (tidak dipakai lagi)
if (!src.includes(HERO_BANNER_LINE)) {
  console.error('Baris heroBanner tidak ditemukan. File TIDAK diubah.');
  process.exit(1);
}
src = src.replace(HERO_BANNER_LINE, '');

// 3) Ganti blok hero inline dengan komponen carousel
const i = src.indexOf(HERO_START);
const j = src.indexOf(HERO_END);
if (i === -1 || j === -1 || j <= i) {
  console.error('Penanda blok hero tidak ditemukan (start=' + i + ', end=' + j + '). File TIDAK diubah.');
  process.exit(1);
}

const replacement =
  HERO_START + '\n' +
  '      <section className="mx-auto max-w-[1440px] px-4 pt-5 sm:px-6 sm:pt-7 lg:px-10">\n' +
  '        <HeroBannerCarousel\n' +
  '          siteName={siteName}\n' +
  '          banners={banners.map((banner) => ({\n' +
  '            id: banner.id,\n' +
  '            title: banner.title,\n' +
  '            image: banner.image,\n' +
  '            link: banner.link,\n' +
  '          }))}\n' +
  '        />\n' +
  '      </section>\n\n      ';

copyFileSync(FILE, FILE + '.bak-carousel');
let out = src.slice(0, i) + replacement + src.slice(j);
if (hadCRLF) out = out.replace(/\n/g, '\r\n');
writeFileSync(FILE, out, 'utf8');
console.log('OK: hero inline homepage diganti HeroBannerCarousel. Backup: page.tsx.bak-carousel');
