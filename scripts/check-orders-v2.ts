// Cek 3 order tes + konfigurasi pembayaran langsung dari database.
// Jalan: pnpm.cmd exec tsx scripts/check-orders-v2.ts
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { PrismaClient } from "@prisma/client";

// Baca DATABASE_URL dari .env root (pola sama seperti script import).
const envPath = resolve(process.cwd(), ".env");
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, "utf8").split("\n")) {
    const m = line.match(/^\s*DATABASE_URL\s*=\s*(.+)\s*$/);
    if (m && !process.env.DATABASE_URL) {
      process.env.DATABASE_URL = m[1].replace(/^["']|["']$/g, "");
    }
  }
}

const prisma = new PrismaClient();

const invoices = [
  "PP-1796584320669-65F42A7A",
  "PP-1796584561473-BA2C6ACE",
  "PP-1796585646138-5959446A",
];

async function main() {
  const orders = await prisma.order.findMany({
    where: { invoice: { in: invoices } },
    select: {
      invoice: true,
      status: true,
      createdAt: true,
      whatsapp: true,
      loginVia: true,
      accountIdentifier: true,
      gameUserId: true,
      gameServerId: true,
      payment: { select: { status: true, provider: true } },
      items: { select: { product: { select: { name: true } } } },
    },
  });

  console.log(`Ditemukan ${orders.length} dari ${invoices.length} order:`);
  for (const inv of invoices) {
    const o = orders.find((x) => x.invoice === inv);
    if (!o) {
      console.log(`- ${inv}: TIDAK ADA DI DATABASE`);
      continue;
    }
    console.log(
      `- ${inv}: status=${o.status}, produk=${o.items
        .map((i) => i.product.name)
        .join(", ")}, payment=${o.payment ? `${o.payment.provider}/${o.payment.status}` : "tidak ada"}, whatsapp=${o.whatsapp ?? "-"}, loginVia=${o.loginVia ?? "-"}, accountIdentifier=${o.accountIdentifier ?? "-"}, gameUserId=${o.gameUserId ?? "-"}`
    );
  }

  const settings = await prisma.paymentSetting.findFirst({
    select: { qrisImage: true, danaNumber: true, bcaNumber: true },
  });
  console.log(
    `PaymentSetting: qrisImage=${settings?.qrisImage ? `terisi (${settings.qrisImage.length} karakter)` : "KOSONG"}, danaNumber=${settings?.danaNumber ? "terisi" : "KOSONG"}, bcaNumber=${settings?.bcaNumber ? "terisi" : "KOSONG"}`
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
