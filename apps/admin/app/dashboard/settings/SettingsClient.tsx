"use client";

import { useState } from "react";
import { updatePaymentSettings } from "./actions/updatePaymentSettings";

type Settings = {
  qrisImage: string | null;
  danaNumber: string | null;
  danaName: string | null;
  bcaNumber: string | null;
  bcaName: string | null;
};

type Props = {
  initialSettings: Settings | null;
};

export default function SettingsClient({
  initialSettings,
}: Props) {
  const [qrisImage, setQrisImage] = useState(
    initialSettings?.qrisImage || ""
  );

  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleUpload(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    setUploading(true);
    setMessage("");

    try {
      const formData = new FormData();

      formData.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Gagal upload gambar"
        );
      }

      setQrisImage(data.url);

      setMessage(
        "QRIS berhasil diupload. Klik SIMPAN untuk menyimpan."
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat upload"
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">
          Pengaturan
        </h1>

        <p className="mt-2 text-zinc-400">
          Kelola konfigurasi pembayaran Paid Pedia.
        </p>
      </div>

      <form
        action={updatePaymentSettings}
        className="space-y-6"
      >
        {/* QRIS */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
          <h2 className="text-xl font-bold text-white">
            QRIS
          </h2>

          <p className="mt-2 text-sm text-zinc-400">
            Upload gambar QRIS langsung dari komputer.
          </p>

          <div className="mt-6">
            <label
              htmlFor="qris-upload"
              className="flex cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-zinc-700 bg-zinc-950 px-6 py-10 text-center transition hover:border-yellow-400"
            >
              <div>
                <p className="text-lg font-bold text-white">
                  {uploading
                    ? "Sedang mengupload..."
                    : "Pilih Gambar QRIS"}
                </p>

                <p className="mt-2 text-sm text-zinc-400">
                  PNG, JPG, atau WEBP
                </p>
              </div>
            </label>

            <input
              id="qris-upload"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleUpload}
              className="hidden"
            />
          </div>

          <input
            type="hidden"
            name="qrisImage"
            value={qrisImage}
          />

          {message && (
            <p className="mt-4 text-sm text-yellow-400">
              {message}
            </p>
          )}

          {qrisImage && (
            <div className="mt-6">
              <p className="mb-3 text-sm font-semibold text-zinc-300">
                Preview QRIS
              </p>

              <div className="rounded-2xl border border-zinc-700 bg-white p-4">
                <img
                  src={qrisImage}
                  alt="QRIS"
                  className="mx-auto max-h-96 max-w-full object-contain"
                />
              </div>
            </div>
          )}
        </div>

        {/* DANA */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
          <h2 className="text-xl font-bold text-white">
            DANA
          </h2>

          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div>
              <label className="text-sm text-zinc-300">
                Nomor DANA
              </label>

              <input
                type="text"
                name="danaNumber"
                defaultValue={
                  initialSettings?.danaNumber || ""
                }
                placeholder="081234567890"
                className="mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-yellow-400"
              />
            </div>

            <div>
              <label className="text-sm text-zinc-300">
                Nama Pemilik
              </label>

              <input
                type="text"
                name="danaName"
                defaultValue={
                  initialSettings?.danaName || ""
                }
                placeholder="PAID PEDIA"
                className="mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-yellow-400"
              />
            </div>
          </div>
        </div>

        {/* BCA */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
          <h2 className="text-xl font-bold text-white">
            Transfer BCA
          </h2>

          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div>
              <label className="text-sm text-zinc-300">
                Nomor Rekening
              </label>

              <input
                type="text"
                name="bcaNumber"
                defaultValue={
                  initialSettings?.bcaNumber || ""
                }
                placeholder="1234567890"
                className="mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-yellow-400"
              />
            </div>

            <div>
              <label className="text-sm text-zinc-300">
                Atas Nama
              </label>

              <input
                type="text"
                name="bcaName"
                defaultValue={
                  initialSettings?.bcaName || ""
                }
                placeholder="PAID PEDIA"
                className="mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-yellow-400"
              />
            </div>
          </div>
        </div>

        {/* TOMBOL SIMPAN */}
        <button
          type="submit"
          className="w-full rounded-xl bg-yellow-400 px-6 py-4 font-bold text-black transition hover:bg-yellow-300"
        >
          Simpan Pengaturan Pembayaran
        </button>
      </form>
    </div>
  );
}