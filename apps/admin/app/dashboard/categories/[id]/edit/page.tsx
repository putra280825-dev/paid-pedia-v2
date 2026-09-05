import { prisma } from "@paidpedia/database";
import { notFound } from "next/navigation";
import { updateCategory } from "../../actions/updateCategory";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditCategoryPage({ params }: Props) {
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
          defaultValue={category.id}
        />

        <div>
          <label className="mb-2 block text-sm text-zinc-400">
            Nama Kategori
          </label>

          <input
            name="name"
            defaultValue={category.name}
            className="w-full rounded-lg bg-zinc-800 p-3 text-white"
          />
        </div>

        <button className="rounded-lg bg-blue-600 px-5 py-3 text-white hover:bg-blue-700">
          Update
        </button>
      </form>
    </div>
  );
}