"use server";

import { prisma } from "@paidpedia/database";
import { redirect } from "next/navigation";

const allowedMethods = ["qris", "dana", "bca"];

const terminalOrderStatuses = [
  "SUCCESS",
  "FAILED",
  "CANCELED",
];

export async function createPayment(
  invoice: string,
  method: string
) {
  const normalizedMethod = method.trim().toLowerCase();

  if (!allowedMethods.includes(normalizedMethod)) {
    throw new Error("Metode pembayaran tidak valid.");
  }

  const order = await prisma.order.findUnique({
    where: {
      invoice,
    },
    include: {
      payment: true,
    },
  });

  if (!order) {
    throw new Error("Pesanan tidak ditemukan.");
  }

  if (terminalOrderStatuses.includes(order.status)) {
    redirect(`/orders/${invoice}`);
  }

  if (order.payment?.status === "PAID") {
    redirect(`/orders/${invoice}`);
  }

  await prisma.payment.upsert({
    where: {
      orderId: order.id,
    },

    update: {
      provider: normalizedMethod.toUpperCase(),
      amount: order.total,
      status: "PENDING",
    },

    create: {
      orderId: order.id,
      provider: normalizedMethod.toUpperCase(),
      amount: order.total,
      status: "PENDING",
    },
  });

  redirect(
    `/orders/${invoice}/payment/${normalizedMethod}`
  );
}