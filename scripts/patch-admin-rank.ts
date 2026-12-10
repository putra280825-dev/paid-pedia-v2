// Patch penutup fitur rank: tampilkan Rank Awal + Rank Tujuan di section
// "Data Akun & Kontak" pada detail order admin.
// File: apps/admin/app/dashboard/orders/[id]/page.tsx
// Pola mengikuti blok field yang sudah ada (whatsapp/gameUserId/dll):
// blok kondisional {order.startRank && (...)} disisipkan tepat sebelum
// blok {order.loginVia && (...)}.
// Penanda diverifikasi (harus tepat 1x); gagal = tidak ada file yang diubah.
// Backup: <file>.bak-rank. Tahan CRLF.
// Jalan: pnpm.cmd exec tsx scripts/patch-admin-rank.ts
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';

const PATH = 'apps/admin/app/dashboard/orders/[id]/page.tsx';
const L = (...lines: string[]) => lines.join('\n');

const anchor = '{order.loginVia && (';

const replacement = L(
  '{order.startRank && (',
  '                <div>',
  '                  <p className="text-xs text-zinc-500">',
  '                    Rank Awal',
  '                  </p>',
  '',
  '                  <p className="mt-1 font-medium">',
  '                    {order.startRank}',
  '                  </p>',
  '                </div>',
  '              )}',
  '',
  '              {order.targetRank && (',
  '                <div>',
  '                  <p className="text-xs text-zinc-500">',
  '                    Rank Tujuan',
  '                  </p>',
  '',
  '                  <p className="mt-1 font-medium">',
  '                    {order.targetRank}',
  '                  </p>',
  '                </div>',
  '              )}',
  '',
  '              {order.loginVia && ('
);

const raw = readFileSync(PATH, 'utf8');
const hadCRLF = raw.includes('\r\n');
const src = raw.replace(/\r\n/g, '\n');

const count = src.split(anchor).length - 1;
if (count !== 1) {
  console.error(`GAGAL: penanda ditemukan ${count}x (harus 1x) di ${PATH}. TIDAK ada file yang diubah.`);
  process.exit(1);
}

const out = src.replace(anchor, replacement);
copyFileSync(PATH, PATH + '.bak-rank');
writeFileSync(PATH, hadCRLF ? out.replace(/\n/g, '\r\n') : out, 'utf8');
console.log('OK:', PATH, '(backup .bak-rank)');
console.log('Selesai. Rank Awal + Rank Tujuan sekarang tampil di Data Akun & Kontak admin.');
