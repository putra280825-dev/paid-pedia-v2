import {
  copyFileSync,
  readFileSync,
  writeFileSync,
} from "node:fs";

// Patch bedah untuk halaman detail pesanan admin:
// 1) menghapus sisa console.log debug "[ORDER DETAIL DEBUG]"
// 2) menambahkan const hasOrderData setelah const total
// 3) menyisipkan section "Data Akun & Kontak" sebelum section Produk
// Script berhenti TANPA menulis apa pun bila titik jangkar tidak
// ditemukan persis seperti yang diharapkan.

const filePath =
  "apps/admin/app/dashboard/orders/[id]/page.tsx";

const original = readFileSync(filePath, "utf8");
let content = original;

// --- 1) Hapus blok console.log debug (4 baris) ---
{
  const lines = content.split("\n");
  const idx = lines.findIndex((l) =>
    l.includes("[ORDER DETAIL DEBUG]")
  );

  if (idx >= 0) {
    const end = idx + 3;

    if (!lines[end] || !lines[end].includes("});")) {
      throw new Error(
        "Bentuk blok console.log tidak sesuai perkiraan. Berhenti, file tidak diubah."
      );
    }

    lines.splice(idx, 4);
    content = lines.join("\n");
    console.log("1) console.log debug dihapus.");
  } else {
    console.log(
      "1) console.log debug tidak ditemukan (sudah bersih)."
    );
  }
}

// --- 2) Tambahkan const hasOrderData ---
if (!content.includes("hasOrderData")) {
  const anchor = "const total = Number(order.total);";
  const at = content.indexOf(anchor);

  if (at < 0) {
    throw new Error(
      "Anchor const total tidak ditemukan. Berhenti, file tidak diubah."
    );
  }

  const block =
    "\n\n  const hasOrderData = Boolean(" +
    "\n    order.whatsapp ||" +
    "\n      order.gameUserId ||" +
    "\n      order.gameServerId ||" +
    "\n      order.loginVia ||" +
    "\n      order.accountIdentifier ||" +
    "\n      order.accountPassword ||" +
    "\n      order.requestHero ||" +
    "\n      order.targetAccount ||" +
    "\n      order.customerNote" +
    "\n  );";

  content =
    content.slice(0, at + anchor.length) +
    block +
    content.slice(at + anchor.length);

  console.log("2) const hasOrderData ditambahkan.");
} else {
  console.log("2) hasOrderData sudah ada, dilewati.");
}

// --- 3) Sisipkan section Data Akun & Kontak ---
if (!content.includes("Data Akun & Kontak")) {
  const lines = content.split("\n");

  const candidates = lines
    .map((l, i) => (l.trim() === "Produk" ? i : -1))
    .filter((i) => i >= 0)
    .filter((i) => {
      // Kandidat harus judul <h2>: salah satu dari 2 baris
      // sebelumnya memuat "<h2" (menyaring header tabel dll.)
      for (let j = Math.max(0, i - 2); j < i; j++) {
        if (lines[j].includes("<h2")) return true;
      }
      return false;
    });

  if (candidates.length !== 1) {
    throw new Error(
      `Ditemukan ${candidates.length} kandidat baris "Produk" (harus tepat 1). Berhenti, file tidak diubah.`
    );
  }

  let sectionIdx = -1;

  for (
    let i = candidates[0];
    i >= Math.max(0, candidates[0] - 8);
    i--
  ) {
    if (lines[i].includes("<section")) {
      sectionIdx = i;
      break;
    }
  }

  if (sectionIdx < 0) {
    throw new Error(
      "Tag <section> untuk Produk tidak ditemukan. Berhenti, file tidak diubah."
    );
  }

  const cell = (
    cond: string,
    label: string,
    valueJsx: string[],
    extraDivClass = ""
  ) => [
    `              {${cond} && (`,
    `                <div${extraDivClass}>`,
    '                  <p className="text-xs text-zinc-500">',
    `                    ${label}`,
    "                  </p>",
    "",
    ...valueJsx,
    "                </div>",
    "              )}",
    "",
  ];

  const plainValue = (expr: string, breakAll = false) => [
    `                  <p className="mt-1 ${
      breakAll ? "break-all " : ""
    }font-medium">`,
    `                    {${expr}}`,
    "                  </p>",
  ];

  const sectionLines: string[] = [
    "        {hasOrderData && (",
    '          <section className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900 p-6">',
    '            <h2 className="text-lg font-bold">',
    "              Data Akun & Kontak",
    "            </h2>",
    "",
    '            <div className="mt-5 grid gap-4 sm:grid-cols-2">',
    ...cell("order.whatsapp", "WhatsApp", [
      "                  <a",
      '                    href={"https://wa.me/" + order.whatsapp.replace(/\\D/g, "").replace(/^0/, "62")}',
      '                    target="_blank"',
      '                    rel="noreferrer"',
      '                    className="mt-1 block font-medium text-emerald-400 hover:underline"',
      "                  >",
      "                    {order.whatsapp}",
      "                  </a>",
    ]),
    ...cell(
      "order.gameUserId",
      "User ID Game",
      plainValue("order.gameUserId")
    ),
    ...cell(
      "order.gameServerId",
      "Server ID",
      plainValue("order.gameServerId")
    ),
    ...cell(
      "order.loginVia",
      "Login Via",
      plainValue("order.loginVia")
    ),
    ...cell(
      "order.accountIdentifier",
      "Email / ID Akun",
      plainValue("order.accountIdentifier", true)
    ),
    ...cell(
      "order.accountPassword",
      "Password Akun",
      plainValue("order.accountPassword")
    ),
    ...cell(
      "order.requestHero",
      "Request Hero",
      plainValue("order.requestHero")
    ),
    ...cell(
      "order.targetAccount",
      "Target Sosmed",
      plainValue("order.targetAccount", true)
    ),
    ...cell(
      "order.customerNote",
      "Catatan Pembeli",
      plainValue("order.customerNote"),
      ' className="sm:col-span-2"'
    ),
    "            </div>",
    "          </section>",
    "        )}",
    "",
  ];

  lines.splice(sectionIdx, 0, ...sectionLines);
  content = lines.join("\n");

  console.log(
    "3) Section Data Akun & Kontak disisipkan sebelum section Produk."
  );
} else {
  console.log("3) Section sudah ada, dilewati.");
}

// --- Tulis hasil (dengan backup) ---
if (content !== original) {
  copyFileSync(filePath, filePath + ".bak-orderdata");
  writeFileSync(filePath, content);
  console.log(
    "SELESAI: file diperbarui. Backup: page.tsx.bak-orderdata"
  );
} else {
  console.log("Tidak ada perubahan yang ditulis.");
}
