"use client";

import { useState } from "react";
import { createProduct } from "../actions/createProduct";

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

export default function ProductForm({
  categories,
  productTypes,
}: ProductFormProps) {
  const [categoryId, setCategoryId] = useState("");

  const filteredProductTypes = productTypes.filter(
    (productType) =>
      productType.categoryId === categoryId &&
      productType.isActive
  );

  return (
    <form
      action={createProduct}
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
          className="w-full rounded-lg bg-zinc-800 p-3 text-white"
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
          Upload logo atau icon produk.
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
          Upload background untuk card produk.
        </p>
      </div>

      {/* FOTO GALERI (PRODUK AKUN) */}
      <div>
        <label className="mb-2 block text-sm text-zinc-400">
          Foto Galeri (khusus produk akun)
        </label>

        <input
          name="gallery"
          type="file"
          multiple
          accept="image/png,image/jpeg,image/jpg,image/webp"
          className="w-full rounded-lg bg-zinc-800 p-3 text-sm text-zinc-300"
        />

        <p className="mt-2 text-xs text-zinc-500">
          Bisa pilih banyak foto sekaligus (screenshot profil, skin, rank).
          Di toko, foto produk akun tampil besar dan bisa digeser.
          Foto pertama jadi sampul.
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
          onChange={(event) => setCategoryId(event.target.value)}
          className="w-full rounded-lg bg-zinc-800 p-3 text-white"
        >
          <option value="">Pilih kategori</option>

          {categories.map((category) => (
            <option
              key={category.id}
              value={category.id}
            >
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
          required={filteredProductTypes.length > 0}
          disabled={!categoryId || filteredProductTypes.length === 0}
          className="w-full rounded-lg bg-zinc-800 p-3 text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          <option value="">
            {!categoryId
              ? "Pilih kategori terlebih dahulu"
              : filteredProductTypes.length === 0
                ? "Belum ada jenis layanan"
                : "Pilih jenis layanan"}
          </option>

          {filteredProductTypes.map((productType) => (
            <option
              key={productType.id}
              value={productType.id}
            >
              {productType.name}
            </option>
          ))}
        </select>

        <p className="mt-2 text-xs text-zinc-500">
          Jenis layanan mengikuti kategori yang dipilih.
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
          required
          className="w-full rounded-lg bg-zinc-800 p-3 text-white"
          placeholder="Contoh: 10000"
        />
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
          className="w-full rounded-lg bg-zinc-800 p-3 text-white"
          placeholder="Contoh: 100"
        />
      </div>

      <button
        type="submit"
        className="rounded-lg bg-green-600 px-5 py-3 font-medium text-white hover:bg-green-700"
      >
        Simpan Produk
      </button>
    </form>
  );
}