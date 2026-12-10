"use client";

import { useRef, useState } from "react";

type ProductGalleryProps = {
  images: string[];
  name: string;
  variant?: "card" | "detail";
  fill?: boolean;
};

// Galeri foto produk yang bisa digeser (swipe) + titik navigasi.
// Dipakai produk akun: kartu kategori (variant "card") dan halaman detail
// (variant "detail"). Tanpa tombol panah, sesuai pola carousel banner.
export default function ProductGallery({
  images,
  name,
  variant = "card",
  fill = false,
}: ProductGalleryProps) {
  const [index, setIndex] = useState(0);
  const touchX = useRef<number | null>(null);

  if (images.length === 0) return null;

  function go(dir: number) {
    setIndex((i) => (i + dir + images.length) % images.length);
  }

  return (
    <div
      className={
        "relative w-full overflow-hidden " + (fill ? "h-full " : "") +
        (variant === "detail"
          ? (fill ? "" : "rounded-2xl border border-white/10")
          : "")
      }
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
        touchX.current = null;
      }}
    >
      <div
        className={"flex transition-transform duration-500 ease-out" + (fill ? " h-full" : "")}
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {images.map((src, i) => (
          <img
            key={src + "-" + i}
            src={src}
            alt={name + " foto " + (i + 1)}
            className={(fill ? "h-full" : "aspect-[16/9]") + " w-full flex-none object-cover"}
            draggable={false}
          />
        ))}
      </div>

      {images.length > 1 && (
        <>
          <div className={"absolute left-1/2 flex -translate-x-1/2 gap-1.5 " + (fill ? "bottom-16" : "bottom-2.5")}>
            {images.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={"Foto " + (i + 1)}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIndex(i);
                }}
                className={
                  "h-1.5 rounded-full transition-all " +
                  (i === index ? "w-5 bg-yellow-300" : "w-1.5 bg-white/50")
                }
              />
            ))}
          </div>
          <span className="absolute right-2.5 top-2.5 rounded-md bg-black/55 px-2 py-0.5 text-[10px] font-semibold text-white">
            {index + 1}/{images.length}
          </span>
        </>
      )}
    </div>
  );
}
