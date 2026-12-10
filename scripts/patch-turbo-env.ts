// Daftarkan environment variable ke turbo.json (globalEnv).
// Penyebab build Vercel gagal: Turborepo mode ketat menyaring env —
// variabel yang tidak didaftarkan di turbo.json TIDAK diteruskan ke
// proses build, jadi DATABASE_URL "tidak ditemukan" padahal sudah
// diisi di dashboard Vercel.
// Script ini menambahkan globalEnv (gabungan dengan yang sudah ada,
// tanpa duplikat) dan menulis ulang turbo.json terformat rapi.
// Backup: turbo.json.bak-turboenv.
// Jalan: pnpm.cmd exec tsx scripts/patch-turbo-env.ts
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';

const PATH = 'turbo.json';
const NEEDED = [
  'DATABASE_URL',
  'FONNTE_TOKEN',
  'WHATSAPP_NOTIFY_PHONE',
  'NEXTAUTH_SECRET',
  'NEXTAUTH_URL',
  'NEXT_PUBLIC_SITE_URL',
  'BLOB_READ_WRITE_TOKEN',
];

const raw = readFileSync(PATH, 'utf8');
const config = JSON.parse(raw.replace(/^\uFEFF/, ''));

const existing: string[] = Array.isArray(config.globalEnv) ? config.globalEnv : [];
const merged = [...existing];
for (const key of NEEDED) {
  if (!merged.includes(key)) merged.push(key);
}

if (merged.length === existing.length) {
  console.log('globalEnv sudah lengkap, tidak ada perubahan.');
  process.exit(0);
}

config.globalEnv = merged;
copyFileSync(PATH, PATH + '.bak-turboenv');
writeFileSync(PATH, JSON.stringify(config, null, 2) + '\n', 'utf8');
console.log('OK:', PATH, '(backup .bak-turboenv)');
console.log('globalEnv sekarang:', merged.join(', '));
