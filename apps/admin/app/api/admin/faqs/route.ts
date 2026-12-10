import { NextResponse } from "next/server";
import { prisma } from "@paidpedia/database";
import { adminApiDenied, requireAdminApi } from "@/lib/admin-api-auth";

export async function GET() {
  const access = await requireAdminApi();
  if (!access.authorized) return adminApiDenied(access.status);
  const items = await prisma.faq.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] });
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const access = await requireAdminApi();
  if (!access.authorized) return adminApiDenied(access.status);
  const body = await req.json().catch(() => null);
  const question = typeof body?.question === "string" ? body.question.trim() : "";
  const answer = typeof body?.answer === "string" ? body.answer.trim() : "";
  if (!question || !answer) return NextResponse.json({ error: "Pertanyaan dan jawaban wajib diisi" }, { status: 400 });
  const item = await prisma.faq.create({ data: { question, answer, isActive: body.isActive !== false, sortOrder: Number.isFinite(body.sortOrder) ? body.sortOrder : 0 } });
  return NextResponse.json({ item }, { status: 201 });
}
