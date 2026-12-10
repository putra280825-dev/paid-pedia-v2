
"use server";

import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { prisma } from "@paidpedia/database";
import { authOptions } from "@/lib/auth";

const validOrderStatuses = [
  "PENDING",
  "PAID",
  "PROCESS",
  "SUCCESS",
  "FAILED",
  "CANCELED",
] as const;

const validPaymentStatuses = [
  "PENDING",
  "PAID",
  "FAILED",
  "EXPIRED",
] as const;

type OrderStatus = (typeof validOrderStatuses)[number];
type PaymentStatus = (typeof validPaymentStatuses)[number];

const terminalOrderStatuses: OrderStatus[] = [
  "SUCCESS",
  "FAILED",
  "CANCELED",
];

export async function updateOrderStatus(formData: FormData) {
  // Pemeriksaan autentikasi dilakukan di dalam Server Action.
  const session = await getServerSession(authOptions);
  const sessionUser = session?.user as
    | { id?: string }
    | undefined;

  if (!sessionUser?.id) {
    redirect("/login");
  }

  // Periksa role dan status akun terbaru langsung dari database.
  const currentAdmin = await prisma.user.findUnique({
    where: { id: sessionUser.id },
    select: {
      isActive: true,
      role: {
        select: { name: true },
      },
    },
  });

  if (
    !currentAdmin ||
    !currentAdmin.isActive ||
    currentAdmin.role.name !== "ADMIN"
  ) {
    throw new Error(
      "Akses ditolak. Hanya akun ADMIN aktif yang dapat mengubah pesanan."
    );
  }

  const id = String(formData.get("id") || "").trim();

  const requestedOrderStatus = String(
    formData.get("status") || ""
  )
    .trim()
    .toUpperCase();

  const requestedPaymentStatus = String(
    formData.get("paymentStatus") || ""
  )
    .trim()
    .toUpperCase();

  if (!id) {
    throw new Error("ID order tidak ditemukan.");
  }

  if (
    !validOrderStatuses.includes(
      requestedOrderStatus as OrderStatus
    )
  ) {
    throw new Error("Status order tidak valid.");
  }

  if (
    !validPaymentStatuses.includes(
      requestedPaymentStatus as PaymentStatus
    )
  ) {
    throw new Error("Status pembayaran tidak valid.");
  }

  const requestedStatus =
    requestedOrderStatus as OrderStatus;

  const requestedPayment =
    requestedPaymentStatus as PaymentStatus;

  await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id },
      include: {
        items: true,
        payment: true,
      },
    });

    if (!order) {
      throw new Error("Order tidak ditemukan.");
    }

    const currentStatus = order.status as OrderStatus;

    // SUCCESS, FAILED, dan CANCELED tidak dapat diaktifkan ulang.
    if (terminalOrderStatuses.includes(currentStatus)) {
      throw new Error(
        "Order SUCCESS/FAILED/CANCELED sudah final dan tidak dapat diubah lagi."
      );
    }

    // Tidak ada mekanisme refund pada alur yang diperiksa.
    // Karena itu, pembayaran PAID tidak boleh dibatalkan
    // atau diturunkan menjadi FAILED/EXPIRED/PENDING.
    if (
      order.payment?.status === "PAID" &&
      requestedPayment !== "PAID"
    ) {
      throw new Error(
        "Pembayaran sudah PAID. Perubahan status pembayaran memerlukan alur refund yang terpisah."
      );
    }

    if (
      !order.payment &&
      requestedPayment !== "PENDING"
    ) {
      throw new Error(
        "Payment belum dibuat. Customer harus memilih metode pembayaran terlebih dahulu."
      );
    }

    let finalOrderStatus = requestedStatus;

    if (requestedPayment === "FAILED") {
      finalOrderStatus = "FAILED";
    }

    if (requestedPayment === "EXPIRED") {
      finalOrderStatus = "CANCELED";
    }

    if (
      requestedPayment === "PAID" &&
      !["PAID", "PROCESS", "SUCCESS"].includes(
        finalOrderStatus
      )
    ) {
      throw new Error(
        "Payment PAID membutuhkan status order PAID, PROCESS, atau SUCCESS."
      );
    }

    if (
      requestedPayment === "PENDING" &&
      finalOrderStatus !== "PENDING"
    ) {
      throw new Error(
        "Payment PENDING hanya dapat digunakan dengan status order PENDING."
      );
    }

    if (
      finalOrderStatus === "SUCCESS" &&
      requestedPayment !== "PAID"
    ) {
      throw new Error(
        "Order SUCCESS wajib memiliki payment PAID."
      );
    }

    if (
      (finalOrderStatus === "PAID" ||
        finalOrderStatus === "PROCESS") &&
      requestedPayment !== "PAID"
    ) {
      throw new Error(
        "Order PAID/PROCESS wajib memiliki payment PAID."
      );
    }

    // Stok hanya boleh dikembalikan untuk FAILED/CANCELED,
    // dan hanya jika belum pernah dikembalikan.
    const shouldRestoreStock =
      (finalOrderStatus === "FAILED" ||
        finalOrderStatus === "CANCELED") &&
      !order.stockRestoredAt;

    const restoredAt = shouldRestoreStock
      ? new Date()
      : undefined;

    // Compare-and-set: status harus masih sama dengan status
    // ketika order dibaca. Ini mencegah dua request bersamaan
    // memproses transisi dari status lama yang sama.
    const updated = await tx.order.updateMany({
      where: {
        id: order.id,
        status: currentStatus,
      },
      data: {
        status: finalOrderStatus,
        ...(restoredAt
          ? { stockRestoredAt: restoredAt }
          : {}),
      },
    });

    if (updated.count !== 1) {
      throw new Error(
        "Status order sudah berubah oleh proses lain. Muat ulang pesanan, lalu coba kembali."
      );
    }

    if (shouldRestoreStock) {
      for (const item of order.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              increment: item.qty,
            },
          },
        });
      }
    }

    if (order.payment) {
      await tx.payment.update({
        where: { id: order.payment.id },
        data: {
          status: requestedPayment,
        },
      });
    }
  });

  redirect(`/dashboard/orders/${id}`);
}
