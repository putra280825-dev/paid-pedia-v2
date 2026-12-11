// Migrasi gambar lama (folder uploads lokal) ke Vercel Blob + perbarui
// alamatnya di database lokal. Jalankan SEBELUM dump database ke Neon,
// supaya alamat Blob ikut terbawa ke database online.
//
// Yang dimigrasi: apps/web/public/uploads/{products,banners,qris}/*
// Kolom DB yang diperbarui bila nilainya persis /uploads/<folder>/<file>:
//   Category.icon, Category.backgroundImage
//   ProductType.icon, ProductType.backgroundImage
//   Product.thumbnail, Product.backgroundImage, Product.images[]
//   Banner.image
//   PaymentSetting.qrisImage
// Nilai yang sudah berupa URL http tidak disentuh. Path /uploads/ yang
// filenya tidak ditemukan lokal dilaporkan di akhir (tidak diubah).
//
// Persiapan:
//   pnpm.cmd add -Dw @vercel/blob
//   $env:BLOB_READ_WRITE_TOKEN = "<token dari Vercel Blob>"
// Jalan:
//   pnpm.cmd exec tsx scripts/migrate-images-to-blob.ts
// Mode intip (tanpa upload, tanpa ubah DB):
//   $env:DRY_RUN = "1"; pnpm.cmd exec tsx scripts/migrate-images-to-blob.ts
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { PrismaClient } from '@prisma/client';
import { put } from '@vercel/blob';

function loadEnvValue(key: string): string {
  if (process.env[key]) return process.env[key] as string;
  if (existsSync('.env')) {
    for (const line of readFileSync('.env', 'utf8').split(/\r?\n/)) {
      const m = line.match(new RegExp(`^\\s*${key}\\s*=\\s*(.+)\\s*$`));
      if (m) {
        let v = m[1].trim();
        if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
          v = v.slice(1, -1);
        }
        return v;
      }
    }
  }
  return '';
}

process.env.DATABASE_URL = loadEnvValue('DATABASE_URL');
const BLOB_TOKEN = loadEnvValue('BLOB_READ_WRITE_TOKEN');
const BLOB_STORE_ID = loadEnvValue('BLOB_STORE_ID');
const DRY_RUN = process.env.DRY_RUN === '1';
const prisma = new PrismaClient();

const CONTENT_TYPES: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
};

async function main() {
  if (!BLOB_TOKEN && !BLOB_STORE_ID && !DRY_RUN) {
    console.error('Token Blob kosong. Set $env:BLOB_READ_WRITE_TOKEN, atau $env:BLOB_STORE_ID + VERCEL_OIDC_TOKEN (dari vercel env pull).');
    process.exit(1);
  }

  // 1) Upload semua file uploads lokal ke Blob, bangun peta path -> URL.
  const map = new Map<string, string>();
  for (const folder of ['products', 'banners', 'qris']) {
    const dir = path.join('apps', 'web', 'public', 'uploads', folder);
    if (!existsSync(dir)) {
      console.log(`(lewati, folder tidak ada: ${dir})`);
      continue;
    }
    const files = readdirSync(dir).filter((f) => CONTENT_TYPES[path.extname(f).toLowerCase()]);
    console.log(`${folder}: ${files.length} file`);
    for (const fileName of files) {
      const localPath = `/uploads/${folder}/${fileName}`;
      if (DRY_RUN) {
        map.set(localPath, `(dry-run) blob://${folder}/${fileName}`);
        continue;
      }
      const buffer = readFileSync(path.join(dir, fileName));
      const blob = await put(`${folder}/${fileName}`, buffer, {
        access: 'public',
        contentType: CONTENT_TYPES[path.extname(fileName).toLowerCase()],
        addRandomSuffix: false,
        ...(BLOB_TOKEN ? { token: BLOB_TOKEN } : { storeId: BLOB_STORE_ID }),
      });
      map.set(localPath, blob.url);
    }
  }
  console.log(`Total terpetakan: ${map.size} gambar${DRY_RUN ? ' (dry-run)' : ''}`);

  // 2) Perbarui kolom-kolom gambar di database.
  const unmapped = new Set<string>();
  let updatedRows = 0;

  function remap(value: string | null): string | null {
    if (!value) return value;
    if (map.has(value)) return map.get(value) as string;
    if (value.startsWith('/uploads/')) unmapped.add(value);
    return value;
  }

  async function updateModel<T extends { id: string }>(
    label: string,
    rows: T[],
    build: (row: T) => Record<string, unknown> | null,
    apply: (id: string, data: Record<string, unknown>) => Promise<unknown>
  ) {
    let count = 0;
    for (const row of rows) {
      const data = build(row);
      if (!data) continue;
      count += 1;
      if (!DRY_RUN) await apply(row.id, data);
    }
    console.log(`${label}: ${count} baris ${DRY_RUN ? 'akan' : ''} diperbarui`);
    updatedRows += count;
  }

  const categories = await prisma.category.findMany({
    select: { id: true, icon: true, backgroundImage: true },
  });
  await updateModel('Category', categories, (r) => {
    const icon = remap(r.icon);
    const backgroundImage = remap(r.backgroundImage);
    return icon !== r.icon || backgroundImage !== r.backgroundImage
      ? { icon, backgroundImage }
      : null;
  }, (id, data) => prisma.category.update({ where: { id }, data }));

  const productTypes = await prisma.productType.findMany({
    select: { id: true, icon: true, backgroundImage: true },
  });
  await updateModel('ProductType', productTypes, (r) => {
    const icon = remap(r.icon);
    const backgroundImage = remap(r.backgroundImage);
    return icon !== r.icon || backgroundImage !== r.backgroundImage
      ? { icon, backgroundImage }
      : null;
  }, (id, data) => prisma.productType.update({ where: { id }, data }));

  const products = await prisma.product.findMany({
    select: { id: true, thumbnail: true, backgroundImage: true, images: true },
  });
  await updateModel('Product', products, (r) => {
    const thumbnail = remap(r.thumbnail);
    const backgroundImage = remap(r.backgroundImage);
    const images = r.images.map((img) => remap(img) as string);
    const changed =
      thumbnail !== r.thumbnail ||
      backgroundImage !== r.backgroundImage ||
      images.some((img, i) => img !== r.images[i]);
    return changed ? { thumbnail, backgroundImage, images } : null;
  }, (id, data) => prisma.product.update({ where: { id }, data }));

  const banners = await prisma.banner.findMany({ select: { id: true, image: true } });
  await updateModel('Banner', banners, (r) => {
    const image = remap(r.image);
    return image !== r.image ? { image } : null;
  }, (id, data) => prisma.banner.update({ where: { id }, data }));

  const settings = await prisma.paymentSetting.findMany({
    select: { id: true, qrisImage: true },
  });
  await updateModel('PaymentSetting', settings, (r) => {
    const qrisImage = remap(r.qrisImage);
    return qrisImage !== r.qrisImage ? { qrisImage } : null;
  }, (id, data) => prisma.paymentSetting.update({ where: { id }, data }));

  console.log(`Selesai. ${updatedRows} baris ${DRY_RUN ? 'akan' : 'sudah'} diperbarui.`);
  if (unmapped.size > 0) {
    console.log(`\nPERINGATAN: ${unmapped.size} path /uploads/ di DB tidak ada filenya lokal:`);
    for (const p of unmapped) console.log('  ', p);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
