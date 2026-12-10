"use server";

import { prisma } from "@paidpedia/database";
import { redirect } from "next/navigation";

export async function searchOrder(formData: FormData) {
  const email = String(formData.get("email") || "")
    .trim()
    .toLowerCase();

  if (!email) {
    throw new Error("Email wajib diisi");
  }

  redirect(`/orders?email=${encodeURIComponent(email)}`);
}