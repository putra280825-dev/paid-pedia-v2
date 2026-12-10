import { NextResponse } from "next/server";
import { prisma } from "@paidpedia/database";

export async function GET() {
  const items = await prisma.faq.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: { id: true, question: true, answer: true },
  });
  return NextResponse.json({ items }, { headers: { "Cache-Control": "no-store" } });
}
