// Patch tampilan toko untuk produk AKUN: foto besar bisa digeser, tanpa ikon.
// File:
//   1. apps/web/app/categories/[slug]/page.tsx
//      - import ProductGallery
//      - di awal ProductCard: bila kategori mode ACCOUNT dan produk punya
//        foto galeri -> kartu khusus (galeri lebar di atas + teks di bawah
//        sebagai Link). Kartu produk biasa tidak berubah.
//   2. apps/web/app/products/[slug]/page.tsx
//      - import ProductGallery
//      - hero detail: bila produk punya foto galeri -> tampilkan galeri
//        besar (bisa digeser) menggantikan ikon hero; selain itu tetap.
// Penanda berupa baris tunggal / pencarian berbasis baris (tahan selisih
// spasi & baris kosong tak polos). Gagal = tidak ada file yang diubah.
// Backup: <file>.bak-gallery. Tahan CRLF.
// Jalan: pnpm.cmd exec tsx scripts/patch-web-account-layout.ts
// SYARAT: ProductGallery.tsx sudah tersalin ke apps/web/components/ dan
// kolom Product.images sudah masuk DB (db push) agar tsc lolos.
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';

const L = (...lines: string[]) => lines.join('\n');
let failed = false;

function load(path: string) {
  const raw = readFileSync(path, 'utf8');
  return { raw, hadCRLF: raw.includes('\r\n'), src: raw.replace(/\r\n/g, '\n') };
}
function save(path: string, src: string, hadCRLF: boolean) {
  copyFileSync(path, path + '.bak-gallery');
  writeFileSync(path, hadCRLF ? src.replace(/\n/g, '\r\n') : src, 'utf8');
  console.log('OK:', path, '(backup .bak-gallery)');
}
function addImport(src: string, path: string): string | null {
  const anchor = 'import SiteNavbar from "@/components/SiteNavbar";';
  const count = src.split(anchor).length - 1;
  if (count !== 1) {
    console.error(`GAGAL: penanda import SiteNavbar ditemukan ${count}x (harus 1x) di ${path}`);
    return null;
  }
  if (src.includes('ProductGallery')) {
    console.error(`GAGAL: ${path} sepertinya SUDAH pernah dipatch (ada ProductGallery).`);
    return null;
  }
  return src.replace(anchor, anchor + '\nimport ProductGallery from "@/components/ProductGallery";');
}

// ---------- 1. Halaman kategori ----------
const CAT = 'apps/web/app/categories/[slug]/page.tsx';
{
  const { hadCRLF, src } = load(CAT);
  let out = addImport(src, CAT);
  if (out === null) failed = true;
  else {
    const lines = out.split('\n');
    // Cari fungsi ProductCard lalu "return (" pertamanya
    const fnIdx = lines.findIndex((ln) => ln.includes('function ProductCard({'));
    let retIdx = -1;
    if (fnIdx !== -1) {
      for (let j = fnIdx + 1; j < Math.min(fnIdx + 10, lines.length); j++) {
        if (lines[j].trim() === 'return (') { retIdx = j; break; }
      }
    }
    if (fnIdx === -1 || retIdx === -1) {
      console.error(`GAGAL: fungsi ProductCard / return-nya tidak ditemukan di ${CAT}`);
      failed = true;
    } else {
      const ind = lines[retIdx].match(/^\s*/)?.[0] ?? '    ';
      const i1 = ind, i2 = ind + '  ', i3 = ind + '    ', i4 = ind + '      ', i5 = ind + '        ';
      const block = [
        `${i1}const isAccountCard = category.orderFormType === "ACCOUNT";`,
        `${i1}const galleryImages = product.images ?? [];`,
        ``,
        `${i1}if (isAccountCard && galleryImages.length > 0) {`,
        `${i2}return (`,
        `${i3}<article className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-white/10 bg-[#202023] transition duration-200 hover:-translate-y-1 hover:border-yellow-300/45 hover:bg-[#252529]">`,
        `${i4}<ProductGallery images={galleryImages} name={product.name} variant="card" />`,
        ``,
        `${i4}<Link href={\`/products/\${product.slug}\`} className="flex flex-1 flex-col p-3 sm:p-4">`,
        `${i5}<p className="mb-1 line-clamp-1 text-[9px] font-extrabold uppercase tracking-wide text-yellow-300 sm:text-[10px]">`,
        `${i5}  {product.productType?.name ?? categoryName}`,
        `${i5}</p>`,
        ``,
        `${i5}<h4 className="line-clamp-2 min-h-10 text-xs font-extrabold leading-5 sm:text-sm">`,
        `${i5}  {product.name}`,
        `${i5}</h4>`,
        ``,
        `${i5}<div className="mt-auto flex items-end justify-between gap-2 border-t border-white/[0.08] pt-3">`,
        `${i5}  <div className="min-w-0">`,
        `${i5}    <p className="text-[9px] text-zinc-500 sm:text-[10px]">Harga</p>`,
        ``,
        `${i5}    <p className="mt-1 truncate text-xs font-black text-yellow-300 sm:text-base">`,
        `${i5}      {money(product.price)}`,
        `${i5}    </p>`,
        `${i5}  </div>`,
        ``,
        `${i5}  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-yellow-300 text-black transition group-hover:bg-yellow-200">`,
        `${i5}    <ArrowRight className="h-4 w-4" />`,
        `${i5}  </span>`,
        `${i5}</div>`,
        `${i4}</Link>`,
        `${i3}</article>`,
        `${i2});`,
        `${i1}}`,
        ``,
      ];
      lines.splice(retIdx, 0, ...block);
      out = lines.join('\n');
      if (!failed) save(CAT, out, hadCRLF);
    }
  }
}

// ---------- 2. Halaman detail produk ----------
const DET = 'apps/web/app/products/[slug]/page.tsx';
if (!failed) {
  const { hadCRLF, src } = load(DET);
  let out = addImport(src, DET);
  if (out === null) failed = true;
  else {
    const lines = out.split('\n');
    const hits: number[] = [];
    lines.forEach((ln, i) => {
      if (ln.includes('icon-fx relative z-10 max-w-[85%]')) hits.push(i);
    });
    if (hits.length !== 1) {
      console.error(`GAGAL: baris span hero ditemukan ${hits.length}x (harus 1x) di ${DET}`);
      failed = true;
    } else {
      const s = hits[0];
      const expect = ['<img', 'src={product.thumbnail}', 'alt={product.name}'];
      const okStruct =
        (lines[s + 1] ?? '').trim() === expect[0] &&
        (lines[s + 2] ?? '').trim() === expect[1] &&
        (lines[s + 3] ?? '').trim() === expect[2] &&
        (lines[s + 4] ?? '').trim().startsWith('className="icon-fx-img') &&
        (lines[s + 5] ?? '').trim() === '/>' &&
        (lines[s + 6] ?? '').trim() === '</span>';
      // Baris kondisi {product.thumbnail ? ( harus tepat di atas span
      let cond = -1;
      for (let j = s - 1; j >= Math.max(0, s - 3); j--) {
        if (lines[j].trim() === '{product.thumbnail ? (') { cond = j; break; }
      }
      if (!okStruct || cond === -1) {
        console.error(`GAGAL: struktur hero detail tidak sesuai dugaan di ${DET} (struct=${okStruct}, cond=${cond})`);
        console.error('Baris di sekitar target:\n' + lines.slice(Math.max(0, s - 3), s + 8).join('\n'));
        failed = true;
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
          `${i1}<span className="icon-fx relative z-10 max-w-[85%]">`,
          `${i2}<img`,
          `${i2}  src={product.thumbnail}`,
          `${i2}  alt={product.name}`,
          `${i2}  className="icon-fx-img max-h-[240px] w-auto object-contain sm:max-h-[340px] lg:max-h-[390px]"`,
          `${i1}  />`,
          `${i1}</span>`,
          `${ind})}`,
        ];
        lines.splice(s, 7, ...block);
        out = lines.join('\n');
        save(DET, out, hadCRLF);
      }
    }
  }
}

if (failed) {
  console.error('Ada penanda yang gagal. Periksa file mana yang sudah OK di atas; yang gagal TIDAK diubah.');
  process.exit(1);
}
console.log('Selesai. Kartu akun + galeri detail produk sudah terpasang.');
