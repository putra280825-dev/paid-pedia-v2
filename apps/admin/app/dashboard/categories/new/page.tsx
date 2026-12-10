import { createCategory } from "../actions/createCategory";

export default function NewCategoryPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">
        Tambah Kategori
      </h1>

      <form
        action={createCategory}
        className="space-y-5 rounded-2xl border border-zinc-800 bg-zinc-900 p-6"
      >
        <div>
          <label className="mb-2 block text-sm text-zinc-400">
            Nama Kategori
          </label>

          <input
            name="name"
            required
            className="w-full rounded-lg bg-zinc-800 p-3 text-white outline-none"
            placeholder="Contoh: Mobile Legends"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm text-zinc-400">
            Mode Form Pemesanan
          </label>

          <select
            name="orderFormType"
            defaultValue="GENERAL"
            className="w-full rounded-lg bg-zinc-800 p-3 text-white outline-none"
          >
            <option value="GENERAL">
              Umum (form standar)
            </option>
            <option value="TOPUP">
              Top Up (User ID + Server ID)
            </option>
            <option value="JOKI">
              Joki (data login akun)
            </option>
            <option value="ACCOUNT">Jual Akun</option>
            <option value="SOSMED">
              Sosmed (username / link target)
            </option>
          </select>

          <p className="mt-2 text-xs text-zinc-500">
            Menentukan kolom tambahan yang wajib diisi
            pembeli saat memesan produk di kategori ini.
          </p>
        </div>

        <div>
          <label className="mb-2 block text-sm text-zinc-400">
            Logo / Icon Game
          </label>

          <input
            type="file"
            name="icon"
            accept="image/png,image/jpeg,image/webp"
            className="block w-full rounded-lg bg-zinc-800 p-3 text-sm text-zinc-300"
          />

          <p className="mt-2 text-xs text-zinc-500">
            PNG, JPG, JPEG, WEBP — maksimal 10MB.
          </p>
        </div>

        <div>
          <label className="mb-2 block text-sm text-zinc-400">
            Background Game
          </label>

          <input
            type="file"
            name="backgroundImage"
            accept="image/png,image/jpeg,image/webp"
            className="block w-full rounded-lg bg-zinc-800 p-3 text-sm text-zinc-300"
          />

          <p className="mt-2 text-xs text-zinc-500">
          </p>
        </div>

        <button
          type="submit"
          className="rounded-lg bg-green-600 px-5 py-3 text-white hover:bg-green-700"
        >
          Simpan Kategori
        </button>
      </form>
    </div>
  );
}
