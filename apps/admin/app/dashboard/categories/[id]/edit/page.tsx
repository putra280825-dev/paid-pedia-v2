import Image from "next/image";
import { prisma } from "@paidpedia/database";
import { notFound } from "next/navigation";
import { updateCategory } from "../../actions/updateCategory";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditCategoryPage({
  params,
}: Props) {
  const { id } = await params;

  const category = await prisma.category.findUnique({
    where: { id },
  });

  if (!category) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">
        Edit Kategori
      </h1>

      <form
        action={updateCategory}
        className="space-y-5 rounded-2xl border border-zinc-800 bg-zinc-900 p-6"
      >
        <input
          type="hidden"
          name="id"
          value={category.id}
        />

        <div>
          <label className="mb-2 block text-sm text-zinc-400">
            Nama Kategori
          </label>

          <input
            name="name"
            required
            defaultValue={category.name}
            className="w-full rounded-lg bg-zinc-800 p-3 text-white outline-none"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm text-zinc-400">
            Mode Form Pemesanan
          </label>

          <select
            name="orderFormType"
            defaultValue={category.orderFormType}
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
            Logo / Icon Saat Ini
          </label>

          {category.icon ? (
            <div className="mb-3">
              <div className="relative h-24 w-24 overflow-hidden rounded-xl border border-zinc-700">
                <Image
                  src={category.icon}
                  alt={category.name}
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              </div>
            </div>
          ) : (
            <p className="mb-3 text-sm text-zinc-500">
              Belum ada logo.
            </p>
          )}

          <input
            type="file"
            name="icon"
            accept="image/png,image/jpeg,image/webp"
            className="block w-full rounded-lg bg-zinc-800 p-3 text-sm text-zinc-300"
          />

          <p className="mt-2 text-xs text-zinc-500">
            Kosongkan jika tidak ingin mengganti logo.
          </p>
        </div>

        <div>
          <label className="mb-2 block text-sm text-zinc-400">
            Background Saat Ini
          </label>

          {category.backgroundImage ? (
            <div className="mb-3">
              <div className="relative h-40 w-full max-w-xl overflow-hidden rounded-xl border border-zinc-700">
                <Image
                  src={category.backgroundImage}
                  alt={`${category.name} background`}
                  fill
                  sizes="(max-width: 768px) 100vw, 576px"
                  className="object-cover"
                />
              </div>
            </div>
          ) : (
            <p className="mb-3 text-sm text-zinc-500">
              Belum ada background.
            </p>
          )}

          <input
            type="file"
            name="backgroundImage"
            accept="image/png,image/jpeg,image/webp"
            className="block w-full rounded-lg bg-zinc-800 p-3 text-sm text-zinc-300"
          />

          <p className="mt-2 text-xs text-zinc-500">
            Kosongkan jika tidak ingin mengganti background.
          </p>
        </div>

        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-5 py-3 text-white hover:bg-blue-700"
        >
          Update
        </button>
      </form>
    </div>
  );
}
