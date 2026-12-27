import { readFileSync, writeFileSync, copyFileSync } from "fs";
type Edit = { file: string; label: string; from: string; to: string; count: number };
const edits: Edit[] = [
  { file: "apps/web/app/animation-controls.css", label: "meteor tetap jalan walau reduced-motion", from: '@media (prefers-reduced-motion: reduce) {\n  html[data-background-animation] .meteor {\n    animation: none !important;\n    opacity: 0 !important;\n  }\n}', to: '/* Meteor tetap jalan di HP walau reduced-motion, atas permintaan pemilik toko. */', count: 1 },
  { file: "apps/web/app/page.tsx", label: "footer copyright dibenerin", from: "Ã‚Â©", to: "©", count: 1 },
  { file: "apps/web/app/page.tsx", label: "footer titik tengah dibenerin", from: "Ã‚Â·", to: "·", count: 2 },
];
async function main() {
  const byFile = new Map<string, Edit[]>();
  for (const e of edits) byFile.set(e.file, [...(byFile.get(e.file) ?? []), e]);
  const prepared = new Map<string, string>();
  for (const [file, list] of byFile) {
    const raw = readFileSync(file, "utf8");
    const crlf = raw.includes("\r\n");
    let text = raw.replace(/\r\n/g, "\n");
    for (const e of list) {
      const found = text.split(e.from).length - 1;
      if (found !== e.count) throw new Error(`BERHENTI: ${e.label} ditemukan ${found}x, diharapkan ${e.count}x. File tidak diubah.`);
      text = text.split(e.from).join(e.to);
      console.log(`OK: ${e.label}`);
    }
    prepared.set(file, crlf ? text.replace(/\n/g, "\r\n") : text);
  }
  for (const [file, content] of prepared) {
    copyFileSync(file, file + ".bak-meteor-footer");
    writeFileSync(file, content, "utf8");
    console.log(`SELESAI: ${file} diperbarui. Backup: ${file}.bak-meteor-footer`);
  }
  console.log("Lanjut: pnpm.cmd --filter web exec tsc --noEmit");
}
main().catch((err) => { console.error(String(err?.message ?? err)); process.exit(1); });
