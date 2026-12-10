// Notifikasi WhatsApp via gateway Fonnte untuk order baru.
// Dipanggil dari createOrder setelah transaksi sukses.
// Fungsi ini TIDAK PERNAH throw: kegagalan kirim hanya dicatat di log
// server, supaya order pelanggan tidak pernah ikut gagal.
//
// Konfigurasi lewat env (apps/web/.env.local):
//   FONNTE_TOKEN          = token device dari dashboard Fonnte
//   WHATSAPP_NOTIFY_PHONE = nomor WA tujuan (format 628xxxx)

type OrderNotification = {
  invoice: string;
  productName: string;
  qty: number;
  total: number;
  customerName: string;
  customerEmail: string;
  formType: string;
  whatsapp?: string | null;
  gameUserId?: string | null;
  gameServerId?: string | null;
  loginVia?: string | null;
  accountIdentifier?: string | null;
  accountPassword?: string | null;
  requestHero?: string | null;
  targetAccount?: string | null;
  customerNote?: string | null;
  startRank?: string | null;
  targetRank?: string | null;
};

const money = (value: number) =>
  `Rp${Number(value ?? 0).toLocaleString("id-ID")}`;

function dataLines(d: OrderNotification): string[] {
  const lines: string[] = [];
  if (d.whatsapp) lines.push(`WhatsApp: ${d.whatsapp}`);
  if (d.formType === "TOPUP") {
    if (d.gameUserId) lines.push(`User ID: ${d.gameUserId}`);
    if (d.gameServerId) lines.push(`Server ID: ${d.gameServerId}`);
  }
  if (d.formType === "JOKI") {
    if (d.loginVia) lines.push(`Login Via: ${d.loginVia}`);
    if (d.accountIdentifier) lines.push(`ID Akun: ${d.accountIdentifier}`);
    if (d.accountPassword) lines.push(`Password: ${d.accountPassword}`);
    if (d.startRank) lines.push(`Rank Awal: ${d.startRank}`);
    if (d.targetRank) lines.push(`Rank Tujuan: ${d.targetRank}`);
    if (d.requestHero) lines.push(`Request Hero: ${d.requestHero}`);
  }
  if (d.formType === "SOSMED") {
    if (d.targetAccount) lines.push(`Target: ${d.targetAccount}`);
  }
  if (d.customerNote) lines.push(`Catatan: ${d.customerNote}`);
  return lines;
}

// Samakan format nomor: hanya digit, awalan 0 diganti 62.
function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  return digits;
}

export async function sendOrderNotification(d: OrderNotification) {
  const token = process.env.FONNTE_TOKEN?.trim();
  const targetRaw = process.env.WHATSAPP_NOTIFY_PHONE?.trim();

  if (!token || !targetRaw) {
    console.log(
      "[WA NOTIF] Konfigurasi belum lengkap, notifikasi dilewati."
    );
    return;
  }

  const message = [
    `ORDER BARU - ${d.invoice}`,
    `Produk: ${d.productName} x${d.qty}`,
    `Total: ${money(d.total)}`,
    `Pembeli: ${d.customerName} (${d.customerEmail})`,
    `Mode: ${d.formType}`,
    ...dataLines(d),
  ].join("\n");

  try {
    const res = await fetch("https://api.fonnte.com/send", {
      method: "POST",
      headers: {
        Authorization: token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        target: normalizePhone(targetRaw),
        message,
      }),
      signal: AbortSignal.timeout(6000),
    });

    const text = await res.text();

    if (!res.ok) {
      console.error(
        `[WA NOTIF] Gagal kirim (${res.status}): ${text.slice(0, 300)}`
      );
    } else {
      console.log(`[WA NOTIF] Terkirim untuk invoice ${d.invoice}`);
    }
  } catch (error) {
    console.error("[WA NOTIF] Error:", error);
  }
}
