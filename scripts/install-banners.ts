import { put } from "@vercel/blob";
import { PrismaClient } from "@prisma/client";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";

// Pasang 3 banner poster ke Blob + tabel Banner (Neon).
// REPLACE=1 -> hapus banner lama dulu. Tanpa REPLACE -> banner baru ditambahkan.
const BANNERS = [
  { file: "banner-topup-game-v2.jpg", title: "Top Up Game Tercepat & Termurah", link: "/products" },
  { file: "banner-joki-ml-v2.jpg", title: "Joki Mobile Legends", link: "/categories/joki-mobile-legends" },
  { file: "banner-akun-ganteng-v2.jpg", title: "Akun Ganteng Harga Pelajar", link: "/products" },
];

async function main() {
  const downloads = path.join(os.homedir(), "Downloads");
  for (const b of BANNERS) {
    const p = path.join(downloads, b.file);
    if (!fs.existsSync(p)) throw new Error(`File tidak ditemukan: ${p}`);
  }
  // Baca string Neon dari file .env.neon.local bila ada (tempel manual via Notepad)
  const neonFile = path.join(process.cwd(), ".env.neon.local");
  if (fs.existsSync(neonFile)) {
    const m = fs.readFileSync(neonFile, "utf8").match(/postgresql:\/\/[^\s"']+/);
    if (m) process.env.DATABASE_URL = m[0];
  }
  if (!process.env.DATABASE_URL || !process.env.DATABASE_URL.startsWith("postgresql://"))
    throw new Error("DATABASE_URL Neon belum valid. Tempel string Neon ke file .env.neon.local dulu.");
  console.log("Target database:", process.env.DATABASE_URL.includes("neon.tech") ? "NEON (online)" : "LOKAL");
  if (!process.env.BLOB_STORE_ID && !process.env.BLOB_READ_WRITE_TOKEN)
    throw new Error("Env Blob kosong. Muat BLOB_STORE_ID + VERCEL_OIDC_TOKEN dari .env.vercel.local dulu.");

  const prisma = new PrismaClient();
  try {
    if (process.env.REPLACE === "1") {
      const del = await prisma.banner.deleteMany({});
      console.log(`Banner lama dihapus: ${del.count}`);
    }
    for (const b of BANNERS) {
      const buf = fs.readFileSync(path.join(downloads, b.file));
      const opts: any = { access: "public", contentType: "image/jpeg", addRandomSuffix: false, allowOverwrite: true };
      if (process.env.BLOB_READ_WRITE_TOKEN) opts.token = process.env.BLOB_READ_WRITE_TOKEN;
      else opts.storeId = process.env.BLOB_STORE_ID;
      const blob = await put(`banners/${b.file}`, buf, opts);
      const row = await prisma.banner.create({
        data: { title: b.title, image: blob.url, link: b.link },
      });
      console.log(`OK ${b.title} -> ${blob.url} (id ${row.id})`);
    }
    const total = await prisma.banner.count();
    console.log(`Selesai. Total banner di database: ${total}`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
