import Link from "next/link";
import { prisma } from "@paidpedia/database";

export default async function VouchersPage() {
  const vouchers = await prisma.voucher.findMany({
    orderBy: {
      code: "asc",
    },
  });

  const getStatusStyle = (isActive: boolean) => {
    return isActive
      ? "bg-green-500/10 text-green-400 border-green-500/20"
      : "bg-red-500/10 text-red-400 border-red-500/20";
  };

  const getVoucherTypeStyle = (type: string) => {
    return type === "PERCENT"
      ? "bg-blue-500/10 text-blue-400 border-blue-500/20"
      : "bg-yellow-500/10 text-yellow-400 border-yellow-500/20";
  };

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div>
          <h1 className="text-3xl font-bold text-white">
            Voucher
          </h1>

          <p className="mt-2 text-zinc-400">
            Kelola voucher dan promo Paid Pedia.
          </p>
        </div>

        <Link
          href="/dashboard/vouchers/create"
          className="rounded-xl bg-yellow-400 px-5 py-3 font-bold text-black transition hover:bg-yellow-300"
        >
          + Tambah Voucher
        </Link>

      </div>

      {/* SUMMARY */}
      <div className="grid gap-5 md:grid-cols-3">

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">

          <p className="text-sm text-zinc-400">
            Total Voucher
          </p>

          <h2 className="mt-3 text-3xl font-bold text-white">
            {vouchers.length}
          </h2>

        </div>

        <div className="rounded-2xl border border-green-500/20 bg-zinc-900 p-6">

          <p className="text-sm text-zinc-400">
            Voucher Aktif
          </p>

          <h2 className="mt-3 text-3xl font-bold text-green-400">
            {vouchers.filter((voucher) => voucher.isActive).length}
          </h2>

        </div>

        <div className="rounded-2xl border border-red-500/20 bg-zinc-900 p-6">

          <p className="text-sm text-zinc-400">
            Voucher Nonaktif
          </p>

          <h2 className="mt-3 text-3xl font-bold text-red-400">
            {vouchers.filter((voucher) => !voucher.isActive).length}
          </h2>

        </div>

      </div>

      {/* TABLE */}
      <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">

        <div className="border-b border-zinc-800 p-6">

          <h2 className="text-xl font-bold text-white">
            Daftar Voucher
          </h2>

          <p className="mt-1 text-sm text-zinc-400">
            Semua voucher yang tersedia di sistem.
          </p>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-white">

            <thead className="bg-zinc-800/70 text-sm text-zinc-400">

              <tr>

                <th className="p-4 text-left">
                  Kode Voucher
                </th>

                <th className="p-4 text-left">
                  Tipe
                </th>

                <th className="p-4 text-left">
                  Nilai
                </th>

                <th className="p-4 text-left">
                  Expired
                </th>

                <th className="p-4 text-left">
                  Status
                </th>

                <th className="p-4 text-center">
                  Aksi
                </th>

              </tr>

            </thead>

            <tbody>

              {vouchers.map((voucher) => (

                <tr
                  key={voucher.id}
                  className="border-t border-zinc-800 transition hover:bg-zinc-800/40"
                >

                  <td className="p-4">

                    <p className="font-bold text-yellow-400">
                      {voucher.code}
                    </p>

                  </td>

                  <td className="p-4">

                    <span
                      className={`rounded-lg border px-3 py-1 text-xs font-semibold ${getVoucherTypeStyle(
                        voucher.type
                      )}`}
                    >
                      {voucher.type === "PERCENT"
                        ? "PERSEN"
                        : "POTONGAN"}
                    </span>

                  </td>

                  <td className="p-4 font-semibold">

                    {voucher.type === "PERCENT"
                      ? `${Number(voucher.value)}%`
                      : `Rp ${Number(voucher.value).toLocaleString(
                          "id-ID"
                        )}`}

                  </td>

                  <td className="p-4 text-sm text-zinc-400">

                    {voucher.expiredAt
                      ? new Date(
                          voucher.expiredAt
                        ).toLocaleDateString("id-ID", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })
                      : "Tidak ada"}

                  </td>

                  <td className="p-4">

                    <span
                      className={`rounded-lg border px-3 py-1 text-xs font-semibold ${getStatusStyle(
                        voucher.isActive
                      )}`}
                    >
                      {voucher.isActive
                        ? "AKTIF"
                        : "NONAKTIF"}
                    </span>

                  </td>

                  <td className="p-4">

                    <div className="flex justify-center">

                      <Link
                        href={`/dashboard/vouchers/${voucher.id}`}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
                      >
                        Kelola
                      </Link>

                    </div>

                  </td>

                </tr>

              ))}

              {vouchers.length === 0 && (

                <tr>

                  <td
                    colSpan={6}
                    className="p-10 text-center text-zinc-500"
                  >
                    Belum ada voucher. Buat voucher pertama kamu.
                  </td>

                </tr>

              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
}