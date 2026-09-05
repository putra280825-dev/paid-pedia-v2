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
            className="w-full rounded-lg bg-zinc-800 p-3 text-white"
            placeholder="Contoh: Mobile Legends"
          />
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