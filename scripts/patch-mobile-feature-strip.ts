// Patch lanjutan layout mobile Paid Pedia v2:
// kartu fitur (QUICK TRUST STRIP) di HP jadi 3 kolom ringkas sejajar,
// bukan menumpuk full-width. Desktop/tablet (sm ke atas) tidak berubah.
// Aman: semua penanda dicek jumlahnya dulu; kalau tidak cocok, TIDAK ada file yang diubah.
import { copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Replacement = { label: string; from: string; to: string; count: number };

const REPLACEMENTS: Replacement[] = [
  {
    label: "wadah kartu fitur 3 kolom di HP",
    from: '<section className="mx-auto grid max-w-[1440px] grid-cols-1 gap-3 px-4 py-5 sm:grid-cols-3 sm:px-6 lg:px-10">',
    to: '<section className="mx-auto grid max-w-[1440px] grid-cols-3 gap-2 px-3 py-4 sm:gap-3 sm:px-6 sm:py-5 lg:px-10">',
    count: 1,
  },
  {
    label: "kartu fitur vertikal ringkas di HP",
    from: '<div className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.025] px-4 py-3">',
    to: '<div className="flex flex-col items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.025] px-2 py-3 text-center sm:flex-row sm:gap-3 sm:px-4 sm:text-left">',
    count: 3,
  },
  {
    label: "ikon kartu fitur sedikit lebih kecil di HP",
    from: "flex h-10 w-10 items-center justify-center rounded-lg",
    to: "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg sm:h-10 sm:w-10",
    count: 3,
  },
  {
    label: "judul Pemesanan Praktis ringkas di HP",
    from: '<p className="text-sm font-bold">Pemesanan Praktis</p>',
    to: '<p className="text-[11px] font-bold leading-tight sm:text-sm">Pemesanan Praktis</p>',
    count: 1,
  },
  {
    label: "judul Status Transaksi ringkas di HP",
    from: '<p className="text-sm font-bold">Status Transaksi</p>',
    to: '<p className="text-[11px] font-bold leading-tight sm:text-sm">Status Transaksi</p>',
    count: 1,
  },
  {
    label: "judul Bantuan Pelanggan ringkas di HP",
    from: '<p className="text-sm font-bold">Bantuan Pelanggan</p>',
    to: '<p className="text-[11px] font-bold leading-tight sm:text-sm">Bantuan Pelanggan</p>',
    count: 1,
  },
  {
    label: "deskripsi kartu fitur disembunyikan di HP",
    from: '<p className="mt-0.5 text-xs text-zinc-400">',
    to: '<p className="mt-0.5 hidden text-xs text-zinc-400 sm:block">',
    count: 3,
  },
];

function countOccurrences(text: string, needle: string): number {
  return text.split(needle).length - 1;
}

async function main(): Promise<void> {
  const target = join(process.cwd(), "apps", "web", "app", "page.tsx");
  if (!existsSync(target)) {
    throw new Error(`File tidak ditemukan: ${target} (jalankan dari root project)`);
  }

  const original = readFileSync(target, "utf8");
  // Normalisasi CRLF dulu supaya penanda cocok di file Windows.
  let content = original.replace(/\r\n/g, "\n");

  for (const item of REPLACEMENTS) {
    const found = countOccurrences(content, item.from);
    if (found !== item.count) {
      throw new Error(
        `BERHENTI AMAN: penanda "${item.label}" ditemukan ${found}x, diharapkan ${item.count}x. File TIDAK diubah.`,
      );
    }
  }

  for (const item of REPLACEMENTS) {
    content = content.split(item.from).join(item.to);
    console.log(`OK: ${item.label}`);
  }

  const backup = `${target}.bak-mobile-features`;
  copyFileSync(target, backup);
  writeFileSync(target, content, "utf8");
  console.log(`SELESAI: apps/web/app/page.tsx diperbarui. Backup: ${backup}`);
  console.log("Lanjut: pnpm.cmd --filter web exec tsc --noEmit");
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
