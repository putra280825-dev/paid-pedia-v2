import Link from "next/link";

type AnimatedButtonProps = {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "secondary";
  className?: string;
};

export default function AnimatedButton({
  href,
  children,
  variant = "primary",
  className = "",
}: AnimatedButtonProps) {
  const base =
    "group relative inline-flex items-center justify-center overflow-hidden rounded-xl px-6 py-3 font-bold transition-all duration-300 data-[animations=disabled]:transition-none";

  const primary =
    "bg-yellow-400 text-black hover:bg-yellow-300";

  const secondary =
    "border border-zinc-700 bg-zinc-900 text-white hover:border-zinc-500 hover:bg-zinc-800";

  return (
    <Link
      href={href}
      className={[
        base,
        variant === "primary" ? primary : secondary,
        "data-[button-animation=none]:hover:translate-y-0",
        "data-[button-animation=glow]:hover:-translate-y-0.5 data-[button-animation=glow]:hover:shadow-[0_10px_35px_rgba(250,204,21,0.25)]",
        "data-[button-animation=pulse]:animate-[button-pulse_2s_ease-in-out_infinite]",
        className,
      ].join(" ")}
    >
      <span className="relative z-10">
        {children}
      </span>

      {variant === "primary" && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/30 blur-md transition-transform duration-700 group-hover:translate-x-[500%]"
        />
      )}
    </Link>
  );
}