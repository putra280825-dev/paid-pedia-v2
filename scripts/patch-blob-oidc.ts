// Penyesuaian storeImage ke autentikasi Blob cara baru (OIDC).
// Vercel sekarang tidak lagi membuat BLOB_READ_WRITE_TOKEN otomatis;
// sebagai gantinya ada BLOB_STORE_ID dan token OIDC disuntikkan runtime.
// Gerbang lama `if (process.env.BLOB_READ_WRITE_TOKEN)` membuat upload
// di Vercel jatuh ke fallback disk lokal (yang read-only) — gagal.
// Perbaikan: anggap Blob aktif bila salah satu env itu ada; put() dari
// @vercel/blob menyelesaikan autentikasinya sendiri (token statis atau
// OIDC + storeId).
// Backup: packages/storage/src/index.ts.bak-oidc. Tahan CRLF.
// Jalan: pnpm.cmd exec tsx scripts/patch-blob-oidc.ts
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';

const PATH = 'packages/storage/src/index.ts';
const raw = readFileSync(PATH, 'utf8');
const hadCRLF = raw.includes('\r\n');
const src = raw.replace(/\r\n/g, '\n');

const anchor = 'if (process.env.BLOB_READ_WRITE_TOKEN) {';
const replacement =
  'if (process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID) {';

if (src.includes(replacement)) {
  console.error('GAGAL: sepertinya SUDAH pernah dipatch.');
  process.exit(1);
}
const count = src.split(anchor).length - 1;
if (count !== 1) {
  console.error(`GAGAL: penanda ditemukan ${count}x (harus 1x). Tidak diubah.`);
  process.exit(1);
}

copyFileSync(PATH, PATH + '.bak-oidc');
const out = src.replace(anchor, replacement);
writeFileSync(PATH, hadCRLF ? out.replace(/\n/g, '\r\n') : out, 'utf8');
console.log('OK:', PATH, '(backup .bak-oidc)');
