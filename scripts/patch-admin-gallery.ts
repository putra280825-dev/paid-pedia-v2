// Patch admin produk: upload FOTO GALERI (banyak file) untuk produk akun. v2.
// v1 gagal aman di 2 penanda blok data Prisma (baris kosong di file asli
// ternyata tidak polos) — v2 memakai pencarian berbasis baris untuk blok
// data (cari pasangan price,/stock, lalu sisipkan thumbnail, + images, di
// sekitar baris backgroundImage, dengan indentasi dari file sendiri).
// File yang disentuh:
//   1. actions/createProduct.ts  — galeri getAll + simpan; create menyimpan
//      images[] + thumbnail (BUG LAMA: thumbnail tidak pernah disimpan ke DB).
//   2. actions/updateproduct.ts  — galeri ditambah, checkbox removeGallery
//      untuk hapus foto; bug thumbnail sama diperbaiki.
//   3. new/ProductForm.tsx       — input "gallery" multiple.
//   4. [id]/edit/ProductEditForm.tsx — foto existing + checkbox hapus + input.
//   5. [id]/edit/page.tsx        — teruskan product.images ke form edit.
// Semua penanda diverifikasi dulu; satu gagal = TIDAK ada file yang diubah.
// Backup per file: <file>.bak-gallery. Tahan CRLF.
// Jalan: pnpm.cmd exec tsx scripts/patch-admin-gallery.ts
// SYARAT: kolom Product.images sudah masuk DB (patch-product-images + db push).
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';

type Edit = { anchor: string; replacement: string };
type FilePatch = { path: string; edits: Edit[]; dataBlock?: boolean };
const L = (...lines: string[]) => lines.join('\n');

const patches: FilePatch[] = [
  {
    path: 'apps/admin/app/dashboard/products/actions/createProduct.ts',
    dataBlock: true,
    edits: [
      {
        anchor: L(
          '  const backgroundFile = formData.get(',
          '    "backgroundImage"',
          '  ) as File | null;'
        ),
        replacement: L(
          '  const backgroundFile = formData.get(',
          '    "backgroundImage"',
          '  ) as File | null;',
          '',
          '  const galleryFiles = formData.getAll("gallery");'
        ),
      },
      {
        anchor: L(
          '  if (',
          '    backgroundFile &&',
          '    backgroundFile instanceof File &&',
          '    backgroundFile.size > 0',
          '  ) {',
          '    backgroundImage =',
          '      await saveProductImage(backgroundFile);',
          '  }'
        ),
        replacement: L(
          '  if (',
          '    backgroundFile &&',
          '    backgroundFile instanceof File &&',
          '    backgroundFile.size > 0',
          '  ) {',
          '    backgroundImage =',
          '      await saveProductImage(backgroundFile);',
          '  }',
          '',
          '  const images: string[] = [];',
          '',
          '  for (const f of galleryFiles) {',
          '    if (f instanceof File && f.size > 0) {',
          '      images.push(await saveProductImage(f));',
          '    }',
          '  }',
          '',
          '  if (!thumbnail && images.length > 0) {',
          '    thumbnail = images[0];',
          '  }'
        ),
      },
    ],
  },
  {
    path: 'apps/admin/app/dashboard/products/actions/updateproduct.ts',
    dataBlock: true,
    edits: [
      {
        anchor: L(
          '  const backgroundFile = formData.get(',
          '    "backgroundImage"',
          '  ) as File | null;'
        ),
        replacement: L(
          '  const backgroundFile = formData.get(',
          '    "backgroundImage"',
          '  ) as File | null;',
          '',
          '  const galleryFiles = formData.getAll("gallery");',
          '',
          '  const removeGallery = formData',
          '    .getAll("removeGallery")',
          '    .map((v) => String(v));'
        ),
      },
      {
        anchor: L(
          '  if (',
          '    backgroundFile &&',
          '    backgroundFile instanceof File &&',
          '    backgroundFile.size > 0',
          '  ) {',
          '    backgroundImage =',
          '      await saveProductImage(',
          '        backgroundFile',
          '      );',
          '  }'
        ),
        replacement: L(
          '  if (',
          '    backgroundFile &&',
          '    backgroundFile instanceof File &&',
          '    backgroundFile.size > 0',
          '  ) {',
          '    backgroundImage =',
          '      await saveProductImage(',
          '        backgroundFile',
          '      );',
          '  }',
          '',
          '  let images = (product.images ?? []).filter(',
          '    (img) => !removeGallery.includes(img)',
          '  );',
          '',
          '  for (const f of galleryFiles) {',
          '    if (f instanceof File && f.size > 0) {',
          '      images.push(',
          '        await saveProductImage(f)',
          '      );',
          '    }',
          '  }',
          '',
          '  if (!thumbnail && images.length > 0) {',
          '    thumbnail = images[0];',
          '  }'
        ),
      },
    ],
  },
  {
    path: 'apps/admin/app/dashboard/products/new/ProductForm.tsx',
    edits: [
      {
        anchor: L('      {/* KATEGORI */}'),
        replacement: L(
          '      {/* FOTO GALERI (PRODUK AKUN) */}',
          '      <div>',
          '        <label className="mb-2 block text-sm text-zinc-400">',
          '          Foto Galeri (khusus produk akun)',
          '        </label>',
          '',
          '        <input',
          '          name="gallery"',
          '          type="file"',
          '          multiple',
          '          accept="image/png,image/jpeg,image/jpg,image/webp"',
          '          className="w-full rounded-lg bg-zinc-800 p-3 text-sm text-zinc-300"',
          '        />',
          '',
          '        <p className="mt-2 text-xs text-zinc-500">',
          '          Bisa pilih banyak foto sekaligus (screenshot profil, skin, rank).',
          '          Di toko, foto produk akun tampil besar dan bisa digeser.',
          '          Foto pertama jadi sampul.',
          '        </p>',
          '      </div>',
          '',
          '      {/* KATEGORI */}'
        ),
      },
    ],
  },
  {
    path: 'apps/admin/app/dashboard/products/[id]/edit/ProductEditForm.tsx',
    edits: [
      {
        anchor: L(
          '    price: number;',
          '    stock: number;',
          '  };'
        ),
        replacement: L(
          '    price: number;',
          '    stock: number;',
          '    images?: string[];',
          '  };'
        ),
      },
      {
        anchor: L('      {/* KATEGORI */}'),
        replacement: L(
          '      {/* FOTO GALERI (PRODUK AKUN) */}',
          '      <div>',
          '        <label className="mb-2 block text-sm text-zinc-400">',
          '          Foto Galeri (khusus produk akun)',
          '        </label>',
          '',
          '        {product.images && product.images.length > 0 && (',
          '          <div className="mb-3 grid grid-cols-3 gap-3">',
          '            {product.images.map((src) => (',
          '              <label key={src} className="block">',
          '                <img',
          '                  src={src}',
          '                  alt={product.name}',
          '                  className="h-24 w-full rounded-xl border border-zinc-700 object-cover"',
          '                />',
          '                <span className="mt-1.5 flex items-center gap-1.5 text-xs text-zinc-400">',
          '                  <input type="checkbox" name="removeGallery" value={src} />',
          '                  Hapus foto ini',
          '                </span>',
          '              </label>',
          '            ))}',
          '          </div>',
          '        )}',
          '',
          '        <input',
          '          name="gallery"',
          '          type="file"',
          '          multiple',
          '          accept="image/png,image/jpeg,image/jpg,image/webp"',
          '          className="w-full rounded-lg bg-zinc-800 p-3 text-sm text-zinc-300"',
          '        />',
          '',
          '        <p className="mt-2 text-xs text-zinc-500">',
          '          Upload untuk menambah foto galeri. Centang "Hapus foto ini"',
          '          untuk membuang foto yang sudah ada.',
          '        </p>',
          '      </div>',
          '',
          '      {/* KATEGORI */}'
        ),
      },
    ],
  },
  {
    path: 'apps/admin/app/dashboard/products/[id]/edit/page.tsx',
    edits: [], // ditangani lineBasedEdit di bawah (penanda blok v2 gagal 0x)
  },
];

// Berbasis baris: sisipkan "images: product.images," tepat setelah baris
// "productTypeId: product.productTypeId," di edit/page.tsx.
function patchEditPage(src: string, path: string): string | null {
  const lines = src.split('\n');
  const hits: number[] = [];
  lines.forEach((ln, i) => {
    if (ln.trim() === 'productTypeId: product.productTypeId,') hits.push(i);
  });
  if (hits.length !== 1) {
    console.error(`GAGAL: baris productTypeId di ${path} ditemukan ${hits.length}x (harus 1x)`);
    return null;
  }
  const i = hits[0];
  if ((lines[i + 1] ?? '').trim() === 'images: product.images,') {
    console.error(`GAGAL: ${path} sepertinya SUDAH pernah dipatch (ada images: product.images,).`);
    return null;
  }
  const indent = lines[i].match(/^\s*/)?.[0] ?? '          ';
  lines.splice(i + 1, 0, `${indent}images: product.images,`);
  return lines.join('\n');
}

// Blok data Prisma berbasis baris: cari pasangan "price," + "stock,",
// lalu baris "backgroundImage," sesudahnya; sisipkan thumbnail, sebelum
// dan images, sesudah baris itu (indentasi mengikuti baris tersebut).
function patchDataBlock(src: string, path: string): string | null {
  const lines = src.split('\n');
  const pairs: number[] = [];
  for (let i = 0; i < lines.length - 1; i++) {
    if (lines[i].trim() === 'price,' && lines[i + 1].trim() === 'stock,') pairs.push(i);
  }
  if (pairs.length !== 1) {
    console.error(`GAGAL: pasangan price,/stock, ditemukan ${pairs.length}x (harus 1x) di ${path}`);
    return null;
  }
  let bg = -1;
  for (let j = pairs[0] + 2; j < Math.min(pairs[0] + 8, lines.length); j++) {
    if (lines[j].trim() === 'backgroundImage,') { bg = j; break; }
  }
  if (bg === -1) {
    console.error(`GAGAL: baris backgroundImage, tidak ditemukan setelah blok data di ${path}`);
    return null;
  }
  if ((lines[bg + 1] ?? '').trim() === 'images,') {
    console.error(`GAGAL: blok data di ${path} sepertinya SUDAH pernah dipatch (ada images,).`);
    return null;
  }
  const indent = lines[bg].match(/^\s*/)?.[0] ?? '      ';
  lines.splice(bg, 1, `${indent}thumbnail,`, lines[bg], `${indent}images,`);
  return lines.join('\n');
}

// --- Verifikasi + terapkan semua dulu di memori; tulis hanya bila semua lolos ---
const prepared: Array<{ path: string; out: string; hadCRLF: boolean }> = [];
let failed = false;

for (const fp of patches) {
  const raw = readFileSync(fp.path, 'utf8');
  const hadCRLF = raw.includes('\r\n');
  let src = raw.replace(/\r\n/g, '\n');
  for (const e of fp.edits) {
    const count = src.split(e.anchor).length - 1;
    if (count !== 1) {
      console.error(`GAGAL: penanda ditemukan ${count}x (harus 1x) di ${fp.path}:\n  ${e.anchor.split('\n')[0]}...`);
      failed = true;
      continue;
    }
    src = src.replace(e.anchor, e.replacement);
  }
  if (fp.dataBlock) {
    const out = patchDataBlock(src, fp.path);
    if (out === null) failed = true;
    else src = out;
  }
  if (fp.path.endsWith('edit/page.tsx')) {
    const out = patchEditPage(src, fp.path);
    if (out === null) failed = true;
    else src = out;
  }
  prepared.push({ path: fp.path, out: src, hadCRLF });
}

if (failed) {
  console.error('Ada penanda yang gagal. TIDAK ada file yang diubah.');
  process.exit(1);
}

for (const p of prepared) {
  copyFileSync(p.path, p.path + '.bak-gallery');
  writeFileSync(p.path, p.hadCRLF ? p.out.replace(/\n/g, '\r\n') : p.out, 'utf8');
  console.log('OK:', p.path, '(backup .bak-gallery)');
}
console.log('Selesai. Form produk admin sekarang bisa upload foto galeri (banyak file).');
