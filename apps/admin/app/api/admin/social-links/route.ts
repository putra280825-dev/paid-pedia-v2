import { NextResponse } from "next/server";
import { prisma } from "@paidpedia/database";
import { adminApiDenied, requireAdminApi } from "@/lib/admin-api-auth";

const platforms = ["INSTAGRAM", "TIKTOK", "FACEBOOK", "TELEGRAM", "WHATSAPP"] as const;

export async function GET() {
  const access = await requireAdminApi();
  if (!access.authorized) return adminApiDenied(access.status);
  const items = await prisma.socialLink.findMany({ orderBy: [{ sortOrder: "asc" }, { platform: "asc" }] });
  return NextResponse.json({ items });
}

export async function PUT(req: Request) {
  const access = await requireAdminApi();
  if (!access.authorized) return adminApiDenied(access.status);
  const body = await req.json().catch(() => null);
  if (!body || !Array.isArray(body.items)) return NextResponse.json({ error: "Format data tidak valid" }, { status: 400 });

  const items = body.items as Array<{ platform: string; url: string; isActive: boolean; sortOrder?: number }>;
  for (const item of items) {
    if (!platforms.includes(item.platform as typeof platforms[number])) return NextResponse.json({ error: "Platform tidak valid" }, { status: 400 });
    try { const u = new URL(item.url); if (!["https:", "http:"].includes(u.protocol)) throw new Error(); }
    catch { return NextResponse.json({ error: `URL tidak valid untuk ${item.platform}` }, { status: 400 }); }
  }

  await prisma.$transaction(items.map((item, index) => prisma.socialLink.upsert({
    where: { platform: item.platform as typeof platforms[number] },
    create: { platform: item.platform as typeof platforms[number], url: item.url, isActive: Boolean(item.isActive), sortOrder: item.sortOrder ?? index },
    update: { url: item.url, isActive: Boolean(item.isActive), sortOrder: item.sortOrder ?? index },
  })));
  return NextResponse.json({ ok: true });
}
