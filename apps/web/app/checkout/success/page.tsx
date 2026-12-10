import Link from "next/link";

export default function CheckoutSuccessPage() {
  return (
    <main className="min-h-screen bg-zinc-950 px-6 py-16 text-white">
      <div className="mx-auto max-w-xl rounded-3xl border border-zinc-800 bg-zinc-900 p-8 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-500/10 text-3xl">
          ✓
        </div>

        <h1 className="mt-6 text-3xl font-bold">
          Pesanan Berhasil Dibuat
        </h1>

        <p className="mt-3 text-zinc-400">
          Silakan cek pesanan kamu untuk melanjutkan pembayaran.
        </p>

        <Link
          href="/products"
          className="mt-8 inline-block rounded-xl bg-yellow-400 px-6 py-3 font-bold text-black transition hover:bg-yellow-300"
        >
          Kembali ke Produk
        </Link>
      </div>
    </main>
  );
}