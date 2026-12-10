// Animasi latar "Meteor" (bintang jatuh) sebagai varian backgroundAnimation
// baru, bisa dipilih dari Pengaturan dashboard. Sekalian mewire field
// animasi ke /api/settings (selama ini pilihan animasi di Pengaturan tidak
// pernah tersimpan karena API-nya tidak menyertakan field tersebut).
// File yang diubah:
//   1. apps/web/components/AnimatedBackground.tsx — varian "meteor"
//      (langit bintang statis + 8 meteor melintas bergantian)
//   2. apps/web/app/animation-controls.css — CSS .meteor/.meteor-sky +
//      keyframes meteor-fall + aturan gating mode meteor/disabled
//   3. apps/web/components/PageShell.tsx — teruskan varian "meteor"
//   4. apps/web/app/layout.tsx — normalizeAnimationMode kenal "meteor"
//   5. apps/admin/app/api/settings/route.ts — select/fallback/POST/data
//      menyertakan animationsEnabled + background/card/buttonAnimation
//   6. apps/admin/app/dashboard/settings/page.tsx — kartu opsi "Meteor"
//      sesudah opsi Ambient
// Semua diverifikasi dulu; satu gagal = TIDAK ada file yang diubah.
// Backup: <file>.bak-meteor. Tahan CRLF. Tanpa db push (kolom sudah ada).
// Jalan: pnpm.cmd exec tsx scripts/patch-meteor-bg.ts
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';

type Edit = { after: number; lines: string[]; replace?: boolean };

function load(path: string) {
  const raw = readFileSync(path, 'utf8');
  return { hadCRLF: raw.includes('\r\n'), src: raw.replace(/\r\n/g, '\n') };
}
function applyEdits(src: string, edits: Edit[]): string {
  const lines = src.split('\n');
  const sorted = [...edits].sort((a, b) => b.after - a.after);
  for (const e of sorted) {
    if (e.replace) lines.splice(e.after, 1, ...e.lines);
    else lines.splice(e.after + 1, 0, ...e.lines);
  }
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
function prep(path: string, guard: string, build: (lines: string[], src: string) => Edit[] | string | null) {
  const { hadCRLF, src } = load(path);
  if (src.includes(guard)) {
    console.error(`GAGAL: ${path} sepertinya SUDAH pernah dipatch (ada ${guard}).`);
    failed = true;
    return;
  }
  const lines = src.split('\n');
  const result = build(lines, src);
  if (result === null) { failed = true; return; }
  const out = typeof result === 'string' ? result : applyEdits(src, result);
  prepared.push({ path, out, hadCRLF });
}
function expect(path: string, label: string, hits: number[], n: number): boolean {
  if (hits.length !== n) {
    console.error(`GAGAL: ${label} ditemukan ${hits.length}x (harus ${n}x) di ${path}`);
    return false;
  }
  return true;
}

// ---------- 1. AnimatedBackground: varian meteor ----------
prep('apps/web/components/AnimatedBackground.tsx', '"meteor"', (lines) => {
  const edits: Edit[] = [];
  const t = findLines(lines, (ln) => ln.trim() === 'variant?: "ambient" | "grid" | "particles";');
  if (!expect('AnimatedBackground.tsx', 'type variant', t, 1)) return null;
  edits.push({ after: t[0], replace: true, lines: [`${indentOf(lines[t[0]])}variant?: "ambient" | "grid" | "particles" | "meteor";`] });

  const orb = findLines(lines, (ln) => ln.includes('ambient-orb ambient-orb-1'));
  if (!expect('AnimatedBackground.tsx', 'ambient-orb-1', orb, 1)) return null;
  let ret = -1;
  for (let j = orb[0]; j >= Math.max(0, orb[0] - 6); j--) {
    if (lines[j].trim() === 'return (') { ret = j; break; }
  }
  if (ret === -1) { console.error('GAGAL: return cabang ambient tidak ditemukan'); return null; }
  const grid = findLines(lines, (ln) => ln.trim() === 'if (variant === "grid") {');
  const ind = grid.length === 1 ? indentOf(lines[grid[0]]) : '  ';
  const i1 = ind + '  ', i2 = ind + '    ', i3 = ind + '      ';
  const branch = [
    `${ind}if (variant === "meteor") {`,
    `${i1}return (`,
    `${i2}<div`,
    `${i3}aria-hidden="true"`,
    `${i3}className="pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-zinc-950"`,
    `${i2}>`,
    `${i3}<div className="meteor-sky" />`,
    `${i3}<div className="meteor meteor-1" />`,
    `${i3}<div className="meteor meteor-2" />`,
    `${i3}<div className="meteor meteor-3" />`,
    `${i3}<div className="meteor meteor-4" />`,
    `${i3}<div className="meteor meteor-5" />`,
    `${i3}<div className="meteor meteor-6" />`,
    `${i3}<div className="meteor meteor-7" />`,
    `${i3}<div className="meteor meteor-8" />`,
    ``,
    `${i3}<div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(9,9,11,0.65)_80%)]" />`,
    `${i2}</div>`,
    `${i1});`,
    `${ind}}`,
    ``,
  ];
  edits.push({ after: ret - 1, lines: branch });
  return edits;
});

// ---------- 2. animation-controls.css: CSS meteor ----------
prep('apps/web/app/animation-controls.css', '.meteor', (_lines, src) => {
  const css = `
/* METEOR: bintang jatuh melintas berkala di latar. */
html[data-background-animation="meteor"] .ambient-orb,
html[data-background-animation="meteor"] .animated-grid,
html[data-background-animation="meteor"] .particle {
  animation: none !important;
  opacity: 0 !important;
}

html[data-animations="disabled"] .meteor,
html[data-background-animation="none"] .meteor {
  animation: none !important;
  opacity: 0 !important;
}

@media (prefers-reduced-motion: reduce) {
  html[data-background-animation] .meteor {
    animation: none !important;
    opacity: 0 !important;
  }
}

.meteor-sky {
  position: absolute;
  inset: 0;
  opacity: 0.7;
  background-image:
    radial-gradient(1.5px 1.5px at 12% 22%, rgba(255, 255, 255, 0.85), transparent 60%),
    radial-gradient(1px 1px at 28% 68%, rgba(255, 255, 255, 0.6), transparent 60%),
    radial-gradient(1.5px 1.5px at 44% 14%, rgba(255, 244, 214, 0.8), transparent 60%),
    radial-gradient(1px 1px at 57% 42%, rgba(255, 255, 255, 0.55), transparent 60%),
    radial-gradient(1.5px 1.5px at 71% 26%, rgba(255, 255, 255, 0.75), transparent 60%),
    radial-gradient(1px 1px at 83% 58%, rgba(255, 244, 214, 0.6), transparent 60%),
    radial-gradient(1.5px 1.5px at 92% 18%, rgba(255, 255, 255, 0.8), transparent 60%),
    radial-gradient(1px 1px at 6% 82%, rgba(255, 255, 255, 0.5), transparent 60%),
    radial-gradient(1px 1px at 36% 88%, rgba(255, 255, 255, 0.5), transparent 60%),
    radial-gradient(1.5px 1.5px at 64% 78%, rgba(255, 244, 214, 0.65), transparent 60%);
}

.meteor {
  position: absolute;
  width: 170px;
  height: 2px;
  border-radius: 9999px;
  background: linear-gradient(
    to left,
    rgba(255, 255, 255, 0.95),
    rgba(250, 204, 21, 0.55) 35%,
    transparent 78%
  );
  opacity: 0;
  transform: rotate(35deg);
  animation: meteor-fall 8s linear infinite;
  will-change: transform, opacity;
}

.meteor::before {
  content: "";
  position: absolute;
  right: -3px;
  top: 50%;
  width: 6px;
  height: 6px;
  border-radius: 9999px;
  background: #fff7d6;
  box-shadow: 0 0 12px 3px rgba(250, 204, 21, 0.75);
  transform: translateY(-50%);
}

@keyframes meteor-fall {
  0% {
    opacity: 0;
    transform: rotate(35deg) translateX(0);
  }
  5% {
    opacity: 1;
  }
  25% {
    opacity: 1;
  }
  35%,
  100% {
    opacity: 0;
    transform: rotate(35deg) translateX(65vw);
  }
}

.meteor-1 { top: 6%; left: 4%; animation-duration: 7s; animation-delay: 0s; }
.meteor-2 { top: 16%; left: 30%; animation-duration: 9s; animation-delay: 1.8s; }
.meteor-3 { top: -4%; left: 52%; animation-duration: 8s; animation-delay: 3.6s; }
.meteor-4 { top: 26%; left: 12%; animation-duration: 10s; animation-delay: 5.2s; }
.meteor-5 { top: 2%; left: 68%; animation-duration: 7.5s; animation-delay: 2.7s; }
.meteor-6 { top: 34%; left: 42%; animation-duration: 9.5s; animation-delay: 6.8s; }
.meteor-7 { top: 12%; left: -6%; animation-duration: 8.5s; animation-delay: 4.4s; }
.meteor-8 { top: 22%; left: 78%; animation-duration: 11s; animation-delay: 8s; }
`;
  return src.replace(/\s+$/, '') + '\n' + css;
});

// ---------- 3. PageShell: teruskan varian meteor ----------
prep('apps/web/components/PageShell.tsx', '"meteor"', (lines) => {
  const hits = findLines(lines, (ln) => ln.trim() === 'background === "particles"');
  if (!expect('PageShell.tsx', 'cek particles', hits, 1)) return null;
  const ind = indentOf(lines[hits[0]]);
  return [{
    after: hits[0],
    replace: true,
    lines: [`${ind}background === "particles" ||`, `${ind}background === "meteor"`],
  }];
});

// ---------- 4. layout.tsx: normalize kenal meteor ----------
prep('apps/web/app/layout.tsx', '"meteor"', (lines) => {
  const hits = findLines(lines, (ln) => ln.trim() === 'if (compact.includes("grid")) return "grid";');
  if (!expect('layout.tsx', 'cek grid', hits, 1)) return null;
  return [{
    after: hits[0] - 1,
    lines: [`${indentOf(lines[hits[0]])}if (compact.includes("meteor")) return "meteor";`],
  }];
});

// ---------- 5. API settings: wire field animasi ----------
prep('apps/admin/app/api/settings/route.ts', 'backgroundAnimation', (lines) => {
  const edits: Edit[] = [];
  const sel = findLines(lines, (ln) => ln.trim() === 'adminWhatsApp: true,');
  if (!expect('route.ts', 'select adminWhatsApp', sel, 1)) return null;
  const sind = indentOf(lines[sel[0]]);
  edits.push({
    after: sel[0],
    lines: [
      `${sind}animationsEnabled: true,`,
      `${sind}backgroundAnimation: true,`,
      `${sind}cardAnimation: true,`,
      `${sind}buttonAnimation: true,`,
    ],
  });

  const fb = findLines(lines, (ln) => ln.trim() === 'adminWhatsApp: null,');
  if (!expect('route.ts', 'fallback adminWhatsApp', fb, 1)) return null;
  const find2 = indentOf(lines[fb[0]]);
  edits.push({
    after: fb[0],
    lines: [
      `${find2}animationsEnabled: true,`,
      `${find2}backgroundAnimation: "ambient",`,
      `${find2}cardAnimation: "lift",`,
      `${find2}buttonAnimation: "shimmer",`,
    ],
  });

  const parse = findLines(lines, (ln) => ln.includes('const adminWhatsApp = typeof input.adminWhatsApp'));
  if (!expect('route.ts', 'parsing adminWhatsApp', parse, 1)) return null;
  const pind = indentOf(lines[parse[0]]);
  edits.push({
    after: parse[0],
    lines: [
      `${pind}const animationsEnabled = typeof input.animationsEnabled === "boolean" ? input.animationsEnabled : true;`,
      `${pind}const backgroundAnimation = typeof input.backgroundAnimation === "string" && input.backgroundAnimation.trim() ? input.backgroundAnimation.trim().slice(0, 50) : "ambient";`,
      `${pind}const cardAnimation = typeof input.cardAnimation === "string" && input.cardAnimation.trim() ? input.cardAnimation.trim().slice(0, 50) : "lift";`,
      `${pind}const buttonAnimation = typeof input.buttonAnimation === "string" && input.buttonAnimation.trim() ? input.buttonAnimation.trim().slice(0, 50) : "shimmer";`,
    ],
  });

  const data = findLines(lines, (ln) => ln.trim() === 'adminWhatsApp,');
  if (!expect('route.ts', 'adminWhatsApp di data', data, 1)) return null;
  const dind = indentOf(lines[data[0]]);
  edits.push({
    after: data[0],
    lines: [
      `${dind}animationsEnabled,`,
      `${dind}backgroundAnimation,`,
      `${dind}cardAnimation,`,
      `${dind}buttonAnimation,`,
    ],
  });
  return edits;
});

// ---------- 6. Pengaturan admin: kartu opsi Meteor ----------
prep('apps/admin/app/dashboard/settings/page.tsx', '"meteor"', (lines) => {
  const desc = findLines(lines, (ln) => ln.includes('Glow lembut bergerak di background.'));
  if (!expect('settings/page.tsx', 'deskripsi Ambient', desc, 1)) return null;
  const close = desc[0] + 1;
  if ((lines[close] ?? '').trim() !== '},') {
    console.error('GAGAL: baris sesudah deskripsi Ambient bukan }, . Tidak diubah.');
    return null;
  }
  const ind = indentOf(lines[close]);
  const i1 = ind + '  ', i2 = ind + '    ';
  return [{
    after: close,
    lines: [
      `${ind}{`,
      `${i1}value: "meteor",`,
      `${i1}title: "Meteor",`,
      `${i1}description:`,
      `${i2}"Bintang jatuh melintas berkala di background.",`,
      `${ind}},`,
    ],
  }];
});

if (failed) {
  console.error('Ada penanda yang gagal. TIDAK ada file yang diubah.');
  process.exit(1);
}
for (const p of prepared) {
  copyFileSync(p.path, p.path + '.bak-meteor');
  writeFileSync(p.path, p.hadCRLF ? p.out.replace(/\n/g, '\r\n') : p.out, 'utf8');
  console.log('OK:', p.path, '(backup .bak-meteor)');
}
console.log('Selesai. Pilih "Meteor" di Pengaturan > Background Animation, lalu simpan.');
