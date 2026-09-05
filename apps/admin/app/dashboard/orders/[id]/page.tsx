import { prisma } from "@paidpedia/database";
import { notFound } from "next/navigation";
import { updateOrderStatus } from "../actions/updateOrderStatus";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default async function OrderDetailPage({ params }: Props) {
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: {
      id,
    },
    include: {
      user: true,
      items: {
        include: {
          product: true,
        },
      },
      payment: true,
    },
  });

  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-6">

      <h1 className="text-3xl font-bold text-white">
        Detail Order
      </h1>

      <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 space-y-4">

        <div>
          <p className="text-zinc-400">Invoice</p>
          <p className="text-white font-semibold">{order.invoice}</p>
        </div>

        <div>
          <p className="text-zinc-400">Customer</p>
          <p className="text-white">{order.user.name}</p>
        </div>

        <div>
          <p className="text-zinc-400">Total</p>
          <p className="text-green-400 font-semibold">
            Rp {Number(order.total).toLocaleString("id-ID")}
          </p>
        </div>

        <form
          action={updateOrderStatus}
          className="space-y-3"
        >
          <input
            type="hidden"
            name="id"
            value={order.id}
          />

          <div>
            <label className="mb-2 block text-sm text-zinc-400">
              Status Order
            </label>

            <select
              name="status"
              defaultValue={order.status}
              className="w-full rounded-lg bg-zinc-800 p-3 text-white"
            >
              <option value="PENDING">PENDING</option>
              <option value="PAID">PAID</option>
              <option value="PROCESS">PROCESS</option>
              <option value="SUCCESS">SUCCESS</option>
              <option value="FAILED">FAILED</option>
              <option value="CANCELED">CANCELED</option>
            </select>
          </div>

          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-5 py-3 text-white hover:bg-blue-700"
          >
            Update Status
          </button>
        </form>

      </div>

      <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">

        <table className="w-full text-white">

          <thead className="bg-zinc-800">

            <tr>
              <th className="p-4 text-left">Produk</th>
              <th className="p-4 text-left">Qty</th>
              <th className="p-4 text-left">Harga</th>
            </tr>

          </thead>

          <tbody>

            {order.items.map((item) => (

              <tr
                key={item.id}
                className="border-t border-zinc-800"
              >

                <td className="p-4">
                  {item.product.name}
                </td>

                <td className="p-4">
                  {item.qty}
                </td>

                <td className="p-4 text-green-400">
                  Rp {Number(item.price).toLocaleString("id-ID")}
                </td>

              </tr>

            ))}

            {order.items.length === 0 && (
              <tr>
                <td
                  colSpan={3}
                  className="p-6 text-center text-zinc-500"
                >
                  Belum ada item.
                </td>
              </tr>
            )}

          </tbody>

        </table>

      </div>

    </div>
  );
}