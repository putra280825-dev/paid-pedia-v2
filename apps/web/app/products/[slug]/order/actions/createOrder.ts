"use server";

import { prisma } from "@paidpedia/database";
import { redirect } from "next/navigation";
import { randomUUID } from "crypto";
import { sendOrderNotification } from "@/lib/notifyWhatsApp";

export async function createOrder(slug: string, formData: FormData) {
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "")
    .trim()
    .toLowerCase();

  const qty = Number(formData.get("qty") || 1);

  const voucherInput = String(formData.get("voucherCode") || "")
    .trim()
    .toUpperCase();

  const whatsapp = String(formData.get("whatsapp") || "").trim();
  const gameUserId = String(formData.get("gameUserId") || "").trim();
  const gameServerId = String(
    formData.get("gameServerId") || ""
  ).trim();
  const loginVia = String(formData.get("loginVia") || "").trim();
  const accountIdentifier = String(
    formData.get("accountIdentifier") || ""
  ).trim();
  const accountPassword = String(
    formData.get("accountPassword") || ""
  ).trim();
  const requestHero = String(formData.get("requestHero") || "").trim();
  const targetAccount = String(
    formData.get("targetAccount") || ""
  ).trim();
  const customerNote = String(
    formData.get("customerNote") || ""
  ).trim();
  const startRank = String(formData.get("startRank") || "").trim();
  const targetRank = String(formData.get("targetRank") || "").trim();

  if (!name || !email) {
    throw new Error("Nama dan email wajib diisi.");
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email)) {
    throw new Error("Format email tidak valid.");
  }

  if (!Number.isInteger(qty) || qty < 1) {
    throw new Error("Jumlah pesanan tidak valid.");
  }

  const invoice = `PP-${Date.now()}-${randomUUID()
    .slice(0, 8)
    .toUpperCase()}`;

  const result = await prisma.$transaction(async (tx) => {
    const product = await tx.product.findUnique({
      where: {
        slug,
      },
      include: {
        productType: true,
        category: true,
      },
    });

    if (!product || !product.isActive) {
      throw new Error("Produk tidak tersedia.");
    }

    if (product.stock < qty) {
      throw new Error("Stok produk tidak mencukupi.");
    }

    const formType = product.category.orderFormType;

    if (formType !== "GENERAL" && !whatsapp) {
      throw new Error("Nomor WhatsApp wajib diisi.");
    }

    if (formType === "TOPUP") {
      if (!gameUserId) {
        throw new Error("User ID game wajib diisi.");
      }

      if (!gameServerId) {
        throw new Error("Server ID game wajib diisi.");
      }
    }

    if (formType === "JOKI") {
      if (!loginVia) {
        throw new Error("Login via wajib dipilih.");
      }

      if (!accountIdentifier) {
        throw new Error("Email / ID akun wajib diisi.");
      }

      if (!accountPassword) {
        throw new Error("Password akun wajib diisi.");
      }

      if (!startRank) {
        throw new Error("Rank awal wajib diisi.");
      }

      if (!targetRank) {
        throw new Error("Rank tujuan wajib diisi.");
      }
    }

    if (formType === "SOSMED" && !targetAccount) {
      throw new Error("Username / link target wajib diisi.");
    }

    const customerRole = await tx.role.findUnique({
      where: {
        name: "CUSTOMER",
      },
    });

    if (!customerRole) {
      throw new Error("Role CUSTOMER tidak ditemukan.");
    }

    const subtotal = Number(product.price) * qty;

    let discount = 0;
    let voucherCode: string | null = null;

    if (voucherInput) {
      const voucher = await tx.voucher.findUnique({
        where: {
          code: voucherInput,
        },
      });

      if (!voucher) {
        throw new Error("Voucher tidak ditemukan.");
      }

      if (!voucher.isActive) {
        throw new Error("Voucher tidak aktif.");
      }

      if (
        voucher.expiredAt &&
        voucher.expiredAt.getTime() < Date.now()
      ) {
        throw new Error("Voucher sudah kedaluwarsa.");
      }

      const voucherValue = Number(voucher.value);

      if (!Number.isFinite(voucherValue) || voucherValue <= 0) {
        throw new Error("Voucher tidak valid.");
      }

      if (voucher.type === "PERCENT") {
        if (voucherValue > 100) {
          throw new Error("Nilai voucher tidak valid.");
        }

        discount = subtotal * (voucherValue / 100);
      } else {
        discount = voucherValue;
      }

      if (discount > subtotal) {
        discount = subtotal;
      }

      voucherCode = voucher.code;
    }

    const total = Math.max(0, subtotal - discount);

    const user = await tx.user.upsert({
      where: {
        email,
      },
      update: {
        name,
      },
      create: {
        name,
        email,
        password: "",
        roleId: customerRole.id,
      },
    });

    const updatedProduct = await tx.product.updateMany({
      where: {
        id: product.id,
        stock: {
          gte: qty,
        },
      },
      data: {
        stock: {
          decrement: qty,
        },
      },
    });

    if (updatedProduct.count === 0) {
      throw new Error("Stok produk tidak mencukupi.");
    }

    const createdOrder = await tx.order.create({
      data: {
        invoice,
        userId: user.id,

        subtotal,
        discount,
        total,

        voucherCode,

        whatsapp: whatsapp || null,
        gameUserId: gameUserId || null,
        gameServerId: gameServerId || null,
        loginVia: loginVia || null,
        accountIdentifier: accountIdentifier || null,
        accountPassword: accountPassword || null,
        requestHero: requestHero || null,
        targetAccount: targetAccount || null,
        customerNote: customerNote || null,
        startRank: startRank || null,
        targetRank: targetRank || null,

        status: "PENDING",

        items: {
          create: [
            {
              productId: product.id,
              qty,
              price: product.price,
            },
          ],
        },
      },
    });

    return {
      order: createdOrder,
      productName: product.name,
      formType,
    };
  });

  // Notifikasi WA ke admin. Helper ini tidak pernah throw dan
  // kegagalannya tidak menggagalkan order yang sudah tersimpan.
  await sendOrderNotification({
    invoice: result.order.invoice,
    productName: result.productName,
    qty,
    total: Number(result.order.total),
    customerName: name,
    customerEmail: email,
    formType: result.formType,
    whatsapp: whatsapp || null,
    gameUserId: gameUserId || null,
    gameServerId: gameServerId || null,
    loginVia: loginVia || null,
    accountIdentifier: accountIdentifier || null,
    accountPassword: accountPassword || null,
    requestHero: requestHero || null,
    targetAccount: targetAccount || null,
    customerNote: customerNote || null,
    startRank: startRank || null,
    targetRank: targetRank || null,
  });

  redirect(`/orders/${result.order.invoice}`);
}
