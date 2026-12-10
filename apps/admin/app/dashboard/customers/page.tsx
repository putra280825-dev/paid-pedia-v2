import Link from "next/link";
import { prisma } from "@paidpedia/database";

type Props = {
  searchParams: Promise<{
    search?: string;
  }>;
};

export default async function CustomersPage({
  searchParams,
}: Props) {
  const { search = "" } = await searchParams;

  const customers = await prisma.user.findMany({
    where: {
      role: {
        name: "CUSTOMER",
      },

      ...(search
        ? {
            OR: [
              {
                name: {
                  contains: search,
                  mode: "insensitive",
                },
              },
              {
                email: {
                  contains: search,
                  mode: "insensitive",
                },
              },
            ],
          }
        : {}),
    },

    include: {
      orders: {
        include: {
          payment: true,
        },
      },
    },

    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">
          Customer
        </h1>

        <p className="mt-2 text-zinc-400">
          Kelola dan lihat data customer Paid Pedia.
        </p>
      </div>

      {/* SEARCH */}
      <form
        method="GET"
        className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5"
      >
        <div className="flex flex-col gap-3 md:flex-row">
          <input
            type="text"
            name="search"
            defaultValue={search}
            placeholder="Cari nama atau email customer..."
            className="flex-1 rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3 text-white outline-none placeholder:text-zinc-500 focus:border-yellow-400"
          />

          <button
            type="submit"
            className="rounded-xl bg-yellow-400 px-6 py-3 font-bold text-black hover:bg-yellow-300"
          >
            Cari
          </button>
        </div>
      </form>

      {/* TOTAL */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
        <p className="text-sm text-zinc-400">
          Total Customer
        </p>

        <p className="mt-2 text-3xl font-bold text-white">
          {customers.length}
        </p>
      </div>

      {/* TABLE */}
      <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">
        <div className="overflow-x-auto">
          <table className="w-full text-white">
            <thead className="bg-zinc-800">
              <tr>
                <th className="p-4 text-left">
                  Customer
                </th>

                <th className="p-4 text-left">
                  Email
                </th>

                <th className="p-4 text-center">
                  Total Order
                </th>

                <th className="p-4 text-left">
                  Total Belanja
                </th>

                <th className="p-4 text-left">
                  Bergabung
                </th>

                <th className="p-4 text-center">
                  Aksi
                </th>
              </tr>
            </thead>

            <tbody>
              {customers.map((customer) => {
                const totalOrders =
                  customer.orders.length;

                const totalBelanja =
                  customer.orders
                    .filter(
                      (order) =>
                        order.payment?.status === "PAID"
                    )
                    .reduce(
                      (total, order) =>
                        total + Number(order.total),
                      0
                    );

                return (
                  <tr
                    key={customer.id}
                    className="border-t border-zinc-800 hover:bg-zinc-800/50"
                  >
                    <td className="p-4 font-semibold">
                      {customer.name}
                    </td>

                    <td className="p-4 text-zinc-400">
                      {customer.email}
                    </td>

                    <td className="p-4 text-center">
                      <span className="rounded-lg bg-blue-500/10 px-3 py-1 text-sm font-semibold text-blue-400">
                        {totalOrders} Order
                      </span>
                    </td>

                    <td className="p-4 font-semibold text-green-400">
                      Rp{" "}
                      {totalBelanja.toLocaleString(
                        "id-ID"
                      )}
                    </td>

                    <td className="p-4 text-sm text-zinc-400">
                      {new Date(
                        customer.createdAt
                      ).toLocaleDateString("id-ID")}
                    </td>

                    <td className="p-4">
                      <div className="flex justify-center">
                        <Link
                          href={`/dashboard/customers/${customer.id}`}
                          className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-blue-500"
                        >
                          Detail
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {customers.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="p-10 text-center text-zinc-500"
                  >
                    Customer tidak ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}