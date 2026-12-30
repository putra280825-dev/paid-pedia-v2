"use client";

export default function PromoTicker({ text }: { text: string }) {
  const items = text.split("|").map((t) => t.trim()).filter(Boolean);
  if (items.length === 0) return null;
  const row = [...items, ...items, ...items, ...items];
  return (
    <div className="overflow-hidden border-y border-yellow-300/20 bg-black/40 py-2" aria-label="Pengumuman">
      <div className="promo-ticker flex w-max items-center gap-8 whitespace-nowrap px-4">
        {row.map((item, i) => (
          <span key={i} className="flex items-center gap-8 text-xs font-extrabold uppercase tracking-wide text-yellow-200 sm:text-sm">
            {item}
            <span aria-hidden="true" className="text-yellow-300">✦</span>
          </span>
        ))}
      </div>
      <style jsx>{`
        .promo-ticker { animation: promo-ticker-move 28s linear infinite; }
        @keyframes promo-ticker-move { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        @media (prefers-reduced-motion: reduce) { .promo-ticker { animation: none; } }
      `}</style>
    </div>
  );
}
