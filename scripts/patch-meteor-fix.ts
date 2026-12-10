// Perbaikan lapisan animasi latar yang tertutup warna latar halaman.
// Diagnosis: setting sudah benar (data-background-animation="meteor",
// data-animations="enabled") dan patch terpasang, tapi lapisan meteor
// (-z-10) terlukis DI BELAKANG background opak <main>/PageShell karena
// wadahnya tidak membuat stacking context. Solusi: tambah kelas "isolate"
// (isolation: isolate) pada wadah halaman — lapisan -z-10 lalu terlukis
// di atas background wadah, tetap di belakang konten.
//   1. apps/web/app/page.tsx — <main> beranda
//   2. apps/web/components/PageShell.tsx — wadah halaman lain (sekalian
//      membenarkan ambient/grid/particles yang kemungkinan ikut tertutup)
// Backup: <file>.bak-isolate. Tahan CRLF.
// Jalan: pnpm.cmd exec tsx scripts/patch-meteor-fix.ts
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';

function load(path: string) {
  const raw = readFileSync(path, 'utf8');
  return { hadCRLF: raw.includes('\r\n'), src: raw.replace(/\r\n/g, '\n') };
}

let failed = false;
const prepared: Array<{ path: string; out: string; hadCRLF: boolean }> = [];

function patchLine(path: string, guard: string, anchor: string, replacement: string) {
  const { hadCRLF, src } = load(path);
  if (src.includes(guard)) {
    console.error(`GAGAL: ${path} sepertinya SUDAH pernah dipatch (ada ${guard}).`);
    failed = true;
    return;
  }
  const count = src.split(anchor).length - 1;
  if (count !== 1) {
    console.error(`GAGAL: penanda ditemukan ${count}x (harus 1x) di ${path}: ${anchor.slice(0, 60)}`);
    failed = true;
    return;
  }
  prepared.push({ path, out: src.replace(anchor, replacement), hadCRLF });
}

patchLine(
  'apps/web/app/page.tsx',
  'isolate min-h-screen',
  '<main className="min-h-screen overflow-hidden bg-[#101010] text-white">',
  '<main className="isolate min-h-screen overflow-hidden bg-[#101010] text-white">'
);

patchLine(
  'apps/web/components/PageShell.tsx',
  'relative isolate',
  'relative min-h-screen overflow-x-hidden bg-zinc-950',
  'relative isolate min-h-screen overflow-x-hidden bg-zinc-950'
);

if (failed) {
  console.error('Ada penanda yang gagal. TIDAK ada file yang diubah.');
  process.exit(1);
}
for (const p of prepared) {
  copyFileSync(p.path, p.path + '.bak-isolate');
  writeFileSync(p.path, p.hadCRLF ? p.out.replace(/\n/g, '\r\n') : p.out, 'utf8');
  console.log('OK:', p.path, '(backup .bak-isolate)');
}
console.log('Selesai. Refresh beranda — meteornya harusnya sekarang kelihatan.');
