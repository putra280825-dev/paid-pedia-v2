"use server";
import { requireAdminAction } from "@/lib/require-admin-action";

import { prisma } from "@paidpedia/database";
import { revalidatePath } from "next/cache";

export async function updatePaymentSettings(
  formData: FormData
) {
  await requireAdminAction();
  const siteName =
    formData.get("siteName")?.toString().trim() ||
    "PAID PEDIA";

  const qrisImage =
    formData.get("qrisImage")?.toString() || null;

  const danaNumber =
    formData.get("danaNumber")?.toString() || null;

  const danaName =
    formData.get("danaName")?.toString() || null;

  const bcaNumber =
    formData.get("bcaNumber")?.toString() || null;

  const bcaName =
    formData.get("bcaName")?.toString() || null;
  const adminWhatsApp =
    formData.get("adminWhatsApp")?.toString() || null;


  const existing =
    await prisma.paymentSetting.findFirst();

  if (existing) {
    await prisma.paymentSetting.update({
      where: {
        id: existing.id,
      },
      data: {
        siteName,
        qrisImage,
        danaNumber,
        danaName,
        bcaNumber,
        bcaName,
        adminWhatsApp,
      },
    });
  } else {
    await prisma.paymentSetting.create({
      data: {
        siteName,
        qrisImage,
        danaNumber,
        danaName,
        bcaNumber,
        bcaName,
        adminWhatsApp,
      },
    });
  }

  revalidatePath("/dashboard/settings");
}