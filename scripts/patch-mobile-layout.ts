import * as fs from "fs";
import * as path from "path";

// Patch layout mobile: banner carousel rasio 3:1, overlay ditipiskan,
// menu navigasi muat di layar HP. Desktop tidak berubah.
const EDITS: { file: string; from: string; to: string }[] = [
  {
    file: "apps/web/components/HeroBannerCarousel.tsx",
    from: "hero-banner group relative isolate min-h-[300px] overflow-hidden",
    to: "hero-banner group relative isolate aspect-[3/1] overflow-hidden",
  },
  {
    file: "apps/web/components/HeroBannerCarousel.tsx",
    from: "sm:min-h-[360px] lg:min-h-[420px]",
    to: "lg:aspect-auto lg:min-h-[420px]",
  },
  {
    file: "apps/web/components/HeroBannerCarousel.tsx",
    from: "bg-gradient-to-r from-[#0b0b0c]/95 via-[#0b0b0c]/70 to-[#0b0b0c]/15",
    to: "bg-gradient-to-r from-[#0b0b0c]/35 via-transparent to-transparent",
  },
  {
    file: "apps/web/components/HeroBannerCarousel.tsx",
    from: "absolute inset-x-0 bottom-0 z-10 flex justify-center p-6 sm:p-8",
    to: "absolute inset-x-0 bottom-0 z-10 flex justify-center p-3 sm:p-8",
  },
  {
    file: "apps/web/components/SiteNavbar.tsx",
    from: "mx-auto flex max-w-[1440px] items-center gap-1 overflow-x-auto px-3 sm:px-6 lg:px-10",
    to: "mx-auto flex max-w-[1440px] items-center justify-between gap-0 overflow-x-auto px-2 sm:justify-start sm:gap-1 sm:px-6 lg:px-10",
  },
  {
    file: "apps/web/components/SiteNavbar.tsx",
    from: "inline-flex shrink-0 items-center gap-2 border-b-2 border-transparent px-3 py-3 text-xs font-semibold",
    to: "inline-flex shrink-0 items-center gap-1.5 border-b-2 border-transparent px-2 py-3 text-[11px] font-semibold sm:gap-2 sm:px-4 sm:text-sm",
  },
];

async function main() {
  const byFile = new Map<string, typeof EDITS>();
  for (const e of EDITS) {
    if (!byFile.has(e.file)) byFile.set(e.file, []);
    byFile.get(e.file)!.push(e);
  }
  for (const [file, edits] of byFile) {
    const p = path.join(process.cwd(), file);
    const raw = fs.readFileSync(p, "utf8");
    const crlf = raw.includes("\r\n");
    let s = raw.replace(/\r\n/g, "\n");
    for (const e of edits) {
      const count = s.split(e.from).length - 1;
      if (count !== 1) throw new Error(`${file}: penanda ketemu ${count}x, berhenti: ${e.from.slice(0, 60)}...`);
      s = s.replace(e.from, e.to);
    }
    fs.copyFileSync(p, p + ".bak-mobile");
    fs.writeFileSync(p, crlf ? s.replace(/\n/g, "\r\n") : s, "utf8");
    console.log(`OK ${file} (${edits.length} edit, backup .bak-mobile)`);
  }
  console.log("Selesai. Jalankan tsc web lalu commit + push biar Vercel redeploy.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
