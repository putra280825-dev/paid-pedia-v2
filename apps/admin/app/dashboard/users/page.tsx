import { prisma } from "@paidpedia/database";

export default async function UsersPage() {
  const users = await prisma.user.findMany({
    include: {
      role: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">
          User
        </h1>

        <p className="mt-2 text-zinc-400">
          Daftar pengguna Paid Pedia.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">
        <table className="w-full text-white">
          <thead className="bg-zinc-800">
            <tr>
              <th className="p-4 text-left">Nama</th>
              <th className="p-4 text-left">Email</th>
              <th className="p-4 text-left">Role</th>
              <th className="p-4 text-left">Status</th>
            </tr>
          </thead>

          <tbody>
            {users.map((user) => (
              <tr
                key={user.id}
                className="border-t border-zinc-800"
              >
                <td className="p-4">
                  {user.name}
                </td>

                <td className="p-4 text-zinc-400">
                  {user.email}
                </td>

                <td className="p-4">
                  {user.role.name}
                </td>

                <td className="p-4">
                  <span
                    className={
                      user.isActive
                        ? "text-green-400"
                        : "text-red-400"
                    }
                  >
                    {user.isActive ? "Aktif" : "Nonaktif"}
                  </span>
                </td>
              </tr>
            ))}

            {users.length === 0 && (
              <tr>
                <td
                  colSpan={4}
                  className="p-8 text-center text-zinc-500"
                >
                  Belum ada user.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}