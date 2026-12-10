import Link from "next/link";
import { prisma } from "@paidpedia/database";

export default async function BannersPage() {
  const banners = await prisma.banner.findMany({
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div>
          <h1 className="text-3xl font-bold text-white">
            Banner
          </h1>

          <p className="mt-2 text-zinc-400">
            Kelola banner yang tampil di website Paid Pedia.
          </p>
        </div>

        <Link
          href="/dashboard/banners/create"
          className="rounded-xl bg-yellow-400 px-5 py-3 font-bold text-black transition hover:bg-yellow-300"
        >
          + Tambah Banner
        </Link>

      </div>

      {/* TOTAL */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">

        <p className="text-sm text-zinc-400">
          Total Banner
        </p>

        <h2 className="mt-2 text-3xl font-bold text-yellow-400">
          {banners.length}
        </h2>

      </div>

      {/* LIST */}
      <div className="grid gap-5 lg:grid-cols-2">

        {banners.map((banner) => (

          <div
            key={banner.id}
            className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900"
          >

            {/* IMAGE */}
            <div className="aspect-[16/7] w-full bg-zinc-800">

              <img
                src={banner.image}
                alt={banner.title}
                className="h-full w-full object-cover"
              />

            </div>

            {/* CONTENT */}
            <div className="p-5">

              <h2 className="text-xl font-bold text-white">
                {banner.title}
              </h2>

              <p className="mt-2 truncate text-sm text-zinc-400">
                {banner.link || "Tidak ada link"}
              </p>

              <div className="mt-5">

                <Link
                  href={`/dashboard/banners/${banner.id}`}
                  className="inline-flex rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
                >
                  Kelola Banner
                </Link>

              </div>

            </div>

          </div>

        ))}

      </div>

      {/* EMPTY */}
      {banners.length === 0 && (

        <div className="rounded-2xl border border-dashed border-zinc-700 bg-zinc-900 p-12 text-center">

          <h2 className="text-xl font-bold text-white">
            Belum ada banner
          </h2>

          <p className="mt-2 text-zinc-500">
            Tambahkan banner pertama untuk website Paid Pedia.
          </p>

          <Link
            href="/dashboard/banners/create"
            className="mt-6 inline-flex rounded-xl bg-yellow-400 px-5 py-3 font-bold text-black transition hover:bg-yellow-300"
          >
            + Tambah Banner
          </Link>

        </div>

      )}

    </div>
  );
}