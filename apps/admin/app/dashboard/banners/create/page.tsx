import Link from "next/link";
import { createBanner } from "../actions/createBanner";

export default function CreateBannerPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Tambah Banner</h1>
      <p className="text-zinc-400">Tambahkan banner baru untuk website Paid Pedia.</p>
      <Link href="/dashboard/banners" className="text-zinc-300">Kembali</Link>
      <form action={createBanner} encType="multipart/form-data" className="max-w-2xl space-y-5 rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
      <div className="space-y-2">
        <label className="text-sm font-semibold text-zinc-300">Judul Banner</label>
        <input type="text" name="title" required placeholder="Masukkan judul banner" className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white" />
      </div>
      <div className="space-y-2">
        <label className="text-sm font-semibold text-zinc-300">Gambar Banner</label>
        <input type="file" name="image" accept="image/jpeg,image/png,image/webp" required className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-zinc-300" />
        <p className="text-xs text-zinc-500">Format JPG, PNG, WEBP. Maksimal 5 MB.</p>
      </div>
      <div className="space-y-2">
        <label className="text-sm font-semibold text-zinc-300">Link Tujuan (Opsional)</label>
        <input type="text" name="link" placeholder="https://..." className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white" />
      </div>
      <button type="submit" className="rounded-xl bg-yellow-400 px-6 py-3 font-bold text-black hover:bg-yellow-300">Simpan Banner</button>
      </form>
    </div>
  );
}
