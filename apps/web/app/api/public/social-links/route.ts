import { NextResponse } from "next/server";
import { prisma } from "@paidpedia/database";

export async function GET() {
  const items = await prisma.socialLink.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { platform: "asc" }],
    select: { id: true, platform: true, url: true, sortOrder: true },
  });
  return NextResponse.json({ items }, { headers: { "Cache-Control": "no-store" } });
}
