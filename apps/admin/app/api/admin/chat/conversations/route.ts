import { NextResponse } from "next/server";
import { prisma } from "@paidpedia/database";
import { adminApiDenied, requireAdminApi } from "@/lib/admin-api-auth";

export async function GET() {
  const access = await requireAdminApi();
  if (!access.authorized) return adminApiDenied(access.status);
  const items = await prisma.chatConversation.findMany({
    orderBy: { lastMessageAt: "desc" },
    include: { messages: { orderBy: { createdAt: "desc" }, take: 1, select: { body: true, sender: true, createdAt: true } } },
  });
  return NextResponse.json({ items });
}
