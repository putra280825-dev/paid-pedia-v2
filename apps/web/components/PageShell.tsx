import type { ReactNode } from "react";
import { prisma } from "@paidpedia/database";
import AnimatedBackground from "./AnimatedBackground";

type PageShellProps = {
  children: ReactNode;
  className?: string;
};

export default async function PageShell({
  children,
  className = "",
}: PageShellProps) {
  const settings = await prisma.paymentSetting.findFirst({
    select: {
      animationsEnabled: true,
      backgroundAnimation: true,
      cardAnimation: true,
      buttonAnimation: true,
    },
  });

  const animationsEnabled =
    settings?.animationsEnabled ?? true;

  const background =
    settings?.backgroundAnimation || "ambient";

  const cardAnimation =
    settings?.cardAnimation || "lift";

  const buttonAnimation =
    settings?.buttonAnimation || "shimmer";

  return (
    <div
      data-animations={
        animationsEnabled ? "enabled" : "disabled"
      }
      data-card-animation={cardAnimation}
      data-button-animation={buttonAnimation}
      className={`relative isolate min-h-screen overflow-x-hidden bg-zinc-950 ${className}`}
    >
      {animationsEnabled && (
        <AnimatedBackground
          variant={
            background === "grid" ||
            background === "particles" ||
            background === "meteor"
              ? background
              : "ambient"
          }
        />
      )}

      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}