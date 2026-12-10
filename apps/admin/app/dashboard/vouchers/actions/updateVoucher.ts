"use server";
import { requireAdminAction } from "@/lib/require-admin-action";

import { prisma } from "@paidpedia/database";
import { redirect } from "next/navigation";

const validVoucherTypes = ["PERCENT", "FIXED"] as const;

export async function updateVoucher(formData: FormData) {
  await requireAdminAction();
  const id = String(formData.get("id") || "");

  const code = String(formData.get("code") || "")
    .trim()
    .toUpperCase();

  const type = String(formData.get("type") || "");

  const value = Number(formData.get("value") || 0);

  const expiredAtValue = String(
    formData.get("expiredAt") || ""
  );

  const isActive = formData.get("isActive") === "on";

  if (!id) {
    throw new Error("ID voucher tidak ditemukan");
  }

  if (!code) {
    throw new Error("Kode voucher wajib diisi");
  }

  if (
    !validVoucherTypes.includes(
      type as (typeof validVoucherTypes)[number]
    )
  ) {
    throw new Error("Tipe voucher tidak valid");
  }

  if (!Number.isFinite(value) || value <= 0) {
    throw new Error("Nilai voucher harus lebih dari 0");
  }

  if (type === "PERCENT" && value > 100) {
    throw new Error("Voucher persen tidak boleh lebih dari 100%");
  }

  let expiredAt: Date | null = null;

  if (expiredAtValue) {
    expiredAt = new Date(expiredAtValue);

    if (Number.isNaN(expiredAt.getTime())) {
      throw new Error("Tanggal expired tidak valid");
    }
  }

  const existingVoucher = await prisma.voucher.findFirst({
    where: {
      code,
      NOT: {
        id,
      },
    },
  });

  if (existingVoucher) {
    throw new Error("Kode voucher sudah digunakan");
  }

  await prisma.voucher.update({
    where: {
      id,
    },
    data: {
      code,
      type: type as (typeof validVoucherTypes)[number],
      value,
      expiredAt,
      isActive,
    },
  });

  redirect(`/dashboard/vouchers/${id}`);
}