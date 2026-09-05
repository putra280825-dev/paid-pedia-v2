import Link from "next/link";
import ProductTable from "@/components/products/ProductTable";

export default function ProductsPage() {
  return (
    <div className="space-y-6">

      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">
          Produk
        </h1>

        <Link
          href="/dashboard/products/new"
          className="rounded-lg bg-green-600 px-4 py-2 text-white hover:bg-green-700"
        >
          + Tambah Produk
        </Link>
      </div>

      <ProductTable />

    </div>
  );
}