import { readFileSync, writeFileSync, copyFileSync } from "fs";

type Edit = { file: string; label: string; from: string; to: string; count: number };

const edits: Edit[] = [
  { file: "apps/web/components/SiteNavbar.tsx", label: "menu atas diratakan di HP", from: "items-center gap-1 overflow-x-auto px-3", to: "items-center justify-between gap-0 px-2 sm:justify-start sm:gap-1", count: 1 },
  { file: "apps/web/components/SiteNavbar.tsx", label: "item menu ringkas di HP", from: "px-3 py-3 text-xs", to: "px-1.5 py-2.5 text-[11px]", count: 4 },
  { file: "apps/web/components/SiteNavbar.tsx", label: "jarak ikon menu ringkas di HP", from: "items-center gap-2 border-b-2", to: "items-center gap-1 border-b-2 sm:gap-2", count: 4 },
  { file: "apps/web/components/LiveChatWidget.tsx", label: "posisi tombol chat lebih rapat di HP", from: "fixed bottom-5 right-5 z-50", to: "fixed bottom-4 right-4 z-50 sm:bottom-5 sm:right-5", count: 1 },
  { file: "apps/web/components/LiveChatWidget.tsx", label: "tombol Chat Admin lebih kecil di HP", from: "rounded-full bg-amber-500 px-5 py-3 font-bold text-black shadow-xl", to: "rounded-full bg-amber-500 px-4 py-2.5 text-sm font-bold text-black shadow-xl sm:px-5 sm:py-3 sm:text-base", count: 1 },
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
    copyFileSync(file, file + ".bak-mobile-navbar-chat");
    writeFileSync(file, content, "utf8");
    console.log(`SELESAI: ${file} diperbarui. Backup: ${file}.bak-mobile-navbar-chat`);
  }
  console.log("Lanjut: pnpm.cmd --filter web exec tsc --noEmit");
}
main().catch((err) => { console.error(String(err?.message ?? err)); process.exit(1); });
