// Perbaikan susulan fitur galeri (3 titik, semua berbasis baris):
//   A. createProduct.ts + updateproduct.ts: patch-admin-gallery kemarin
//      menyisipkan "thumbnail," padahal blok data ASLI sudah punya
//      "thumbnail," (barisnya hilang di paste chat) -> dobel, tsc TS1117.
//      Di sini: hapus SATU baris thumbnail, yang menempel sebelum
//      backgroundImage, (yang disisipkan patch), sisakan aslinya.
//   B. categories/[slug]/page.tsx: "category.orderFormType" di dalam
//      ProductCard memicu 'category possibly null' -> ganti ke
//      product.category.orderFormType (relasi produk, tidak nullable).
//   C. products/[slug]/page.tsx: pasang galeri di hero detail — jangkar
//      lewat baris unik "max-h-[240px]" (span icon-fx ada 2x di file ini),
//      naik ke baris <span> pembungkusnya, lalu operasi seperti sebelumnya.
// Semua langkah diverifikasi; yang gagal TIDAK diubah dan dilaporkan.
// Backup: <file>.bak-fix. Tahan CRLF.
// Jalan: pnpm.cmd exec tsx scripts/patch-gallery-fixes.ts
// SYARAT: db push kolom images SUDAH jalan (client Prisma kenal images).
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';

let anyFail = false;

function load(path: string) {
  const raw = readFileSync(path, 'utf8');
  return { hadCRLF: raw.includes('\r\n'), src: raw.replace(/\r\n/g, '\n') };
}
function save(path: string, src: string, hadCRLF: boolean) {
  copyFileSync(path, path + '.bak-fix');
  writeFileSync(path, hadCRLF ? src.replace(/\n/g, '\r\n') : src, 'utf8');
  console.log('OK:', path, '(backup .bak-fix)');
}

// ---------- A. Hapus thumbnail, dobel di blok data ----------
function dedupeThumbnail(path: string) {
  const { hadCRLF, src } = load(path);
  const lines = src.split('\n');
  const pairs: number[] = [];
  for (let i = 0; i < lines.length - 1; i++) {
    if (lines[i].trim() === 'price,' && lines[i + 1].trim() === 'stock,') pairs.push(i);
  }
  if (pairs.length !== 1) {
    console.error(`GAGAL A: pasangan price,/stock, ditemukan ${pairs.length}x di ${path}`);
    anyFail = true;
    return;
  }
  let bg = -1;
  for (let j = pairs[0] + 2; j < Math.min(pairs[0] + 10, lines.length); j++) {
    if (lines[j].trim() === 'backgroundImage,') { bg = j; break; }
  }
  if (bg === -1) {
    console.error(`GAGAL A: backgroundImage, tidak ditemukan di ${path}`);
    anyFail = true;
    return;
  }
  const thumbs: number[] = [];
  for (let j = pairs[0]; j <= bg; j++) {
    if (lines[j].trim() === 'thumbnail,') thumbs.push(j);
  }
  if (thumbs.length === 1) {
    console.log(`LEWATI A: ${path} — thumbnail, hanya 1x, tidak ada yang dobel.`);
    return;
  }
  if (thumbs.length !== 2 || lines[bg - 1].trim() !== 'thumbnail,') {
    console.error(`GAGAL A: pola thumbnail, tidak terduga (${thumbs.length}x) di ${path}. Tidak diubah.`);
    anyFail = true;
    return;
  }
  lines.splice(bg - 1, 1); // hapus sisipan patch (yang menempel ke backgroundImage,)
  save(path, lines.join('\n'), hadCRLF);
}
dedupeThumbnail('apps/admin/app/dashboard/products/actions/createProduct.ts');
dedupeThumbnail('apps/admin/app/dashboard/products/actions/updateproduct.ts');

// ---------- B. category -> product.category di kartu akun ----------
{
  const PATH = 'apps/web/app/categories/[slug]/page.tsx';
  const { hadCRLF, src } = load(PATH);
  const lines = src.split('\n');
  const hits: number[] = [];
  lines.forEach((ln, i) => {
    if (ln.includes('category.orderFormType === "ACCOUNT"')) hits.push(i);
  });
  if (hits.length !== 1) {
    console.error(`GAGAL B: baris category.orderFormType ditemukan ${hits.length}x (harus 1x) di ${PATH}`);
    anyFail = true;
  } else {
    lines[hits[0]] = lines[hits[0]].replace(
      'category.orderFormType',
      'product.category.orderFormType'
    );
    save(PATH, lines.join('\n'), hadCRLF);
  }
}

// ---------- C. Galeri di hero detail produk ----------
{
  const PATH = 'apps/web/app/products/[slug]/page.tsx';
  const { hadCRLF, src } = load(PATH);
  let out = src;
  const importAnchor = 'import SiteNavbar from "@/components/SiteNavbar";';
  if (!out.includes('ProductGallery')) {
    const count = out.split(importAnchor).length - 1;
    if (count !== 1) {
      console.error(`GAGAL C: penanda import SiteNavbar ditemukan ${count}x di ${PATH}`);
      anyFail = true;
      out = '';
    } else {
      out = out.replace(importAnchor, importAnchor + '\nimport ProductGallery from "@/components/ProductGallery";');
    }
  }
  if (out) {
    const lines = out.split('\n');
    const hits: number[] = [];
    lines.forEach((ln, i) => {
      if (ln.includes('max-h-[240px]')) hits.push(i);
    });
    if (hits.length !== 1) {
      console.error(`GAGAL C: baris max-h-[240px] ditemukan ${hits.length}x (harus 1x) di ${PATH}`);
      anyFail = true;
    } else {
      const c = hits[0]; // baris className img hero
      // Naik ke baris <span className="icon-fx ..."> pembungkus (maks 6 baris ke atas)
      let s = -1;
      for (let j = c; j >= Math.max(0, c - 6); j--) {
        if (lines[j].includes('<span') && lines[j].includes('icon-fx')) { s = j; break; }
      }
      // Baris kondisi {product.thumbnail ? ( di atas span (maks 3 baris)
      let cond = -1;
      if (s !== -1) {
        for (let j = s - 1; j >= Math.max(0, s - 3); j--) {
          if (lines[j].trim() === '{product.thumbnail ? (') { cond = j; break; }
        }
      }
      // Ujung blok span: </span> pertama sesudah baris className
      let e = -1;
      for (let j = c; j < Math.min(c + 6, lines.length); j++) {
        if (lines[j].trim() === '</span>') { e = j; break; }
      }
      if (s === -1 || cond === -1 || e === -1) {
        console.error(`GAGAL C: struktur hero tidak lengkap (span=${s}, cond=${cond}, end=${e}) di ${PATH}`);
        console.error('Baris sekitar target:\n' + lines.slice(Math.max(0, c - 8), c + 6).join('\n'));
        anyFail = true;
      } else {
        const ind = lines[s].match(/^\s*/)?.[0] ?? '                ';
        const i1 = ind + '  ', i2 = ind + '    ';
        const condInd = lines[cond].match(/^\s*/)?.[0] ?? ind;
        lines[cond] = `${condInd}{(product.images && product.images.length > 0) || product.thumbnail ? (`;
        const block = [
          `${ind}{product.images && product.images.length > 0 ? (`,
          `${i1}<div className="relative z-10 w-full max-w-[680px]">`,
          `${i2}<ProductGallery images={product.images} name={product.name} variant="detail" />`,
          `${i1}</div>`,
          `${ind}) : (`,
          ...lines.slice(s, e + 1),
          `${ind})}`,
        ];
        lines.splice(s, e - s + 1, ...block);
        save(PATH, lines.join('\n'), hadCRLF);
      }
    }
  }
}

if (anyFail) {
  console.error('Ada langkah yang gagal — yang OK di atas sudah tersimpan, yang gagal TIDAK diubah.');
  process.exit(1);
}
console.log('Selesai. Semua perbaikan galeri terpasang.');
