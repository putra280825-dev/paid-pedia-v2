"use client";

import { useState } from "react";
import { createProduct } from "../../app/dashboard/products/actions/createProduct";

type Category = {
  id: string;
  name: string;
};

type ProductType = {
  id: string;
  name: string;
  categoryId: string;
  isActive: boolean;
};

type ProductFormProps = {
  categories: Category[];
  productTypes: ProductType[];
};

const MAX_PRICE = 9_999_999_999.99;

export default function ProductForm({
  categories,
  productTypes,
}: ProductFormProps) {
  const [categoryId, setCategoryId] = useState("");
  const [productTypeId, setProductTypeId] = useState("");

  const filteredProductTypes = productTypes.filter(
    (productType) => productType.categoryId === categoryId
  );

  function handleCategoryChange(
    event: React.ChangeEvent<HTMLSelectElement>
  ) {
    const newCategoryId = event.target.value;

    setCategoryId(newCategoryId);
    setProductTypeId("");
  }

  return (
    <form
      action={createProduct}
      encType="multipart/form-data"
      className="space-y-5 rounded-2xl border border-zinc-800 bg-zinc-900 p-6"
    >
      {/* NAMA PRODUK */}
      <div>
        <label className="mb-2 block text-sm text-zinc-400">
          Nama Produk
        </label>

        <input
          name="name"
          required
          className="w-full rounded-lg bg-zinc-800 p-3 text-white outline-none"
          placeholder="Contoh: 86 Diamond"
        />
      </div>

      {/* LOGO PRODUK */}
      <div>
        <label className="mb-2 block text-sm text-zinc-400">
          Logo Produk
        </label>

        <input
          name="thumbnail"
          type="file"
          accept="image/png,image/jpeg,image/jpg,image/webp"
          className="w-full rounded-lg bg-zinc-800 p-3 text-sm text-zinc-300"
        />

        <p className="mt-2 text-xs text-zinc-500">
          PNG, JPG, JPEG, WEBP.
        </p>
      </div>

      {/* BACKGROUND PRODUK */}
      <div>
        <label className="mb-2 block text-sm text-zinc-400">
          Background Produk
        </label>

        <input
          name="backgroundImage"
          type="file"
          accept="image/png,image/jpeg,image/jpg,image/webp"
          className="w-full rounded-lg bg-zinc-800 p-3 text-sm text-zinc-300"
        />

        <p className="mt-2 text-xs text-zinc-500">
          Gunakan gambar landscape untuk hasil terbaik.
        </p>
      </div>

      {/* KATEGORI */}
      <div>
        <label className="mb-2 block text-sm text-zinc-400">
          Kategori
        </label>

        <select
          name="categoryId"
          required
          value={categoryId}
          onChange={handleCategoryChange}
          className="w-full rounded-lg bg-zinc-800 p-3 text-white outline-none"
        >
          <option value="">Pilih kategori</option>

          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      {/* JENIS LAYANAN */}
      <div>
        <label className="mb-2 block text-sm text-zinc-400">
          Jenis Layanan
        </label>

        <select
          name="productTypeId"
          value={productTypeId}
          onChange={(event) =>
            setProductTypeId(event.target.value)
          }
          disabled={!categoryId}
          className="w-full rounded-lg bg-zinc-800 p-3 text-white outline-none disabled:cursor-not-allowed disabled:opacity-50"
        >
          <option value="">
            {!categoryId
              ? "Pilih kategori terlebih dahulu"
              : filteredProductTypes.length === 0
                ? "Belum ada jenis layanan untuk kategori ini"
                : "Pilih jenis layanan"}
          </option>

          {filteredProductTypes.map((productType) => (
            <option
              key={productType.id}
              value={productType.id}
            >
              {productType.name}
              {!productType.isActive ? " (Nonaktif)" : ""}
            </option>
          ))}
        </select>

        <p className="mt-2 text-xs text-zinc-500">
          Pilih jenis layanan sesuai kategori produk.
        </p>
      </div>

      {/* HARGA */}
      <div>
        <label className="mb-2 block text-sm text-zinc-400">
          Harga
        </label>

        <input
          name="price"
          type="number"
          min="0"
          max={MAX_PRICE}
          step="0.01"
          required
          className="w-full rounded-lg bg-zinc-800 p-3 text-white outline-none"
          placeholder="Contoh: 10000"
        />

        <p className="mt-2 text-xs text-zinc-500">
          Maksimal Rp 9.999.999.999,99.
        </p>
      </div>

      {/* STOCK */}
      <div>
        <label className="mb-2 block text-sm text-zinc-400">
          Stock
        </label>

        <input
          name="stock"
          type="number"
          min="0"
          required
          className="w-full rounded-lg bg-zinc-800 p-3 text-white outline-none"
          placeholder="Contoh: 100"
        />
      </div>

      <button
        type="submit"
        className="rounded-lg bg-green-600 px-5 py-3 font-medium text-white transition hover:bg-green-700"
      >
        Simpan Produk
      </button>
    </form>
  );
}