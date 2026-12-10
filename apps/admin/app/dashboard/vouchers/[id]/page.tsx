import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@paidpedia/database";
import { updateVoucher } from "../actions/updateVoucher";
import { deleteVoucher } from "../actions/deleteVoucher";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default async function VoucherDetailPage({
  params,
}: Props) {
  const { id } = await params;

  const voucher = await prisma.voucher.findUnique({
    where: {
      id,
    },
  });

  if (!voucher) {
    notFound();
  }

  const expiredAtValue = voucher.expiredAt
    ? new Date(voucher.expiredAt)
        .toISOString()
        .slice(0, 16)
    : "";

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div>
          <h1 className="text-3xl font-bold text-white">
            Kelola Voucher
          </h1>

          <p className="mt-2 text-zinc-400">
            Edit pengaturan voucher {voucher.code}.
          </p>
        </div>

        <Link
          href="/dashboard/vouchers"
          className="rounded-xl border border-zinc-700 px-5 py-3 font-semibold text-zinc-300 transition hover:bg-zinc-800"
        >
          ← Kembali
        </Link>

      </div>

      {/* EDIT FORM */}
      <form
        action={updateVoucher}
        className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6"
      >

        <input
          type="hidden"
          name="id"
          value={voucher.id}
        />

        <div className="grid gap-6">

          {/* CODE */}
          <div>
            <label className="mb-2 block text-sm font-medium text-zinc-300">
              Kode Voucher
            </label>

            <input
              type="text"
              name="code"
              defaultValue={voucher.code}
              required
              className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3 uppercase text-white outline-none focus:border-yellow-400"
            />
          </div>

          {/* TYPE */}
          <div>
            <label className="mb-2 block text-sm font-medium text-zinc-300">
              Tipe Voucher
            </label>

            <select
              name="type"
              defaultValue={voucher.type}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3 text-white outline-none focus:border-yellow-400"
            >
              <option value="PERCENT">
                Persentase (%)
              </option>

              <option value="FIXED">
                Potongan Harga (Rp)
              </option>
            </select>
          </div>

          {/* VALUE */}
          <div>
            <label className="mb-2 block text-sm font-medium text-zinc-300">
              Nilai Voucher
            </label>

            <input
              type="number"
              name="value"
              defaultValue={Number(voucher.value)}
              min="1"
              step="0.01"
              required
              className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3 text-white outline-none focus:border-yellow-400"
            />
          </div>

          {/* EXPIRED */}
          <div>
            <label className="mb-2 block text-sm font-medium text-zinc-300">
              Tanggal Expired
            </label>

            <input
              type="datetime-local"
              name="expiredAt"
              defaultValue={expiredAtValue}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3 text-white outline-none focus:border-yellow-400"
            />

            <p className="mt-2 text-xs text-zinc-500">
              Kosongkan jika voucher tidak memiliki batas waktu.
            </p>
          </div>

          {/* STATUS */}
          <div className="flex items-center gap-3">

            <input
              id="isActive"
              type="checkbox"
              name="isActive"
              defaultChecked={voucher.isActive}
              className="h-5 w-5"
            />

            <label
              htmlFor="isActive"
              className="text-sm font-medium text-zinc-300"
            >
              Voucher aktif
            </label>

          </div>

        </div>

        <button
          type="submit"
          className="mt-8 w-full rounded-xl bg-yellow-400 px-6 py-4 font-bold text-black transition hover:bg-yellow-300"
        >
          Simpan Perubahan
        </button>

      </form>

      {/* DELETE */}
      <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6">

        <h2 className="text-lg font-bold text-red-400">
          Hapus Voucher
        </h2>

        <p className="mt-2 text-sm text-zinc-400">
          Voucher yang dihapus tidak dapat dikembalikan.
        </p>

        <form
          action={deleteVoucher}
          className="mt-5"
        >

          <input
            type="hidden"
            name="id"
            value={voucher.id}
          />

          <button
            type="submit"
            className="rounded-xl bg-red-600 px-5 py-3 font-bold text-white transition hover:bg-red-700"
          >
            Hapus Voucher
          </button>

        </form>

      </div>

    </div>
  );
}