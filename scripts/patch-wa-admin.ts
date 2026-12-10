// Fitur tombol "Hubungi Admin via WhatsApp" (khusus pesanan JOKI & AKUN
// yang sudah lunas) + nomor WA admin yang diatur dari Pengaturan dashboard.
// File yang diubah:
//   1. prisma/schema.prisma — kolom baru PaymentSetting.adminWhatsApp
//   2. apps/admin/app/api/settings/route.ts — select, fallback GET,
//      parsing POST, dan data simpan ikut menyertakan adminWhatsApp
//   3. apps/admin/app/dashboard/settings/actions/updatePaymentSettings.ts
//      — action lama diselaraskan (jaga-jaga bila dipakai jalur lain)
//   4. apps/admin/app/dashboard/settings/page.tsx — type, default, mapping
//      load, + seksi input "WhatsApp Admin" sebelum tombol simpan
//   5. apps/web/app/orders/[invoice]/page.tsx — ambil adminWhatsApp,
//      hitung showWaButton (paymentStatus PAID + ada item kategori mode
//      JOKI/ACCOUNT + nomor terisi), tombol wa.me di kartu Pembayaran
//      Berhasil dengan pesan otomatis berisi nomor invoice.
// Semua suntingan berbasis baris & diverifikasi dulu; satu gagal =
// TIDAK ada file yang diubah. Backup: <file>.bak-wa. Tahan CRLF.
// Jalan: pnpm.cmd exec tsx scripts/patch-wa-admin.ts
// SETELAH ITU (server mati): pnpm.cmd exec prisma db push
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';

type Edit = { after: number; lines: string[] };

function load(path: string) {
  const raw = readFileSync(path, 'utf8');
  return { hadCRLF: raw.includes('\r\n'), src: raw.replace(/\r\n/g, '\n') };
}
function applyEdits(src: string, edits: Edit[]): string {
  const lines = src.split('\n');
  const sorted = [...edits].sort((a, b) => b.after - a.after);
  for (const e of sorted) lines.splice(e.after + 1, 0, ...e.lines);
  return lines.join('\n');
}
function findLines(lines: string[], pred: (ln: string) => boolean): number[] {
  const out: number[] = [];
  lines.forEach((ln, i) => { if (pred(ln)) out.push(i); });
  return out;
}
function indentOf(ln: string): string {
  return ln.match(/^\s*/)?.[0] ?? '';
}

let failed = false;
const prepared: Array<{ path: string; out: string; hadCRLF: boolean }> = [];
function prep(path: string, build: (lines: string[]) => Edit[] | null) {
  const { hadCRLF, src } = load(path);
  if (src.includes('adminWhatsApp')) {
    console.error(`GAGAL: ${path} sepertinya SUDAH pernah dipatch (ada adminWhatsApp).`);
    failed = true;
    return;
  }
  const lines = src.split('\n');
  const edits = build(lines);
  if (edits === null) { failed = true; return; }
  prepared.push({ path, out: applyEdits(src, edits), hadCRLF });
}
function expect(path: string, label: string, hits: number[], n: number): boolean {
  if (hits.length !== n) {
    console.error(`GAGAL: ${label} ditemukan ${hits.length}x (harus ${n}x) di ${path}`);
    return false;
  }
  return true;
}

// ---------- 1. Schema ----------
prep('prisma/schema.prisma', (lines) => {
  const modelIdx = lines.findIndex((ln) => ln.trim().startsWith('model PaymentSetting'));
  if (modelIdx === -1) { console.error('GAGAL: model PaymentSetting tidak ditemukan'); return null; }
  const hits = findLines(lines, (ln) => /^\s*siteName\s+String\?/.test(ln)).filter((i) => i > modelIdx && i < modelIdx + 25);
  if (!expect('prisma/schema.prisma', 'kolom siteName PaymentSetting', hits, 1)) return null;
  return [{ after: hits[0], lines: ['  adminWhatsApp       String?'] }];
});

// ---------- 2. API settings ----------
prep('apps/admin/app/api/settings/route.ts', (lines) => {
  const edits: Edit[] = [];
  const sel = findLines(lines, (ln) => ln.trim() === 'bcaName: true,');
  if (!expect('route.ts', 'bcaName: true,', sel, 1)) return null;
  edits.push({ after: sel[0], lines: [`${indentOf(lines[sel[0]])}adminWhatsApp: true,`] });

  const fb = findLines(lines, (ln) => ln.trim() === 'bcaName: null,');
  if (!expect('route.ts', 'bcaName: null,', fb, 1)) return null;
  edits.push({ after: fb[0], lines: [`${indentOf(lines[fb[0]])}adminWhatsApp: null,`] });

  const parse = findLines(lines, (ln) => ln.includes('const bcaName = typeof input.bcaName'));
  if (!expect('route.ts', 'parsing bcaName', parse, 1)) return null;
  edits.push({ after: parse[0], lines: [`${indentOf(lines[parse[0]])}const adminWhatsApp = typeof input.adminWhatsApp === "string" && input.adminWhatsApp.trim() ? input.adminWhatsApp.trim().slice(0, 50) : null;`] });

  const data = findLines(lines, (ln) => ln.trim() === 'bcaName,');
  if (!expect('route.ts', 'bcaName, di data', data, 1)) return null;
  edits.push({ after: data[0], lines: [`${indentOf(lines[data[0]])}adminWhatsApp,`] });
  return edits;
});

// ---------- 3. Action lama (penyelaras) ----------
prep('apps/admin/app/dashboard/settings/actions/updatePaymentSettings.ts', (lines) => {
  const edits: Edit[] = [];
  const parse = findLines(lines, (ln) => ln.trim() === 'formData.get("bcaName")?.toString() || null;');
  if (!expect('updatePaymentSettings.ts', 'parsing bcaName', parse, 1)) return null;
  edits.push({
    after: parse[0],
    lines: ['  const adminWhatsApp =', '    formData.get("adminWhatsApp")?.toString() || null;', ''],
  });
  const data = findLines(lines, (ln) => ln.trim() === 'bcaName,');
  if (!expect('updatePaymentSettings.ts', 'bcaName, di data', data, 2)) return null;
  for (const i of data) edits.push({ after: i, lines: [`${indentOf(lines[i])}adminWhatsApp,`] });
  return edits;
});

// ---------- 4. Halaman Pengaturan admin ----------
prep('apps/admin/app/dashboard/settings/page.tsx', (lines) => {
  const edits: Edit[] = [];
  const t = findLines(lines, (ln) => ln.trim() === 'buttonAnimation: string;');
  if (!expect('settings/page.tsx', 'type buttonAnimation', t, 1)) return null;
  edits.push({ after: t[0], lines: [`${indentOf(lines[t[0]])}adminWhatsApp: string;`] });

  const df = findLines(lines, (ln) => ln.trim() === 'buttonAnimation: "shimmer",');
  if (!expect('settings/page.tsx', 'default buttonAnimation', df, 1)) return null;
  edits.push({ after: df[0], lines: [`${indentOf(lines[df[0]])}adminWhatsApp: "",`] });

  const key = findLines(lines, (ln) => ln.includes('data.settings.buttonAnimation'));
  if (!expect('settings/page.tsx', 'mapping buttonAnimation', key, 1)) return null;
  let shim = -1;
  for (let j = key[0]; j < Math.min(key[0] + 4, lines.length); j++) {
    if (lines[j].trim() === '"shimmer",') { shim = j; break; }
  }
  if (shim === -1) { console.error('GAGAL: baris "shimmer", pada mapping load tidak ditemukan'); return null; }
  const kind = indentOf(lines[key[0]]);
  edits.push({
    after: shim,
    lines: [`${kind}adminWhatsApp:`, `${kind}  data.settings.adminWhatsApp || "",`],
  });

  const save = findLines(lines, (ln) => ln.includes('{/* SAVE */}'));
  if (!expect('settings/page.tsx', 'penanda SAVE', save, 1)) return null;
  const ind = indentOf(lines[save[0]]);
  const i1 = ind + '  ', i2 = ind + '    ', i3 = ind + '      ', i4 = ind + '        ';
  const section = [
    `${ind}{/* WHATSAPP ADMIN */}`,
    `${ind}<section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">`,
    `${i1}<h2 className="text-xl font-black text-white">`,
    `${i2}WhatsApp Admin`,
    `${i1}</h2>`,
    ``,
    `${i1}<p className="mt-2 text-sm text-zinc-500">`,
    `${i2}Nomor ini dipakai tombol "Hubungi Admin" yang muncul di halaman pesanan Joki dan Akun yang sudah lunas, agar pembeli bisa melanjutkan proses pengerjaan dengan admin.`,
    `${i1}</p>`,
    ``,
    `${i1}<div className="mt-5">`,
    `${i2}<label className="text-sm text-zinc-300">`,
    `${i3}Nomor WhatsApp Admin`,
    `${i2}</label>`,
    ``,
    `${i2}<input`,
    `${i3}type="text"`,
    `${i3}value={settings.adminWhatsApp}`,
    `${i3}onChange={(event) =>`,
    `${i4}updateSetting(`,
    `${i4}  "adminWhatsApp",`,
    `${i4}  event.target.value`,
    `${i4})`,
    `${i3}}`,
    `${i3}placeholder="6281234567890"`,
    `${i3}className="mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-yellow-400"`,
    `${i2}/>`,
    ``,
    `${i2}<p className="mt-2 text-sm text-zinc-500">`,
    `${i3}Gunakan format kode negara tanpa tanda + atau angka 0 di depan, contoh: 6281389976472. Kosongkan bila tombol tidak ingin ditampilkan.`,
    `${i2}</p>`,
    `${i1}</div>`,
    `${ind}</section>`,
    ``,
  ];
  edits.push({ after: save[0] - 1, lines: section });
  return edits;
});

// ---------- 5. Halaman pesanan web ----------
prep('apps/web/app/orders/[invoice]/page.tsx', (lines) => {
  const edits: Edit[] = [];
  const sel = findLines(lines, (ln) => ln.trim() === 'siteName: true,');
  if (!expect('orders/[invoice]/page.tsx', 'select siteName', sel, 1)) return null;
  edits.push({ after: sel[0], lines: [`${indentOf(lines[sel[0]])}adminWhatsApp: true,`] });

  const ps = findLines(lines, (ln) => ln.includes('order.payment?.status || "PENDING";'));
  if (!expect('orders/[invoice]/page.tsx', 'definisi paymentStatus', ps, 1)) return null;
  const hind = indentOf(lines[ps[0]]);
  edits.push({
    after: ps[0],
    lines: [
      ``,
      `${hind}const adminWhatsApp = (settings?.adminWhatsApp || "").replace(/\\D/g, "");`,
      ``,
      `${hind}const needsAdminContact = order.items.some((item) => {`,
      `${hind}  const mode = item.product.category.orderFormType;`,
      `${hind}  return mode === "JOKI" || mode === "ACCOUNT";`,
      `${hind}});`,
      ``,
      `${hind}const waText = encodeURIComponent(`,
      `${hind}  \`Halo Admin \${siteName}, saya sudah menyelesaikan pembayaran pesanan \${order.invoice}. Mohon info untuk proses pengerjaan selanjutnya ya. Terima kasih.\``,
      `${hind});`,
      ``,
      `${hind}const waLink = adminWhatsApp`,
      `${hind}  ? \`https://wa.me/\${adminWhatsApp}?text=\${waText}\``,
      `${hind}  : "";`,
      ``,
      `${hind}const showWaButton =`,
      `${hind}  paymentStatus === "PAID" && needsAdminContact && waLink !== "";`,
    ],
  });

  const desc = findLines(lines, (ln) => ln.includes('Pembayaran kamu sudah berhasil diterima.'));
  if (!expect('orders/[invoice]/page.tsx', 'teks Pembayaran Berhasil', desc, 1)) return null;
  const close = desc[0] + 1;
  if ((lines[close] ?? '').trim() !== '</p>') {
    console.error('GAGAL: baris sesudah teks Pembayaran Berhasil bukan </p>. Tidak diubah.');
    return null;
  }
  const ind = indentOf(lines[close]);
  const i1 = ind + '  ', i2 = ind + '    ';
  edits.push({
    after: close,
    lines: [
      ``,
      `${ind}{showWaButton && (`,
      `${i1}<>`,
      `${i2}<p className="mt-3 text-sm text-zinc-400">`,
      `${i2}  Pesananmu memerlukan proses manual dari admin. Klik tombol di bawah untuk menghubungi admin dan melanjutkan proses pengerjaan pesananmu.`,
      `${i2}</p>`,
      ``,
      `${i2}<a`,
      `${i2}  href={waLink}`,
      `${i2}  target="_blank"`,
      `${i2}  rel="noopener noreferrer"`,
      `${i2}  className="mt-4 inline-block rounded-xl bg-green-500 px-6 py-3.5 font-black text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-green-400"`,
      `${i2}>`,
      `${i2}  Hubungi Admin via WhatsApp`,
      `${i2}</a>`,
      `${i1}</>`,
      `${ind})}`,
    ],
  });
  return edits;
});

if (failed) {
  console.error('Ada penanda yang gagal. TIDAK ada file yang diubah.');
  process.exit(1);
}
for (const p of prepared) {
  copyFileSync(p.path, p.path + '.bak-wa');
  writeFileSync(p.path, p.hadCRLF ? p.out.replace(/\n/g, '\r\n') : p.out, 'utf8');
  console.log('OK:', p.path, '(backup .bak-wa)');
}
console.log('Selesai. Berikutnya (server mati): pnpm.cmd exec prisma db push');
