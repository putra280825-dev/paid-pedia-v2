// Pasang lapisan animasi latar (AnimatedBackground) di beranda.
// Akar masalah meteor tidak terlihat: app/page.tsx tidak memakai PageShell,
// jadi AnimatedBackground tidak pernah dirender di beranda. Patch ini:
//   1. import AnimatedBackground
//   2. query settings ikut mengambil animationsEnabled + backgroundAnimation
//   3. render AnimatedBackground dalam wadah fixed inset-0 -z-10 tepat
//      setelah <main> dibuka — meteor selalu melintas di layar yang terlihat
//      walau halaman di-scroll, tetap di belakang konten.
// Varian mengikuti Pengaturan (ambient/grid/particles/meteor) dan master
// animationsEnabled dihormati, sama seperti PageShell.
// Berbasis baris + verifikasi; gagal = tidak ada file yang diubah.
// Backup: page.tsx.bak-meteor-home. Tahan CRLF.
// Jalan: pnpm.cmd exec tsx scripts/patch-meteor-home.ts
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';

const PATH = 'apps/web/app/page.tsx';
const raw = readFileSync(PATH, 'utf8');
const hadCRLF = raw.includes('\r\n');
const src = raw.replace(/\r\n/g, '\n');

if (src.includes('AnimatedBackground')) {
  console.error(`GAGAL: ${PATH} sepertinya SUDAH pernah dipatch (ada AnimatedBackground).`);
  process.exit(1);
}

const lines = src.split('\n');
function findLines(pred: (ln: string) => boolean): number[] {
  const out: number[] = [];
  lines.forEach((ln, i) => { if (pred(ln)) out.push(i); });
  return out;
}
function indentOf(ln: string): string {
  return ln.match(/^\s*/)?.[0] ?? '';
}

type Edit = { after: number; lines: string[]; replace?: boolean };
const edits: Edit[] = [];
let failed = false;
function expect(label: string, hits: number[], n: number): boolean {
  if (hits.length !== n) {
    console.error(`GAGAL: ${label} ditemukan ${hits.length}x (harus ${n}x) di ${PATH}`);
    failed = true;
    return false;
  }
  return true;
}

// 1. Import
const imp = findLines((ln) => ln.trim() === 'import SiteNavbar from "@/components/SiteNavbar";');
if (expect('import SiteNavbar', imp, 1)) {
  edits.push({ after: imp[0], lines: ['import AnimatedBackground from "@/components/AnimatedBackground";'] });
}

// 2. Query settings diperluas
const sel = findLines((ln) => ln.trim() === 'select: { siteName: true },');
if (expect('select siteName', sel, 1)) {
  const ind = indentOf(lines[sel[0]]);
  edits.push({
    after: sel[0],
    replace: true,
    lines: [
      `${ind}select: {`,
      `${ind}  siteName: true,`,
      `${ind}  animationsEnabled: true,`,
      `${ind}  backgroundAnimation: true,`,
      `${ind}},`,
    ],
  });
}

// 3. Konstanta animasi setelah siteName
const sn = findLines((ln) => ln.trim() === 'const siteName = settings?.siteName?.trim() || "PAID PEDIA";');
if (expect('const siteName', sn, 1)) {
  const ind = indentOf(lines[sn[0]]);
  edits.push({
    after: sn[0],
    lines: [
      `${ind}const animationsEnabled = settings?.animationsEnabled ?? true;`,
      `${ind}const backgroundAnimation = settings?.backgroundAnimation || "ambient";`,
    ],
  });
}

// 4. Wadah fixed + AnimatedBackground setelah <main>
const main = findLines((ln) => ln.includes('<main className="min-h-screen'));
if (expect('tag main', main, 1)) {
  const ind = indentOf(lines[main[0]]) + '  ';
  const i1 = ind + '  ', i2 = ind + '    ', i3 = ind + '      ';
  edits.push({
    after: main[0],
    lines: [
      `${ind}{animationsEnabled && (`,
      `${i1}<div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">`,
      `${i2}<AnimatedBackground`,
      `${i3}variant={`,
      `${i3}  backgroundAnimation === "grid" ||`,
      `${i3}  backgroundAnimation === "particles" ||`,
      `${i3}  backgroundAnimation === "meteor"`,
      `${i3}    ? backgroundAnimation`,
      `${i3}    : "ambient"`,
      `${i3}}`,
      `${i2}/>`,
      `${i1}</div>`,
      `${ind})}`,
    ],
  });
}

if (failed) {
  console.error('Ada penanda yang gagal. TIDAK ada file yang diubah.');
  process.exit(1);
}

const sorted = [...edits].sort((a, b) => b.after - a.after);
for (const e of sorted) {
  if (e.replace) lines.splice(e.after, 1, ...e.lines);
  else lines.splice(e.after + 1, 0, ...e.lines);
}
const out = lines.join('\n');
copyFileSync(PATH, PATH + '.bak-meteor-home');
writeFileSync(PATH, hadCRLF ? out.replace(/\n/g, '\r\n') : out, 'utf8');
console.log('OK:', PATH, '(backup .bak-meteor-home)');
console.log('Selesai. Refresh beranda — latar animasi sekarang terpasang di sana.');
