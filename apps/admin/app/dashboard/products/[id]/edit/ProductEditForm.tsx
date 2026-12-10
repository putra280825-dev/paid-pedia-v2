"use client";

import { useState } from "react";
import { updateProduct } from "../../actions/updateproduct";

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

type ProductEditFormProps = {
  id: string;
  product: {
    name: string;
    thumbnail: string | null;
    backgroundImage: string | null;
    categoryId: string;
    productTypeId: string | null;
    price: number;
    stock: number;
    images?: string[];
  };
  categories: Category[];
  productTypes: ProductType[];
};

export default function ProductEditForm({
  id,
  product,
  categories,
  productTypes,
}: ProductEditFormProps) {
  const [categoryId, setCategoryId] = useState(product.categoryId);
  const [productTypeId, setProductTypeId] = useState(
    product.productTypeId ?? ""
  );

  const filteredProductTypes = productTypes.filter(
    (productType) =>
      productType.categoryId === categoryId &&
      productType.isActive
  );

  function handleCategoryChange(
    event: React.ChangeEvent<HTMLSelectElement>
  ) {
    const newCategoryId = event.target.value;

    setCategoryId(newCategoryId);

    const currentTypeBelongsToCategory = productTypes.some(
      (productType) =>
        productType.id === productTypeId &&
        productType.categoryId === newCategoryId &&
        productType.isActive
    );

    if (!currentTypeBelongsToCategory) {
      setProductTypeId("");
    }
  }

  return (
    <form
      action={updateProduct.bind(null, id)}
      className="space-y-6 rounded-2xl border border-zinc-800 bg-zinc-900 p-6"
    >
      {/* NAMA */}
      <div>
        <label className="mb-2 block text-sm text-zinc-400">
          Nama Produk
        </label>

        <input
          name="name"
          required
          defaultValue={product.name}
          className="w-full rounded-lg bg-zinc-800 p-3 text-white outline-none"
          placeholder="Contoh: Mobile Legends"
        />
      </div>

      {/* THUMBNAIL */}
      <div>
        <label className="mb-2 block text-sm text-zinc-400">
          Logo / Thumbnail Produk
        </label>

        {product.thumbnail && (
          <div className="mb-3">
            <img
              src={product.thumbnail}
              alt={product.name}
              className="h-24 w-24 rounded-xl border border-zinc-700 object-cover"
            />
          </div>
        )}

        <input
          name="thumbnail"
          type="file"
          accept="image/png,image/jpeg,image/jpg,image/webp"
          className="w-full rounded-lg bg-zinc-800 p-3 text-sm text-zinc-300"
        />

        <p className="mt-2 text-xs text-zinc-500">
          Upload gambar baru jika ingin mengganti logo produk.
          Maksimal 5MB.
        </p>
      </div>

      {/* BACKGROUND */}
      <div>
        <label className="mb-2 block text-sm text-zinc-400">
          Background Produk
        </label>

        {product.backgroundImage && (
          <div className="mb-3 overflow-hidden rounded-xl border border-zinc-700">
            <img
              src={product.backgroundImage}
              alt={`Background ${product.name}`}
              className="h-40 w-full object-cover"
            />
          </div>
        )}

        <input
          name="backgroundImage"
          type="file"
          accept="image/png,image/jpeg,image/jpg,image/webp"
          className="w-full rounded-lg bg-zinc-800 p-3 text-sm text-zinc-300"
        />

        <p className="mt-2 text-xs text-zinc-500">
          Upload gambar baru jika ingin mengganti background produk.
          Maksimal 5MB.
        </p>
      </div>

      {/* FOTO GALERI (PRODUK AKUN) */}
      <div>
        <label className="mb-2 block text-sm text-zinc-400">
          Foto Galeri (khusus produk akun)
        </label>

        {product.images && product.images.length > 0 && (
          <div className="mb-3 grid grid-cols-3 gap-3">
            {product.images.map((src) => (
              <label key={src} className="block">
                <img
                  src={src}
                  alt={product.name}
                  className="h-24 w-full rounded-xl border border-zinc-700 object-cover"
                />
                <span className="mt-1.5 flex items-center gap-1.5 text-xs text-zinc-400">
                  <input type="checkbox" name="removeGallery" value={src} />
                  Hapus foto ini
                </span>
              </label>
            ))}
          </div>
        )}

        <input
          name="gallery"
          type="file"
          multiple
          accept="image/png,image/jpeg,image/jpg,image/webp"
          className="w-full rounded-lg bg-zinc-800 p-3 text-sm text-zinc-300"
        />

        <p className="mt-2 text-xs text-zinc-500">
          Upload untuk menambah foto galeri. Centang "Hapus foto ini"
          untuk membuang foto yang sudah ada.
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
          className="w-full rounded-lg bg-zinc-800 p-3 text-white"
        >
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
          value={productTypeId}
          onChange={(event) => setProductTypeId(event.target.value)}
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
          defaultValue={product.price}
          className="w-full rounded-lg bg-zinc-800 p-3 text-white outline-none"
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
          defaultValue={product.stock}
          className="w-full rounded-lg bg-zinc-800 p-3 text-white outline-none"
        />
      </div>

      {/* BUTTON */}
      <div className="flex gap-3">
        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white transition hover:bg-blue-700"
        >
          Update Produk
        </button>
      </div>
    </form>
  );
}