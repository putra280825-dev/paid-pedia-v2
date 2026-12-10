"use server";

import { redirect } from "next/navigation";

export async function createOrder() {
  redirect("/products");
}