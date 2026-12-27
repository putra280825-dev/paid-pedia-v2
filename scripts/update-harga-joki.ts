import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';

const HARGA_BARU: Record<string, number> = {
  "3 Mythic/Honor": 20999,
  "3 Glory": 32999,
  "5 Mythic/Honor": 34999,
  "3 Immortal": 41999,
  "7 Mythic/Honor": 48999,
  "5 Glory": 55999,
  "5 Immortal": 69999,
  "7 Glory": 77999,
  "7 Immortal": 97999,
  "Paket 20 Star Honor + Bonus 5 Star Honor": 170999,
  "Paket 20 Star Glory + Bonus 5 Star Glory": 243999,
  "Paket 20 Star Immortal + Bonus 5 Star Immortal": 314999,
  "Master / Star": 2499,
  "GM / Star": 3499,
  "Epic / Star": 4499,
  "Legend / Star": 5499,
  "Mythic / Star": 7999,
  "Mythic Honor / Star": 9999,
  "Mythic Glory / Star": 13999,
  "Mythic Immortal / Star": 17999,
  "GM V - Epic V": 86999,
  "GM V - Legend V": 191999,
  "GM I - Mythic": 244999,
  "GM II - Mythic": 261999,
  "GM III - Mythic": 279999,
  "GM IV - Mythic": 296999,
  "GM V - Mythic": 314999,
  "Epic V - Legend V": 104999,
  "Epic I - Mythic": 142999,
  "Epic II - Mythic": 163999,
  "Epic III - Mythic": 184999,
  "Epic IV - Mythic": 205999,
  "Epic V - Mythic": 226999,
  "Legend V - Mythic": 121999,
  "Legend V - Mythic Honor": 275999,
  "Legend V - Mythic Glory": 503999,
  "Legend V - Mythic Immortal": 1133999,
  "Open Grading (Auto Star 15)": 76999,
  "Mythic Grading - Mythic Honor (25)": 153999,
  "Mythic Grading - Mythic Glory (50)": 380999,
  "Mythic Grading - Mythic Immortal (100)": 1010999,
  "Mythic Honor (25) - Mythic Glory (50)": 226999,
  "Mythic Honor (25) - Mythic Immortal (100)": 856999,
  "Mythic Glory (50) - Mythic Immortal (100)": 629999
};

function bacaEnvNeon(): string {
  const isi = fs.readFileSync('.env.neon.local', 'utf8');
  const m = isi.match(/DATABASE_URL\s*=\s*"?([^"\r\n]+)"?/) || isi.match(/(postgres(?:ql)?:\/\/[^\s"']+)/);
  if (!m) throw new Error('Connection string tidak ketemu di .env.neon.local');
  return m[1].trim();
}

async function main() {
  const url = bacaEnvNeon();
  if (!url.includes('neon.tech')) throw new Error('Bukan Neon, berhenti. Cek .env.neon.local');
  console.log('Target database: NEON (online)');
  const prisma = new PrismaClient({ datasources: { db: { url } } });
  const kategori = await prisma.category.findUnique({ where: { slug: 'joki-mobile-legends' } });
  if (!kategori) throw new Error('Kategori joki-mobile-legends tidak ketemu');
  const produk = await prisma.product.findMany({ where: { categoryId: kategori.id } });
  console.log('Produk joki di database:', produk.length);
  let diubah = 0;
  for (const p of produk) {
    const baru = HARGA_BARU[p.name];
    if (baru === undefined) { console.log('LEWAT (tidak ada di daftar):', p.name); continue; }
    if (Number(p.price) === baru) { console.log('SAMA:', p.name, baru); continue; }
    await prisma.product.update({ where: { id: p.id }, data: { price: baru } });
    console.log('UBAH:', p.name, Number(p.price), '->', baru);
    diubah++;
  }
  console.log('Selesai. Total diubah:', diubah);
  await prisma.$disconnect();
}
main().catch((e) => { console.error(e); process.exit(1); });
