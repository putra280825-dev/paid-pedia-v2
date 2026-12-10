import Link from "next/link";
import { createVoucher } from "../actions/createVoucher";

export default function CreateVoucherPage() {
  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex items-center justify-between">

        <div>
          <h1 className="text-3xl font-bold text-white">
            Tambah Voucher
          </h1>

          <p className="mt-2 text-zinc-400">
            Buat voucher promo baru untuk customer.
          </p>
        </div>

        <Link
          href="/dashboard/vouchers"
          className="rounded-xl border border-zinc-700 px-5 py-3 font-semibold text-zinc-300 transition hover:bg-zinc-800"
        >
          ← Kembali
        </Link>

      </div>

      {/* FORM */}
      <form
        action={createVoucher}
        className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6"
      >

        <div className="grid gap-6">

          {/* CODE */}
          <div>
            <label className="mb-2 block text-sm font-medium text-zinc-300">
              Kode Voucher
            </label>

            <input
              type="text"
              name="code"
              placeholder="Contoh: PROMO10"
              required
              className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3 uppercase text-white outline-none placeholder:text-zinc-500 focus:border-yellow-400"
            />

            <p className="mt-2 text-xs text-zinc-500">
              Gunakan kode unik tanpa spasi.
            </p>
          </div>

          {/* TYPE */}
          <div>
            <label className="mb-2 block text-sm font-medium text-zinc-300">
              Tipe Voucher
            </label>

            <select
              name="type"
              defaultValue="PERCENT"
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
              min="1"
              step="0.01"
              placeholder="Contoh: 10"
              required
              className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3 text-white outline-none placeholder:text-zinc-500 focus:border-yellow-400"
            />

            <p className="mt-2 text-xs text-zinc-500">
              Jika tipe persen, masukkan contoh: 10 untuk diskon 10%.
            </p>
          </div>

          {/* EXPIRED */}
          <div>
            <label className="mb-2 block text-sm font-medium text-zinc-300">
              Tanggal Expired
            </label>

            <input
              type="datetime-local"
              name="expiredAt"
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
              defaultChecked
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

        {/* BUTTON */}
        <div className="mt-8 flex gap-3">

          <button
            type="submit"
            className="rounded-xl bg-yellow-400 px-6 py-3 font-bold text-black transition hover:bg-yellow-300"
          >
            Simpan Voucher
          </button>

          <Link
            href="/dashboard/vouchers"
            className="rounded-xl border border-zinc-700 px-6 py-3 font-semibold text-zinc-300 transition hover:bg-zinc-800"
          >
            Batal
          </Link>

        </div>

      </form>

    </div>
  );
}