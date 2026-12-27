import { readFileSync, writeFileSync, copyFileSync } from "fs";
type Edit = { file: string; label: string; from: string; to: string; count: number };
const meteorMobile = `
@media (max-width: 640px) {
  .meteor-sky { opacity: 1; }
  .meteor { width: 130px; height: 3px; }
  .meteor::before { width: 8px; height: 8px; box-shadow: 0 0 16px 5px rgba(250, 204, 21, 0.9); }
}`;
const edits: Edit[] = [
  { file: "apps/web/components/SiteNavbar.tsx", label: "label Produk pendek di HP", from: "{text.products}", to: '<span className="sm:hidden">Produk</span><span className="hidden sm:inline">{text.products}</span>', count: 1 },
  { file: "apps/web/components/SiteNavbar.tsx", label: "label Kategori pendek di HP", from: "{text.categories}", to: '<span className="sm:hidden">Kategori</span><span className="hidden sm:inline">{text.categories}</span>', count: 1 },
  { file: "apps/web/components/SiteNavbar.tsx", label: "label Transaksi pendek di HP", from: "{text.transactions}", to: '<span className="sm:hidden">Transaksi</span><span className="hidden sm:inline">{text.transactions}</span>', count: 1 },
  { file: "apps/web/app/animation-controls.css", label: "meteor lebih kelihatan di HP", from: ".meteor-8 { top: 22%; left: 78%; animation-duration: 11s; animation-delay: 8s; }", to: ".meteor-8 { top: 22%; left: 78%; animation-duration: 11s; animation-delay: 8s; }" + meteorMobile, count: 1 },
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
    copyFileSync(file, file + ".bak-mobile-nav-meteor");
    writeFileSync(file, content, "utf8");
    console.log(`SELESAI: ${file} diperbarui. Backup: ${file}.bak-mobile-nav-meteor`);
  }
  console.log("Lanjut: pnpm.cmd --filter web exec tsc --noEmit");
}
main().catch((err) => { console.error(String(err?.message ?? err)); process.exit(1); });
