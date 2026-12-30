import { NextResponse } from "next/server";
import { prisma } from "@paidpedia/database";
import { adminApiDenied, requireAdminApi } from "@/lib/admin-api-auth";

const settingsSelect = {
  siteName: true,
  qrisImage: true,
  danaNumber: true,
  danaName: true,
  bcaNumber: true,
  bcaName: true,
  adminWhatsApp: true,
  animationsEnabled: true,
  backgroundAnimation: true,
  cardAnimation: true,
  buttonAnimation: true,
  slogan: true,
  tickerText: true,
  tickerEnabled: true,
  bottomNavEnabled: true,
};

export async function GET() {
  const access = await requireAdminApi();
  if (!access.authorized) return adminApiDenied(access.status);

  try {
    const settings = await prisma.paymentSetting.findFirst({ select: settingsSelect });
    return NextResponse.json({
      settings: settings ?? {
        siteName: "PAID PEDIA",
        qrisImage: null,
        danaNumber: null,
        danaName: null,
        bcaNumber: null,
        bcaName: null,
        adminWhatsApp: null,
        animationsEnabled: true,
        backgroundAnimation: "ambient",
        cardAnimation: "lift",
        buttonAnimation: "shimmer",
        slogan: null,
        tickerText: null,
        tickerEnabled: true,
        bottomNavEnabled: true,
      },
    });
  } catch (error) {
    console.error("Settings GET failed:", error);
    return NextResponse.json({ error: "Gagal mengambil pengaturan." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const access = await requireAdminApi();
  if (!access.authorized) return adminApiDenied(access.status);

  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "Format pengaturan tidak valid." }, { status: 400 });
    }

    const input = body as Record<string, unknown>;
    const siteName = typeof input.siteName === "string" ? input.siteName.trim().slice(0, 50) : "";
    const qrisImage = typeof input.qrisImage === "string" && input.qrisImage.trim() ? input.qrisImage.trim().slice(0, 500) : null;
    const danaNumber = typeof input.danaNumber === "string" && input.danaNumber.trim() ? input.danaNumber.trim().slice(0, 50) : null;
    const danaName = typeof input.danaName === "string" && input.danaName.trim() ? input.danaName.trim().slice(0, 100) : null;
    const bcaNumber = typeof input.bcaNumber === "string" && input.bcaNumber.trim() ? input.bcaNumber.trim().slice(0, 50) : null;
    const bcaName = typeof input.bcaName === "string" && input.bcaName.trim() ? input.bcaName.trim().slice(0, 100) : null;
    const adminWhatsApp = typeof input.adminWhatsApp === "string" && input.adminWhatsApp.trim() ? input.adminWhatsApp.trim().slice(0, 50) : null;
    const animationsEnabled = typeof input.animationsEnabled === "boolean" ? input.animationsEnabled : true;
    const backgroundAnimation = typeof input.backgroundAnimation === "string" && input.backgroundAnimation.trim() ? input.backgroundAnimation.trim().slice(0, 50) : "ambient";
    const cardAnimation = typeof input.cardAnimation === "string" && input.cardAnimation.trim() ? input.cardAnimation.trim().slice(0, 50) : "lift";
    const buttonAnimation = typeof input.buttonAnimation === "string" && input.buttonAnimation.trim() ? input.buttonAnimation.trim().slice(0, 50) : "shimmer";
    const slogan = typeof input.slogan === "string" && input.slogan.trim() ? input.slogan.trim().slice(0, 120) : null;
    const tickerText = typeof input.tickerText === "string" && input.tickerText.trim() ? input.tickerText.trim().slice(0, 300) : null;
    const tickerEnabled = typeof input.tickerEnabled === "boolean" ? input.tickerEnabled : true;
    const bottomNavEnabled = typeof input.bottomNavEnabled === "boolean" ? input.bottomNavEnabled : true;

    const existing = await prisma.paymentSetting.findFirst({ select: { id: true } });
    const data = {
      siteName: siteName || "PAID PEDIA",
      qrisImage,
      danaNumber,
      danaName,
      bcaNumber,
      bcaName,
      adminWhatsApp,
      animationsEnabled,
      backgroundAnimation,
      cardAnimation,
      buttonAnimation,
      slogan,
      tickerText,
      tickerEnabled,
      bottomNavEnabled,
    };

    const settings = existing
      ? await prisma.paymentSetting.update({ where: { id: existing.id }, data, select: settingsSelect })
      : await prisma.paymentSetting.create({ data, select: settingsSelect });

    return NextResponse.json({ success: true, settings });
  } catch (error) {
    console.error("Settings POST failed:", error);
    return NextResponse.json({ error: "Gagal menyimpan pengaturan." }, { status: 500 });
  }
}
