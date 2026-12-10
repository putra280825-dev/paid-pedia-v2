// Patch penyimpanan gambar ke Vercel Blob (persiapan deploy Vercel).
// Prinsip: SATU fungsi storeImage() di @paidpedia/storage.
//   - Ada env BLOB_READ_WRITE_TOKEN (di Vercel): upload ke Vercel Blob,
//     return URL publik https://...public.blob.vercel-storage.com/...
//   - Tidak ada token (dev lokal): tulis ke public/uploads kedua app
//     seperti sebelumnya, return /uploads/<folder>/<file>.
// Jadi perilaku lokal TIDAK berubah; di Vercel otomatis pakai Blob.
// Tiga penulis upload diarahkan ke storeImage:
//   1. packages/storage/src/index.ts — ditulis ulang (validasi
//      saveProductImage dipertahankan persis, ditambah storeImage).
//   2. apps/admin/.../banners/actions/uploadBanner.ts — blok tulis disk
//      diganti storeImage(bytes, "banners", ...).
//   3. apps/admin/app/api/upload/route.ts (QRIS) — blok tulis disk
//      diganti storeImage(buffer, "qris", ...). Sekalian memperbaiki
//      QRIS yang sebelumnya cuma ditulis ke folder admin.
// Dependensi @vercel/blob harus sudah terinstal di @paidpedia/storage:
//   pnpm.cmd --filter @paidpedia/storage add @vercel/blob
// Backup: <file>.bak-blob. Tahan CRLF. Gagal penanda = tidak ada yang diubah.
// Jalan: pnpm.cmd exec tsx scripts/patch-blob-storage.ts
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';

function load(path: string) {
  const raw = readFileSync(path, 'utf8');
  return { hadCRLF: raw.includes('\r\n'), src: raw.replace(/\r\n/g, '\n') };
}

let failed = false;
const prepared: Array<{ path: string; out: string; hadCRLF: boolean }> = [];

function guard(path: string, src: string) {
  if (src.includes('storeImage')) {
    console.error(`GAGAL: ${path} sepertinya SUDAH pernah dipatch (ada storeImage).`);
    failed = true;
    return false;
  }
  return true;
}

// Ganti rentang baris dari baris yang mengandung startNeedle sampai baris
// yang mengandung endNeedle (inklusif) dengan newLines.
function replaceRange(
  path: string,
  src: string,
  startNeedle: string,
  endNeedle: string,
  newLines: string[]
): string | null {
  const lines = src.split('\n');
  const start = lines.findIndex((ln) => ln.includes(startNeedle));
  const end = lines.findIndex((ln, i) => i >= start && ln.includes(endNeedle));
  if (start === -1 || end === -1) {
    console.error(`GAGAL: rentang tidak ketemu di ${path}: "${startNeedle}" .. "${endNeedle}"`);
    failed = true;
    return null;
  }
  lines.splice(start, end - start + 1, ...newLines);
  return lines.join('\n');
}

// ---------- 1. packages/storage/src/index.ts (tulis ulang) ----------
const STORAGE = 'packages/storage/src/index.ts';
{
  const { hadCRLF, src } = load(STORAGE);
  if (guard(STORAGE, src) && src.includes('export async function saveProductImage')) {
    const out = `import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { put } from "@vercel/blob";

const MAX_FILE_SIZE = 50 * 1024 * 1024;

const ALLOWED_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
]);

function getExtension(file: File) {
  const originalName = file.name || "";
  const extension = path.extname(originalName).toLowerCase();

  if (extension === ".jpeg") {
    return ".jpg";
  }

  if (extension === ".png") {
    return ".png";
  }

  if (extension === ".webp") {
    return ".webp";
  }

  if (extension === ".jpg") {
    return ".jpg";
  }

  return "";
}

/**
 * Simpan gambar hasil upload.
 * - Di Vercel (env BLOB_READ_WRITE_TOKEN ada): upload ke Vercel Blob,
 *   return URL publik Blob.
 * - Di lokal (tanpa token): tulis ke public/uploads kedua app seperti
 *   sebelumnya, return path /uploads/<folder>/<fileName>.
 */
export async function storeImage(
  buffer: Buffer,
  folder: string,
  fileName: string,
  contentType: string
) {
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(\`\${folder}/\${fileName}\`, buffer, {
      access: "public",
      contentType,
      addRandomSuffix: false,
    });
    return blob.url;
  }

  const rootPath = path.resolve(process.cwd(), "..", "..");
  const directories = [
    path.join(rootPath, "apps", "admin", "public", "uploads", folder),
    path.join(rootPath, "apps", "web", "public", "uploads", folder),
  ];

  for (const directory of directories) {
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, fileName), buffer);
  }

  return \`/uploads/\${folder}/\${fileName}\`;
}

export async function saveProductImage(file: File) {
  if (!(file instanceof File) || file.size <= 0) {
    throw new Error("File gambar tidak valid.");
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error(
      "Format gambar harus PNG, JPG, JPEG, atau WEBP."
    );
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error("Ukuran gambar maksimal 50MB.");
  }

  const extension = getExtension(file);

  if (!extension) {
    throw new Error(
      "Ekstensi gambar tidak didukung. Gunakan PNG, JPG, JPEG, atau WEBP."
    );
  }

  const fileName = \`\${crypto.randomUUID()}\${extension}\`;
  const bytes = Buffer.from(await file.arrayBuffer());

  return storeImage(bytes, "products", fileName, file.type);
}
`;
    prepared.push({ path: STORAGE, out, hadCRLF });
  } else if (!failed) {
    console.error(`GAGAL: saveProductImage tidak ketemu di ${STORAGE}.`);
    failed = true;
  }
}

// ---------- 2. uploadBanner.ts ----------
const BANNER = 'apps/admin/app/dashboard/banners/actions/uploadBanner.ts';
{
  const { hadCRLF, src } = load(BANNER);
  if (guard(BANNER, src)) {
    let out = replaceRange(
      BANNER,
      src,
      'import { mkdir, writeFile } from "fs/promises";',
      'import crypto from "crypto";',
      ['import crypto from "crypto";', 'import { storeImage } from "@paidpedia/storage";']
    );
    if (out) {
      out = replaceRange(BANNER, out, 'const rootPath = path.resolve', 'return `/uploads/banners/', [
        '  const fileName = `${crypto.randomUUID()}${extension}`;',
        '  const bytes = Buffer.from(await file.arrayBuffer());',
        '',
        '  return storeImage(bytes, "banners", fileName, file.type);',
      ]);
    }
    if (out) prepared.push({ path: BANNER, out, hadCRLF });
  }
}

// ---------- 3. api/upload/route.ts (QRIS) ----------
const QRIS = 'apps/admin/app/api/upload/route.ts';
{
  const { hadCRLF, src } = load(QRIS);
  if (guard(QRIS, src)) {
    let out = replaceRange(
      QRIS,
      src,
      'import { mkdir, writeFile } from "node:fs/promises";',
      'import path from "node:path";',
      ['import { storeImage } from "@paidpedia/storage";']
    );
    if (out) {
      out = replaceRange(QRIS, out, '// The Admin preview', 'url: `/uploads/qris/', [
        '    const fileName = `qris-${randomUUID()}${imageType.extension}`;',
        '    const url = await storeImage(buffer, "qris", fileName, value.type);',
        '',
        '    return NextResponse.json({ success: true, url });',
      ]);
    }
    if (out) prepared.push({ path: QRIS, out, hadCRLF });
  }
}

if (failed || prepared.length !== 3) {
  console.error('Ada penanda yang gagal. TIDAK ada file yang diubah.');
  process.exit(1);
}
for (const p of prepared) {
  copyFileSync(p.path, p.path + '.bak-blob');
  writeFileSync(p.path, p.hadCRLF ? p.out.replace(/\n/g, '\r\n') : p.out, 'utf8');
  console.log('OK:', p.path, '(backup .bak-blob)');
}
console.log('Selesai. Lanjut: pnpm.cmd --filter admin exec tsc --noEmit');
