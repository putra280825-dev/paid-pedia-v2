import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {

  const adminRole = await prisma.role.upsert({
    where: { name: "ADMIN" },
    update: {},
    create: {
      name: "ADMIN",
      description: "Super Administrator"
    }
  });

  const staffRole = await prisma.role.upsert({
    where: { name: "STAFF" },
    update: {},
    create: {
      name: "STAFF",
      description: "Staff"
    }
  });

  const customerRole = await prisma.role.upsert({
    where: { name: "CUSTOMER" },
    update: {},
    create: {
      name: "CUSTOMER",
      description: "Customer"
    }
  });

  const password = await bcrypt.hash("admin123", 10);

  await prisma.user.upsert({
    where: {
      email: "admin@paidpedia.com"
    },
    update: {},
    create: {
      name: "Super Admin",
      email: "admin@paidpedia.com",
      password,
      roleId: adminRole.id
    }
  });

  const mlbb = await prisma.category.upsert({
    where: { slug: "mobile-legends" },
    update: {},
    create: {
      name: "Mobile Legends",
      slug: "mobile-legends"
    }
  });

  const pubg = await prisma.category.upsert({
    where: { slug: "pubg-mobile" },
    update: {},
    create: {
      name: "PUBG Mobile",
      slug: "pubg-mobile"
    }
  });

  const ff = await prisma.category.upsert({
    where: { slug: "free-fire" },
    update: {},
    create: {
      name: "Free Fire",
      slug: "free-fire"
    }
  });

  const valo = await prisma.category.upsert({
    where: { slug: "valorant" },
    update: {},
    create: {
      name: "Valorant",
      slug: "valorant"
    }
  });

  const sosmed = await prisma.category.upsert({
    where: { slug: "social-media" },
    update: {},
    create: {
      name: "Social Media",
      slug: "social-media"
    }
  });

  await prisma.product.createMany({
    data: [

      {
        name: "Joki Epic ke Legend",
        slug: "joki-epic-legend",
        categoryId: mlbb.id,
        price: 50000,
        stock: 999,
        description: "Jasa Joki MLBB"
      },

      {
        name: "Joki Legend ke Mythic",
        slug: "joki-legend-mythic",
        categoryId: mlbb.id,
        price: 120000,
        stock: 999,
        description: "Jasa Joki MLBB"
      },

      {
        name: "100 Followers Instagram",
        slug: "100-followers-instagram",
        categoryId: sosmed.id,
        price: 12000,
        stock: 999,
        description: "Followers Instagram"
      }

    ],
    skipDuplicates: true
  });

  console.log("Seed berhasil.");
}

main()
.finally(async () => {
  await prisma.$disconnect();
});