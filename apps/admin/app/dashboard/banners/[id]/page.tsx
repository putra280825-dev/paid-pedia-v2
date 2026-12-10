import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@paidpedia/database";
import { updateBanner } from "../actions/updateBanner";
import { deleteBanner } from "../actions/deleteBanner";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function BannerDetailPage({ params }: Props) {
  const { id } = await params;
  const banner = await prisma.banner.findUnique({ where: { id } });
  if (!banner) notFound();
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Kelola Banner</h1>
          <p className="mt-2 text-zinc-400">Edit banner untuk website Paid Pedia.</p>
        </div>
        <Link href="/dashboard/banners" className="rounded-xl border border-zinc-700 px-5 py-3 text-zinc-300 hover:bg-zinc-800">Kembali</Link>
      </div>
      <div className="max-w-2xl rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
        <h2 className="mb-4 text-lg font-bold text-white">Gambar Saat Ini</h2>
        <img src={banner.image} alt={banner.title} className="mb-6 max-h-64 w-full rounded-xl object-contain bg-zinc-950" />
        <form action={updateBanner} encType="multipart/form-data" className="space-y-5">
          <input type="hidden" name="id" value={banner.id} />
          <div className="space-y-2">
            <label className="text-sm font-semibold text-zinc-300">Judul Banner</label>
            <input type="text" name="title" required defaultValue={banner.title} className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-zinc-300">Ganti Gambar (Opsional)</label>
            <input type="file" name="image" accept="image/jpeg,image/png,image/webp" className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-zinc-300" />
            <p className="text-xs text-zinc-500">Kosongkan jika tidak ingin mengganti gambar. Maksimal 5 MB.</p>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-zinc-300">Link Tujuan (Opsional)</label>
            <input type="text" name="link" defaultValue={banner.link ?? ""} placeholder="https://..." className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white" />
          </div>
          <button type="submit" className="rounded-xl bg-yellow-400 px-6 py-3 font-bold text-black hover:bg-yellow-300">Simpan Perubahan</button>
        </form>
      </div>
      <form action={deleteBanner} className="max-w-2xl">
        <input type="hidden" name="id" value={banner.id} />
        <button type="submit" className="rounded-xl border border-red-500/40 px-6 py-3 font-bold text-red-400 hover:bg-red-500/10">Hapus Banner</button>
      </form>
    </div>
  );
}
