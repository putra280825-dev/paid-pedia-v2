"use server";
import { requireAdminAction } from "@/lib/require-admin-action";

import { prisma } from "@paidpedia/database";
import { redirect } from "next/navigation";

export async function deleteVoucher(formData: FormData) {
  await requireAdminAction();
  const id = String(formData.get("id") || "");

  if (!id) {
    throw new Error("ID voucher tidak ditemukan");
  }

  const voucher = await prisma.voucher.findUnique({
    where: {
      id,
    },
  });

  if (!voucher) {
    throw new Error("Voucher tidak ditemukan");
  }

  await prisma.voucher.delete({
    where: {
      id,
    },
  });

  redirect("/dashboard/vouchers");
}