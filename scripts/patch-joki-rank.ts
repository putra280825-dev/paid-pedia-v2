// Patch fitur Rank Awal + Rank Tujuan untuk pemesanan JOKI. (v2)
// v2: penanda dua baris customerNote di createOrder.ts sekarang memakai jangkar
// awal-baris (\n + indentasi persis + baris tetangga) — di v1 penanda 4 spasi
// ikut terhitung di dalam baris 8 spasi sehingga gagal 2x.
// Menyentuh 4 file (semua diverifikasi penandanya dulu; bila satu penanda
// tidak ketemu persis 1x, TIDAK ada file yang diubah sama sekali):
//   1. prisma/schema.prisma            -> + startRank, targetRank di model Order
//   2. apps/web/app/products/[slug]/order/actions/createOrder.ts
//      -> baca field, validasi wajib JOKI, simpan, teruskan ke notif WA
//   3. apps/web/lib/notifyWhatsApp.ts  -> tipe + baris "Rank Awal/Tujuan" di pesan WA
//   4. apps/web/components/ProductOrderForm.tsx -> 2 input baru di section JOKI
// Backup tiap file: <file>.bak-rank. Tahan CRLF (dinormalisasi, lalu dikembalikan).
// Jalan: pnpm.cmd exec tsx scripts/patch-joki-rank.ts
// Setelah itu (server web+admin MATIKAN dulu): pnpm.cmd exec prisma db push
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';

type Edit = { anchor: string; replacement: string };
type FilePatch = { path: string; edits: Edit[] };

const L = (...lines: string[]) => lines.join('\n');

const patches: FilePatch[] = [
  {
    path: 'prisma/schema.prisma',
    edits: [
      {
        anchor: L('  customerNote      String?'),
        replacement: L(
          '  customerNote      String?',
          '  startRank         String?',
          '  targetRank        String?'
        ),
      },
    ],
  },
  {
    path: 'apps/web/app/products/[slug]/order/actions/createOrder.ts',
    edits: [
      {
        anchor: L(
          '  const customerNote = String(',
          '    formData.get("customerNote") || ""',
          '  ).trim();'
        ),
        replacement: L(
          '  const customerNote = String(',
          '    formData.get("customerNote") || ""',
          '  ).trim();',
          '  const startRank = String(formData.get("startRank") || "").trim();',
          '  const targetRank = String(formData.get("targetRank") || "").trim();'
        ),
      },
      {
        anchor: L(
          '      if (!accountPassword) {',
          '        throw new Error("Password akun wajib diisi.");',
          '      }'
        ),
        replacement: L(
          '      if (!accountPassword) {',
          '        throw new Error("Password akun wajib diisi.");',
          '      }',
          '',
          '      if (!startRank) {',
          '        throw new Error("Rank awal wajib diisi.");',
          '      }',
          '',
          '      if (!targetRank) {',
          '        throw new Error("Rank tujuan wajib diisi.");',
          '      }'
        ),
      },
      {
        // Jangkar awal-baris: blok data order.create (indentasi 8 spasi)
        anchor:
          '\n        targetAccount: targetAccount || null,\n        customerNote: customerNote || null,\n',
        replacement:
          '\n        targetAccount: targetAccount || null,\n        customerNote: customerNote || null,\n        startRank: startRank || null,\n        targetRank: targetRank || null,\n',
      },
      {
        // Jangkar awal-baris: payload sendOrderNotification (indentasi 4 spasi)
        anchor:
          '\n    targetAccount: targetAccount || null,\n    customerNote: customerNote || null,\n',
        replacement:
          '\n    targetAccount: targetAccount || null,\n    customerNote: customerNote || null,\n    startRank: startRank || null,\n    targetRank: targetRank || null,\n',
      },
    ],
  },
  {
    path: 'apps/web/lib/notifyWhatsApp.ts',
    edits: [
      {
        anchor: L('  customerNote?: string | null;', '};'),
        replacement: L(
          '  customerNote?: string | null;',
          '  startRank?: string | null;',
          '  targetRank?: string | null;',
          '};'
        ),
      },
      {
        anchor: '    if (d.accountPassword) lines.push(`Password: ${d.accountPassword}`);',
        replacement:
          '    if (d.accountPassword) lines.push(`Password: ${d.accountPassword}`);\n' +
          '    if (d.startRank) lines.push(`Rank Awal: ${d.startRank}`);\n' +
          '    if (d.targetRank) lines.push(`Rank Tujuan: ${d.targetRank}`);',
      },
    ],
  },
  {
    path: 'apps/web/components/ProductOrderForm.tsx',
    edits: [
      {
        anchor: L(
          '                  <div>',
          '                    <label htmlFor="order-request-hero" className={labelClassName}>'
        ),
        replacement: L(
          '                  <div>',
          '                    <label htmlFor="order-start-rank" className={labelClassName}>',
          '                      Rank awal',
          '                    </label>',
          '                    <input',
          '                      id="order-start-rank"',
          '                      type="text"',
          '                      name="startRank"',
          '                      placeholder="Contoh: Epic V"',
          '                      autoComplete="off"',
          '                      required',
          '                      maxLength={60}',
          '                      className={inputClassName}',
          '                    />',
          '                  </div>',
          '',
          '                  <div>',
          '                    <label htmlFor="order-target-rank" className={labelClassName}>',
          '                      Rank tujuan',
          '                    </label>',
          '                    <input',
          '                      id="order-target-rank"',
          '                      type="text"',
          '                      name="targetRank"',
          '                      placeholder="Contoh: Mythic Glory"',
          '                      autoComplete="off"',
          '                      required',
          '                      maxLength={60}',
          '                      className={inputClassName}',
          '                    />',
          '                  </div>',
          '',
          '                  <div>',
          '                    <label htmlFor="order-request-hero" className={labelClassName}>'
        ),
      },
    ],
  },
];

// --- Verifikasi semua penanda dulu; tidak ada tulisan sebelum semua lolos ---
const prepared: Array<{ path: string; out: string; hadCRLF: boolean }> = [];
let failed = false;

for (const fp of patches) {
  const raw = readFileSync(fp.path, 'utf8');
  const hadCRLF = raw.includes('\r\n');
  let src = raw.replace(/\r\n/g, '\n');
  for (const e of fp.edits) {
    const count = src.split(e.anchor).length - 1;
    if (count !== 1) {
      console.error(`GAGAL: penanda ditemukan ${count}x (harus 1x) di ${fp.path}:\n  ${e.anchor.split('\n')[1] ?? e.anchor.split('\n')[0]}...`);
      failed = true;
      continue;
    }
    src = src.replace(e.anchor, e.replacement);
  }
  prepared.push({ path: fp.path, out: src, hadCRLF });
}

if (failed) {
  console.error('Ada penanda yang gagal. TIDAK ada file yang diubah.');
  process.exit(1);
}

for (const p of prepared) {
  copyFileSync(p.path, p.path + '.bak-rank');
  writeFileSync(p.path, p.hadCRLF ? p.out.replace(/\n/g, '\r\n') : p.out, 'utf8');
  console.log('OK:', p.path, '(backup .bak-rank)');
}
console.log('Selesai. Langkah berikutnya (server mati): pnpm.cmd exec prisma db push');
