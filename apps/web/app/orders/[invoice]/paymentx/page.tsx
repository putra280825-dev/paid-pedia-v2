import Link from "next/link";
import { prisma } from "@paidpedia/database";
import { notFound } from "next/navigation";

type Props = {
  params: Promise<{
    invoice: string;
  }>;
};

export default async function PaymentPage({ params }: Props) {
  const { invoice } = await params;

  const order = await prisma.order.findUnique({
    where: {
      invoice,
    },

    include: {
      user: true,
      payment: true,
    },
  });

  if (!order || !order.payment) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-white">

      <nav className="border-b border-zinc-800">

        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">

          <Link href="/" className="text-xl font-bold">
            PAID <span className="text-yellow-400">PEDIA</span>
          </Link>

          <Link
            href={`/orders/${order.invoice}`}
            className="text-sm text-zinc-400 hover:text-white"
          >
            ← Kembali
          </Link>

        </div>

      </nav>

      <section className="mx-auto max-w-2xl px-6 py-12">

        <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-8">

          <div className="text-center">

            <p className="text-sm font-semibold text-yellow-400">
              PEMBAYARAN
            </p>

            <h1 className="mt-2 text-3xl font-bold">
              Selesaikan Pembayaran
            </h1>

            <p className="mt-3 text-zinc-400">
              Invoice: {order.invoice}
            </p>

          </div>

          <div className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-800/50 p-6 text-center">

            <p className="text-sm text-zinc-400">
              Total yang harus dibayar
            </p>

            <p className="mt-2 text-3xl font-bold text-green-400">
              Rp {Number(order.total).toLocaleString("id-ID")}
            </p>

          </div>

          <div className="mt-6 rounded-2xl border border-yellow-400/20 bg-yellow-400/5 p-6">

            <h2 className="font-bold text-yellow-400">
              Metode Pembayaran
            </h2>

            <p className="mt-3 text-sm leading-6 text-zinc-400">
              Sistem payment gateway akan diintegrasikan pada tahap berikutnya.
              Saat ini pesanan kamu sudah tersimpan dan menunggu pembayaran.
            </p>

          </div>

          <div className="mt-8 space-y-3">

            <div className="rounded-xl border border-zinc-800 p-4">

              <p className="text-sm text-zinc-400">
                Status Pembayaran
              </p>

              <p className="mt-1 font-bold text-yellow-400">
                {order.payment.status}
              </p>

            </div>

            <div className="rounded-xl border border-zinc-800 p-4">

              <p className="text-sm text-zinc-400">
                Customer
              </p>

              <p className="mt-1 font-semibold">
                {order.user.name}
              </p>

              <p className="text-sm text-zinc-400">
                {order.user.email}
              </p>

            </div>

          </div>

          <Link
            href={`/orders/${order.invoice}`}
            className="mt-8 block rounded-xl border border-zinc-700 px-5 py-4 text-center font-bold text-white transition hover:bg-zinc-800"
          >
            Kembali ke Detail Pesanan
          </Link>

        </div>

      </section>

    </main>
  );
}