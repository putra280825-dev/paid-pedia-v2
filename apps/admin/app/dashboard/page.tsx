import { prisma } from "@paidpedia/database";

export default async function DashboardPage() {
  const [
    users,
    categories,
    products,
    orders,
    pendingOrders,
    successOrders,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.category.count(),
    prisma.product.count(),
    prisma.order.count(),

    prisma.order.count({
      where: {
        status: "PENDING",
      },
    }),

    prisma.order.count({
      where: {
        status: "SUCCESS",
      },
    }),
  ]);

  const cards = [
    {
      title: "User",
      value: users,
    },
    {
      title: "Kategori",
      value: categories,
    },
    {
      title: "Produk",
      value: products,
    },
    {
      title: "Order",
      value: orders,
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">
          Dashboard
        </h1>

        <p className="mt-2 text-zinc-400">
          Selamat datang di Admin Panel Paid Pedia.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.title}
            className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6"
          >
            <p className="text-sm text-zinc-400">
              {card.title}
            </p>

            <h2 className="mt-3 text-4xl font-bold text-white">
              {card.value}
            </h2>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-yellow-600 bg-zinc-900 p-6">
          <p className="text-zinc-400">
            Order Pending
          </p>

          <h2 className="mt-3 text-5xl font-bold text-yellow-400">
            {pendingOrders}
          </h2>
        </div>

        <div className="rounded-2xl border border-green-600 bg-zinc-900 p-6">
          <p className="text-zinc-400">
            Order Success
          </p>

          <h2 className="mt-3 text-5xl font-bold text-green-400">
            {successOrders}
          </h2>
        </div>
      </div>
    </div>
  );
}