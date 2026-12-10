"use client";

import { useEffect, useRef, useState } from "react";

type HeroBanner = {
  id: string;
  title: string | null;
  image: string | null;
  link: string | null;
};

type HeroBannerCarouselProps = {
  siteName: string;
  banners: HeroBanner[];
};

const FALLBACK_BANNER: HeroBanner = {
  id: "paid-pedia-default-banner",
  title: null,
  image: null,
  link: "/products",
};

export default function HeroBannerCarousel({
  siteName,
  banners,
}: HeroBannerCarouselProps) {
  const slides = banners.length > 0 ? banners : [FALLBACK_BANNER];

  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  // Auto-slide: jalan terus dan mengulang dari awal setelah slide terakhir.
  useEffect(() => {
    if (slides.length < 2) return;

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % slides.length);
    }, 2000);

    return () => window.clearInterval(timer);
  }, [slides.length]);

  const activeBanner = slides[activeIndex] ?? FALLBACK_BANNER;
  const hasMultipleSlides = slides.length > 1;

  const showPrevious = () => {
    setActiveIndex((current) => (current - 1 + slides.length) % slides.length);
  };

  const showNext = () => {
    setActiveIndex((current) => (current + 1) % slides.length);
  };

  const handleTouchStart = (event: React.TouchEvent) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 40) return;
    if (delta < 0) showNext();
    else showPrevious();
  };

  return (
    <div
      className="hero-banner group relative isolate min-h-[300px] overflow-hidden rounded-2xl border border-white/10 bg-[#171719] shadow-[0_24px_80px_rgba(0,0,0,0.28)] sm:min-h-[360px] lg:min-h-[420px]"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {activeBanner.image ? (
        <img
          key={activeBanner.image}
          src={activeBanner.image}
          alt={activeBanner.title || "Banner promosi Paid Pedia"}
          className="absolute inset-0 -z-20 h-full w-full animate-[card-fade_500ms_ease-out] object-cover object-center"
        />
      ) : (
        <div className="absolute inset-0 -z-20 bg-[radial-gradient(ellipse_at_78%_34%,rgba(250,204,21,0.18),transparent_26%),radial-gradient(ellipse_at_12%_88%,rgba(161,161,170,0.12),transparent_35%),linear-gradient(115deg,#111113_0%,#272528_52%,#151517_100%)]" />
      )}

      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0b0b0c]/95 via-[#0b0b0c]/70 to-[#0b0b0c]/15" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/55 via-transparent to-black/10" />

      {/* Soft cinematic light sweep */}
      <div
        aria-hidden="true"
        className="banner-shine pointer-events-none absolute inset-y-0 left-[-55%] z-0 w-1/3 skew-x-[-22deg]"
      />

      {/* Subtle premium border glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 rounded-2xl ring-1 ring-inset ring-white/[0.08]"
      />

      {hasMultipleSlides && (
        <div className="absolute inset-x-0 bottom-0 z-10 flex justify-center p-6 sm:p-8">
          <div
            className="flex max-w-full flex-wrap items-center justify-center gap-2"
            aria-label="Navigasi banner"
          >
            {slides.map((banner, index) => (
              <button
                key={banner.id}
                type="button"
                aria-label={`Tampilkan banner ${index + 1}${banner.title ? `: ${banner.title}` : ""}`}
                aria-current={index === activeIndex ? "true" : undefined}
                onClick={() => setActiveIndex(index)}
                className={`h-2 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-200 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 ${
                  index === activeIndex
                    ? "w-8 bg-yellow-300"
                    : "w-2 bg-white/45 hover:bg-white/80"
                }`}
              />
            ))}
          </div>
        </div>
      )}

      <div className="pointer-events-none absolute bottom-5 right-5 z-10 hidden rounded-xl border border-white/10 bg-black/35 px-4 py-2 text-xs font-bold text-white/80 backdrop-blur-md sm:block">
        {siteName} <span className="px-1 text-yellow-300">/</span> GAME STORE
      </div>

      <style jsx>{`
        .banner-shine {
          background: linear-gradient(
            110deg,
            transparent 0%,
            rgba(255, 255, 255, 0.015) 25%,
            rgba(255, 255, 255, 0.09) 48%,
            rgba(250, 204, 21, 0.12) 51%,
            rgba(255, 255, 255, 0.025) 65%,
            transparent 100%
          );
          filter: blur(7px);
          animation: banner-shimmer 9s ease-in-out infinite;
        }

        @keyframes banner-shimmer {
          0% {
            left: -55%;
            opacity: 0;
          }
          12% {
            opacity: 0.8;
          }
          42% {
            opacity: 0.65;
          }
          58% {
            opacity: 0;
          }
            left: 125%;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .banner-shine {
            animation: none;
          }
        }

      `}</style>
    </div>
  );
}
