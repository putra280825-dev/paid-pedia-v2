"use server";

import { prisma } from "@paidpedia/database";
import { redirect } from "next/navigation";

export async function updateOrderStatus(formData: FormData) {
  const id = formData.get("id") as string;
  const status = formData.get("status") as any;

  await prisma.order.update({
    where: {
      id,
    },
    data: {
      status,
    },
  });

  redirect(`/dashboard/orders/${id}`);
}