import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createHash, randomBytes } from "node:crypto";
import { prisma } from "@paidpedia/database";

const COOKIE = "pp_chat_token";
const hash = (token: string) => createHash("sha256").update(token).digest("hex");

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const visitorName = typeof body?.name === "string" ? body.name.trim().slice(0, 80) : null;
  const visitorEmail = typeof body?.email === "string" ? body.email.trim().slice(0, 160) : null;
  const firstMessage = typeof body?.message === "string" ? body.message.trim() : "";
  if (!firstMessage || firstMessage.length > 4000) return NextResponse.json({ error: "Pesan wajib diisi (maksimal 4000 karakter)" }, { status: 400 });

  const jar = await cookies();
  let token = jar.get(COOKIE)?.value;
  let conversation = token ? await prisma.chatConversation.findUnique({ where: { visitorTokenHash: hash(token) } }) : null;
  if (!conversation) {
    token = randomBytes(32).toString("hex");
    conversation = await prisma.chatConversation.create({
      data: { visitorTokenHash: hash(token), visitorName, visitorEmail, messages: { create: { sender: "VISITOR", body: firstMessage } } },
    });
    const res = NextResponse.json({ conversationId: conversation.id, created: true }, { status: 201 });
    res.cookies.set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30 });
    return res;
  }
  await prisma.$transaction(async tx => {
    await tx.chatMessage.create({ data: { conversationId: conversation!.id, sender: "VISITOR", body: firstMessage } });
    await tx.chatConversation.update({ where: { id: conversation!.id }, data: { lastMessageAt: new Date(), status: "OPEN", ...(visitorName ? { visitorName } : {}), ...(visitorEmail ? { visitorEmail } : {}) } });
  });
  return NextResponse.json({ conversationId: conversation.id, created: false }, { status: 201 });
}

export async function GET() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return NextResponse.json({ messages: [] });
  const conversation = await prisma.chatConversation.findUnique({
    where: { visitorTokenHash: hash(token) },
    include: { messages: { orderBy: { createdAt: "asc" }, select: { id: true, sender: true, body: true, createdAt: true } } },
  });
  if (!conversation) return NextResponse.json({ messages: [] });
  return NextResponse.json({ conversationId: conversation.id, status: conversation.status, messages: conversation.messages }, { headers: { "Cache-Control": "no-store" } });
}
