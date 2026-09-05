"use client";

export default function DeleteProductButton() {
  return (
    <button
      type="submit"
      onClick={(e) => {
        if (!confirm("Yakin ingin menghapus produk ini?")) {
          e.preventDefault();
        }
      }}
      className="rounded-lg bg-red-600 px-3 py-2 text-sm text-white hover:bg-red-700"
    >
      Hapus
    </button>
  );
}