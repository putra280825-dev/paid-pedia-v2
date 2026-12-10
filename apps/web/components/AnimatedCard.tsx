import type { ReactNode } from "react";

type AnimatedCardProps = {
  children: ReactNode;
  className?: string;
  glow?: boolean;
};

export default function AnimatedCard({
  children,
  className = "",
  glow = true,
}: AnimatedCardProps) {
  return (
    <div
      className={[
        "group relative overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/90",
        "transition-all duration-500 ease-out",
        "data-[animations=disabled]:transition-none",
        "data-[card-animation=none]:hover:translate-y-0",
        "data-[card-animation=fade]:animate-[card-fade_500ms_ease-out]",
        "data-[card-animation=scale]:hover:scale-[1.025]",
        "data-[card-animation=lift]:hover:-translate-y-2",
        "data-[card-animation=lift]:hover:border-yellow-400/40",
        "data-[card-animation=lift]:hover:shadow-[0_20px_60px_rgba(0,0,0,0.35)]",
        className,
      ].join(" ")}
    >
      {glow && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-yellow-400/5 to-transparent transition-transform duration-1000 group-hover:translate-x-full"
        />
      )}

      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}