"use client";

import { useEffect, useState } from "react";

type Settings = {
  siteName: string;
  qrisImage: string;
  danaNumber: string;
  danaName: string;
  bcaNumber: string;
  bcaName: string;
  animationsEnabled: boolean;
  backgroundAnimation: string;
  cardAnimation: string;
  buttonAnimation: string;
  adminWhatsApp: string;
  slogan: string;
  tickerText: string;
  tickerEnabled: boolean;
  bottomNavEnabled: boolean;
};

const defaultSettings: Settings = {
  siteName: "PAID PEDIA",
  qrisImage: "",
  danaNumber: "",
  danaName: "",
  bcaNumber: "",
  bcaName: "",
  animationsEnabled: true,
  backgroundAnimation: "ambient",
  cardAnimation: "lift",
  buttonAnimation: "shimmer",
  adminWhatsApp: "",
  slogan: "",
  tickerText: "",
  tickerEnabled: true,
  bottomNavEnabled: true,
};

export default function SettingsPage() {
  const [settings, setSettings] =
    useState<Settings>(defaultSettings);

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadSettings() {
      try {
        const response = await fetch("/api/settings", {
          cache: "no-store",
        });

        if (!response.ok) {
          return;
        }

        const data = await response.json();

        if (data.settings) {
          setSettings({
            siteName:
              data.settings.siteName ||
              defaultSettings.siteName,

            qrisImage:
              data.settings.qrisImage || "",

            danaNumber:
              data.settings.danaNumber || "",

            danaName:
              data.settings.danaName || "",

            bcaNumber:
              data.settings.bcaNumber || "",

            bcaName:
              data.settings.bcaName || "",

            animationsEnabled:
              data.settings.animationsEnabled ??
              true,

            backgroundAnimation:
              data.settings.backgroundAnimation ||
              "ambient",

            cardAnimation:
              data.settings.cardAnimation ||
              "lift",

            buttonAnimation:
              data.settings.buttonAnimation ||
              "shimmer",
              adminWhatsApp:
                data.settings.adminWhatsApp || "",

            slogan:
              data.settings.slogan || "",

            tickerText:
              data.settings.tickerText || "",

            tickerEnabled:
              data.settings.tickerEnabled ??
              true,

            bottomNavEnabled:
              data.settings.bottomNavEnabled ??
              true,
          });
        }
      } catch (error) {
        console.error(error);
      }
    }

    loadSettings();
  }, []);

  function updateSetting<K extends keyof Settings>(
    key: K,
    value: Settings[K]
  ) {
    setSettings((current) => ({
      ...current,
      [key]: value,
    }));
  }

  async function handleUpload(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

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

      updateSetting("qrisImage", data.url);

      setMessage(
        "✅ QRIS berhasil diupload. Jangan lupa simpan."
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

  async function handleSave() {
    setSaving(true);
    setMessage("");

    try {
      const response = await fetch("/api/settings", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify(settings),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Gagal menyimpan pengaturan"
        );
      }

      setMessage(
        "✅ Semua pengaturan berhasil disimpan."
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? `❌ ${error.message}`
          : "❌ Terjadi kesalahan"
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8 pb-10">
      {/* HEADER */}
      <div>
        <h1 className="text-3xl font-black text-white">
          Pengaturan Website
        </h1>

        <p className="mt-2 text-zinc-400">
          Kelola nama website, pembayaran, dan tampilan animasi
          customer website.
        </p>
      </div>

      {/* MESSAGE */}
      {message && (
        <div className="rounded-xl border border-yellow-400/20 bg-yellow-400/5 px-5 py-4 text-sm text-yellow-400">
          {message}
        </div>
      )}

      {/* GENERAL */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
        <div>
          <h2 className="text-xl font-black text-white">
            General
          </h2>

          <p className="mt-1 text-sm text-zinc-500">
            Pengaturan dasar website customer.
          </p>
        </div>

        <div className="mt-6">
          <label
            htmlFor="siteName"
            className="mb-2 block text-sm font-semibold text-zinc-300"
          >
            Nama Website
          </label>

          <input
            id="siteName"
            type="text"
            value={settings.siteName}
            onChange={(event) =>
              updateSetting(
                "siteName",
                event.target.value
              )
            }
            placeholder="PAID PEDIA"
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none transition focus:border-yellow-400"
          />

          <p className="mt-2 text-xs text-zinc-500">
            Nama ini akan digunakan di navbar dan halaman customer.
          </p>
        </div>

        <div className="mt-6">
          <label htmlFor="slogan" className="mb-2 block text-sm font-semibold text-zinc-300">Slogan Beranda</label>
          <input id="slogan" type="text" value={settings.slogan} onChange={(event) => updateSetting("slogan", event.target.value)} placeholder="PAID PEDIA SELALU ON POINT" className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none transition focus:border-yellow-400" />
          <p className="mt-2 text-xs text-zinc-500">Tampil besar di atas banner beranda. Kosongkan untuk menyembunyikan.</p>
        </div>

        <div className="mt-6">
          <label htmlFor="tickerText" className="mb-2 block text-sm font-semibold text-zinc-300">Teks Ticker Pengumuman</label>
          <input id="tickerText" type="text" value={settings.tickerText} onChange={(event) => updateSetting("tickerText", event.target.value)} placeholder="Promo joki turun harga! Cek kategori Joki Mobile Legends" className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none transition focus:border-yellow-400" />
          <p className="mt-2 text-xs text-zinc-500">Teks berjalan di bawah banner. Kosongkan untuk menyembunyikan.</p>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <button type="button" onClick={() => updateSetting("tickerEnabled", !settings.tickerEnabled)} className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-left">
            <p className="font-bold text-white">Ticker Pengumuman: {settings.tickerEnabled ? "Nyala" : "Mati"}</p>
            <p className="mt-1 text-sm text-zinc-500">Klik untuk {settings.tickerEnabled ? "mematikan" : "menyalakan"} teks berjalan.</p>
          </button>
          <button type="button" onClick={() => updateSetting("bottomNavEnabled", !settings.bottomNavEnabled)} className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-left">
            <p className="font-bold text-white">Bottom Nav Mobile: {settings.bottomNavEnabled ? "Nyala" : "Mati"}</p>
            <p className="mt-1 text-sm text-zinc-500">Menu bawah layar HP (Beranda, Top Up, Joki, Akun, Pesanan).</p>
          </button>
        </div>
      </section>

      {/* APPEARANCE */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
        <div>
          <h2 className="text-xl font-black text-white">
            Appearance & Animation
          </h2>

          <p className="mt-1 text-sm text-zinc-500">
            Atur tampilan dan animasi website customer tanpa
            mengubah kode lagi.
          </p>
        </div>

        {/* MASTER TOGGLE */}
        <div className="mt-6 flex items-center justify-between gap-5 rounded-xl border border-zinc-800 bg-zinc-950 p-5">
          <div>
            <p className="font-bold text-white">
              Aktifkan Animasi
            </p>

            <p className="mt-1 text-sm text-zinc-500">
              Mengaktifkan atau mematikan seluruh animasi website.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              updateSetting(
                "animationsEnabled",
                !settings.animationsEnabled
              )
            }
            className={`relative h-7 w-14 rounded-full transition ${
              settings.animationsEnabled
                ? "bg-yellow-400"
                : "bg-zinc-700"
            }`}
            aria-label="Toggle animasi"
          >
            <span
              className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${
                settings.animationsEnabled
                  ? "left-8"
                  : "left-1"
              }`}
            />
          </button>
        </div>

        {/* BACKGROUND */}
        <div className="mt-6">
          <label className="mb-3 block text-sm font-semibold text-zinc-300">
            Background Animation
          </label>

          <div className="grid gap-3 md:grid-cols-3">
            {[
              {
                value: "ambient",
                title: "Ambient",
                description:
                  "Glow lembut bergerak di background.",
              },
              {
                value: "meteor",
                title: "Meteor",
                description:
                  "Bintang jatuh melintas berkala di background.",
              },
              {
                value: "grid",
                title: "Gaming Grid",
                description:
                  "Grid gaming bergerak perlahan.",
              },
              {
                value: "particles",
                title: "Particles",
                description:
                  "Titik cahaya bergerak di background.",
              },
            ].map((option) => {
              const active =
                settings.backgroundAnimation ===
                option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() =>
                    updateSetting(
                      "backgroundAnimation",
                      option.value
                    )
                  }
                  className={`rounded-xl border p-5 text-left transition-all ${
                    active
                      ? "border-yellow-400 bg-yellow-400/5"
                      : "border-zinc-800 bg-zinc-950 hover:border-zinc-700"
                  }`}
                >
                  <p
                    className={`font-bold ${
                      active
                        ? "text-yellow-400"
                        : "text-white"
                    }`}
                  >
                    {option.title}
                  </p>

                  <p className="mt-2 text-xs leading-5 text-zinc-500">
                    {option.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* CARD */}
        <div className="mt-6">
          <label className="mb-3 block text-sm font-semibold text-zinc-300">
            Card Animation
          </label>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                value: "none",
                title: "None",
              },
              {
                value: "fade",
                title: "Fade",
              },
              {
                value: "scale",
                title: "Scale",
              },
              {
                value: "lift",
                title: "Lift + Glow",
              },
            ].map((option) => {
              const active =
                settings.cardAnimation === option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() =>
                    updateSetting(
                      "cardAnimation",
                      option.value
                    )
                  }
                  className={`rounded-xl border px-4 py-4 text-sm font-bold transition ${
                    active
                      ? "border-yellow-400 bg-yellow-400/5 text-yellow-400"
                      : "border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700"
                  }`}
                >
                  {option.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* BUTTON */}
        <div className="mt-6">
          <label className="mb-3 block text-sm font-semibold text-zinc-300">
            Button Animation
          </label>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                value: "none",
                title: "None",
              },
              {
                value: "glow",
                title: "Glow",
              },
              {
                value: "shimmer",
                title: "Shimmer",
              },
              {
                value: "pulse",
                title: "Pulse",
              },
            ].map((option) => {
              const active =
                settings.buttonAnimation ===
                option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() =>
                    updateSetting(
                      "buttonAnimation",
                      option.value
                    )
                  }
                  className={`rounded-xl border px-4 py-4 text-sm font-bold transition ${
                    active
                      ? "border-yellow-400 bg-yellow-400/5 text-yellow-400"
                      : "border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700"
                  }`}
                >
                  {option.title}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* QRIS */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
        <div>
          <h2 className="text-xl font-black text-white">
            QRIS
          </h2>

          <p className="mt-1 text-sm text-zinc-500">
            Upload gambar QRIS langsung dari komputer.
          </p>
        </div>

        <label
          htmlFor="qris-upload"
          className="mt-6 flex cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-zinc-700 bg-zinc-950 px-6 py-10 text-center transition hover:border-yellow-400"
        >
          <div>
            <p className="text-lg font-bold text-white">
              {uploading
                ? "Sedang mengupload..."
                : "📁 Pilih Gambar QRIS"}
            </p>

            <p className="mt-2 text-sm text-zinc-500">
              PNG, JPG, JPEG, atau WEBP
            </p>
          </div>
        </label>

        <input
          id="qris-upload"
          type="file"
          accept="image/*"
          onChange={handleUpload}
          className="hidden"
        />

        {settings.qrisImage && (
          <div className="mt-6">
            <p className="mb-3 text-sm font-semibold text-zinc-300">
              Preview QRIS
            </p>

            <div className="rounded-2xl border border-zinc-700 bg-white p-4">
              <img
                src={settings.qrisImage}
                alt="QRIS"
                className="mx-auto max-h-96 max-w-full object-contain"
              />
            </div>
          </div>
        )}
      </section>

      {/* DANA */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
        <h2 className="text-xl font-black text-white">
          DANA
        </h2>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <div>
            <label className="text-sm text-zinc-300">
              Nomor DANA
            </label>

            <input
              type="text"
              value={settings.danaNumber}
              onChange={(event) =>
                updateSetting(
                  "danaNumber",
                  event.target.value
                )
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
              value={settings.danaName}
              onChange={(event) =>
                updateSetting(
                  "danaName",
                  event.target.value
                )
              }
              placeholder="Nama pemilik"
              className="mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-yellow-400"
            />
          </div>
        </div>
      </section>

      {/* BCA */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
        <h2 className="text-xl font-black text-white">
          BCA
        </h2>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <div>
            <label className="text-sm text-zinc-300">
              Nomor Rekening
            </label>

            <input
              type="text"
              value={settings.bcaNumber}
              onChange={(event) =>
                updateSetting(
                  "bcaNumber",
                  event.target.value
                )
              }
              placeholder="1234567890"
              className="mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-yellow-400"
            />
          </div>

          <div>
            <label className="text-sm text-zinc-300">
              Nama Pemilik
            </label>

            <input
              type="text"
              value={settings.bcaName}
              onChange={(event) =>
                updateSetting(
                  "bcaName",
                  event.target.value
                )
              }
              placeholder="Nama pemilik"
              className="mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-yellow-400"
            />
          </div>
        </div>
      </section>

      {/* WHATSAPP ADMIN */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
        <h2 className="text-xl font-black text-white">
          WhatsApp Admin
        </h2>

        <p className="mt-2 text-sm text-zinc-500">
          Nomor ini dipakai tombol "Hubungi Admin" yang muncul di halaman pesanan Joki dan Akun yang sudah lunas, agar pembeli bisa melanjutkan proses pengerjaan dengan admin.
        </p>

        <div className="mt-5">
          <label className="text-sm text-zinc-300">
            Nomor WhatsApp Admin
          </label>

          <input
            type="text"
            value={settings.adminWhatsApp}
            onChange={(event) =>
              updateSetting(
                "adminWhatsApp",
                event.target.value
              )
            }
            placeholder="6281234567890"
            className="mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-yellow-400"
          />

          <p className="mt-2 text-sm text-zinc-500">
            Gunakan format kode negara tanpa tanda + atau angka 0 di depan, contoh: 6281389976472. Kosongkan bila tombol tidak ingin ditampilkan.
          </p>
        </div>
      </section>

      {/* SAVE */}
      <div className="sticky bottom-5 z-40">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="group relative w-full overflow-hidden rounded-xl bg-yellow-400 px-6 py-4 font-black text-black shadow-2xl transition-all duration-300 hover:-translate-y-0.5 hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span className="relative z-10">
            {saving
              ? "Menyimpan..."
              : "Simpan Semua Pengaturan"}
          </span>

          {!saving && (
            <span
              aria-hidden="true"
              className="absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/40 blur-md transition-transform duration-700 group-hover:translate-x-[500%]"
            />
          )}
        </button>
      </div>
    </div>
  );
}