import type { Metadata } from "next";
import { cache } from "react";
import { Geist } from "next/font/google";
import { prisma } from "@paidpedia/database";
import BottomNav from "@/components/BottomNav";
import "./globals.css";
import "./animation-controls.css";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

const DEFAULT_SITE_NAME = "PAID PEDIA";

type AnimationKind = "background" | "card" | "button";

function normalizeAnimationMode(
  rawValue: string | null | undefined,
  kind: AnimationKind,
): string {
  const value = (rawValue ?? "").trim().toLowerCase();
  if (!value) return kind === "background" ? "ambient" : "default";

  const compact = value.replace(/[\s_]+/g, "-");
  if (
    ["none", "off", "disabled", "false", "0", "mati", "nonaktif", "tanpa-animasi"].some(
      (token) => compact === token || compact.includes(`${token}-`),
    )
  ) {
    return "none";
  }

  if (kind === "background") {
    if (compact.includes("meteor")) return "meteor";
    if (compact.includes("grid")) return "grid";
    if (compact.includes("particle")) return "particles";
    if (
      compact.includes("ambient") ||
      compact.includes("orb") ||
      compact.includes("float")
    ) {
      return "ambient";
    }
    if (compact.includes("subtle") || compact.includes("soft")) return "subtle";
  }

  if (kind === "card") {
    if (compact.includes("subtle") || compact.includes("minimal")) return "subtle";
    if (compact.includes("fade")) return "fade";
  }

  if (kind === "button") {
    if (compact.includes("pulse") || compact.includes("glow") || compact.includes("neon")) {
      return "pulse";
    }
    if (compact.includes("subtle") || compact.includes("minimal")) return "subtle";
    if (compact.includes("shimmer") || compact.includes("shine")) return "shimmer";
  }

  return "default";
}

/* Cached within a request so metadata and the root layout share one settings read. */
const getAppearanceSettings = cache(async () => {
  try {
    const settings = await prisma.paymentSetting.findFirst({
      select: {
        siteName: true,
        animationsEnabled: true,
        backgroundAnimation: true,
        cardAnimation: true,
        buttonAnimation: true,
        bottomNavEnabled: true,
      },
    });

    return {
      siteName: settings?.siteName?.trim() || DEFAULT_SITE_NAME,
      enabled: settings?.animationsEnabled ?? true,
      background: normalizeAnimationMode(settings?.backgroundAnimation, "background"),
      card: normalizeAnimationMode(settings?.cardAnimation, "card"),
      button: normalizeAnimationMode(settings?.buttonAnimation, "button"),
      bottomNav: settings?.bottomNavEnabled ?? true,
    };
  } catch (error) {
    console.error("[RootLayout] Failed to read appearance settings:", error);
    return {
      siteName: DEFAULT_SITE_NAME,
      enabled: true,
      background: "ambient",
      card: "default",
      button: "default",
      bottomNav: true,
    };
  }
});

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { siteName } = await getAppearanceSettings();
  const description = `Top up game dan layanan digital di ${siteName}. Cepat, aman, dan praktis.`;

  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
    title: {
      default: siteName,
      template: `%s | ${siteName}`,
    },
    description,
    applicationName: siteName,
    openGraph: {
      type: "website",
      locale: "id_ID",
      siteName,
      title: siteName,
      description,
    },
    twitter: {
      card: "summary",
      title: siteName,
      description,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const appearance = await getAppearanceSettings();

  return (
    <html
      lang="id"
      data-animations={appearance.enabled ? "enabled" : "disabled"}
      data-background-animation={appearance.background}
      data-card-animation={appearance.card}
      data-button-animation={appearance.button}
    >
      <body className={`${geist.variable} bg-zinc-950 pb-16 text-white antialiased lg:pb-0`}>
        {children}
        {appearance.bottomNav && <BottomNav />}
      </body>
    </html>
  );
}
