type BrandNameProps = {
  name?: string | null;
};

export default function BrandName({ name }: BrandNameProps) {
  const displayName = name?.trim() || "PAID PEDIA";

  return (
    <span className="relative inline-block overflow-hidden font-black tracking-tight">
      <span className="relative z-10 bg-gradient-to-r from-white via-zinc-300 to-white bg-clip-text text-transparent">
        {displayName}
      </span>

      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 -translate-x-full bg-gradient-to-r from-transparent via-white/90 to-transparent bg-clip-text text-transparent animate-[brand-shimmer_2.2s_linear_infinite]"
      >
        {displayName}
      </span>
    </span>
  );
}