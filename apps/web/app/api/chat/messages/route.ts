import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createHash } from "node:crypto";
import { prisma } from "@paidpedia/database";
const hash = (token: string) => createHash("sha256").update(token).digest("hex");

export async function POST(req: Request) {
  const jar = await cookies();
  const token = jar.get("pp_chat_token")?.value;
  if (!token) return NextResponse.json({ error: "Mulai percakapan terlebih dahulu" }, { status: 401 });
  const body = await req.json().catch(() => null);
  const message = typeof body?.body === "string" ? body.body.trim() : "";
  if (!message || message.length > 4000) return NextResponse.json({ error: "Pesan wajib diisi (maksimal 4000 karakter)" }, { status: 400 });
  const conversation = await prisma.chatConversation.findUnique({ where: { visitorTokenHash: hash(token) }, select: { id: true, status: true } });
  if (!conversation) return NextResponse.json({ error: "Percakapan tidak ditemukan" }, { status: 404 });
  if (conversation.status === "RESOLVED") return NextResponse.json({ error: "Percakapan sudah selesai. Mulai percakapan baru melalui dukungan admin." }, { status: 409 });
  await prisma.$transaction(async tx => {
    await tx.chatMessage.create({ data: { conversationId: conversation.id, sender: "VISITOR", body: message } });
    await tx.chatConversation.update({ where: { id: conversation.id }, data: { lastMessageAt: new Date() } });
  });
  return NextResponse.json({ ok: true }, { status: 201 });
}
