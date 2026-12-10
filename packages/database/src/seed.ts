import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Mulai seeding database...");

  // =========================
  // ROLES
  // =========================

  const adminRole = await prisma.role.upsert({
    where: {
      name: "ADMIN",
    },
    update: {},
    create: {
      name: "ADMIN",
      description: "Administrator Paid Pedia",
    },
  });

  const customerRole = await prisma.role.upsert({
    where: {
      name: "CUSTOMER",
    },
    update: {},
    create: {
      name: "CUSTOMER",
      description: "Customer Paid Pedia",
    },
  });

  console.log("✅ Role berhasil dibuat");

  // =========================
  // ADMIN
  // =========================

  const admin = await prisma.user.upsert({
    where: {
      email: "admin@paidpedia.com",
    },
    update: {},
    create: {
      name: "Admin Paid Pedia",
      email: "admin@paidpedia.com",
      password: "admin123",
      roleId: adminRole.id,
    },
  });

  console.log("✅ Admin berhasil dibuat:", admin.email);

  // =========================
  // CATEGORIES
  // =========================

  const mlCategory = await prisma.category.upsert({
    where: {
      slug: "mobile-legends",
    },
    update: {},
    create: {
      name: "Mobile Legends",
      slug: "mobile-legends",
      icon: "🎮",
    },
  });

  const socialCategory = await prisma.category.upsert({
    where: {
      slug: "social-media",
    },
    update: {},
    create: {
      name: "Social Media",
      slug: "social-media",
      icon: "📱",
    },
  });

  console.log("✅ Category berhasil dibuat");

  // =========================
  // PRODUCTS
  // =========================

  await prisma.product.upsert({
    where: {
      slug: "joki-mobile-legends",
    },
    update: {},
    create: {
      name: "Joki Mobile Legends",
      slug: "joki-mobile-legends",
      description: "Jasa joki rank Mobile Legends terpercaya",
      price: 10000,
      stock: 999,
      categoryId: mlCategory.id,
      isActive: true,
    },
  });

  await prisma.product.upsert({
    where: {
      slug: "followers-instagram",
    },
    update: {},
    create: {
      name: "Followers Instagram",
      slug: "followers-instagram",
      description: "Tambah followers Instagram",
      price: 17000,
      stock: 999,
      categoryId: socialCategory.id,
      isActive: true,
    },
  });

  console.log("✅ Product berhasil dibuat");

  // =========================
  // PAYMENT SETTINGS
  // =========================

  const paymentSetting = await prisma.paymentSetting.findFirst();

  if (!paymentSetting) {
    await prisma.paymentSetting.create({
      data: {
        danaNumber: "081234567890",
        danaName: "PAID PEDIA",
        bcaNumber: "1234567890",
        bcaName: "PAID PEDIA",
      },
    });
  }

  console.log("✅ Payment setting berhasil dibuat");
  // =========================
  // CUSTOMER
  // =========================

  const customer1 = await prisma.user.upsert({
    where: {
      email: "putra.customer1@gmail.com",
    },
    update: {},
    create: {
      name: "Putra Gaming",
      email: "putra.customer1@gmail.com",
      password: "customer123",
      roleId: customerRole.id,
    },
  });

  const customer2 = await prisma.user.upsert({
    where: {
      email: "budi.customer@gmail.com",
    },
    update: {},
    create: {
      name: "Budi Santoso",
      email: "budi.customer@gmail.com",
      password: "customer123",
      roleId: customerRole.id,
    },
  });

  const customer3 = await prisma.user.upsert({
    where: {
      email: "andika.customer@gmail.com",
    },
    update: {},
    create: {
      name: "Andika Pratama",
      email: "andika.customer@gmail.com",
      password: "customer123",
      roleId: customerRole.id,
    },
  });

  console.log("✅ Customer berhasil dibuat");

  // =========================
  // ORDERS
  // =========================

  const order1 = await prisma.order.upsert({
    where: {
      invoice: "PP-2026-0001",
    },
    update: {},
    create: {
      invoice: "PP-2026-0001",
      userId: customer1.id,
      total: 10000,
      status: "SUCCESS",
    },
  });

  const order2 = await prisma.order.upsert({
    where: {
      invoice: "PP-2026-0002",
    },
    update: {},
    create: {
      invoice: "PP-2026-0002",
      userId: customer2.id,
      total: 17000,
      status: "PROCESS",
    },
  });

  const order3 = await prisma.order.upsert({
    where: {
      invoice: "PP-2026-0003",
    },
    update: {},
    create: {
      invoice: "PP-2026-0003",
      userId: customer3.id,
      total: 25000,
      status: "PENDING",
    },
  });

  console.log("✅ Order berhasil dibuat");

  // =========================
  // PAYMENTS
  // =========================

  await prisma.payment.upsert({
    where: {
      orderId: order1.id,
    },
    update: {},
    create: {
      orderId: order1.id,
      provider: "DANA",
      reference: "DANA-PP-0001",
      amount: 10000,
      status: "PAID",
    },
  });

  await prisma.payment.upsert({
    where: {
      orderId: order2.id,
    },
    update: {},
    create: {
      orderId: order2.id,
      provider: "QRIS",
      reference: "QRIS-PP-0002",
      amount: 17000,
      status: "PAID",
    },
  });

  await prisma.payment.upsert({
    where: {
      orderId: order3.id,
    },
    update: {},
    create: {
      orderId: order3.id,
      provider: "BCA",
      reference: "BCA-PP-0003",
      amount: 25000,
      status: "PENDING",
    },
  });

  console.log("✅ Payment berhasil dibuat");
  console.log("");
  console.log("🔥 DATABASE PAID PEDIA BERHASIL DISEED!");
}

main()
  .catch((error) => {
    console.error("❌ ERROR:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });