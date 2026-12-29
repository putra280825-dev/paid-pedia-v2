"use client";
import { useEffect, useState } from "react";
type Message = { id: string; sender: "VISITOR" | "ADMIN"; body: string; createdAt: string };
export default function LiveChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [draft, setDraft] = useState("");
  const [started, setStarted] = useState(false);
  const [notice, setNotice] = useState("");
  async function refresh() { const r = await fetch("/api/chat", { cache: "no-store" }); const d = await r.json(); if (r.ok && d.messages) { setMessages(d.messages); setStarted(Boolean(d.conversationId)); } }
  useEffect(() => { void refresh(); const t = setInterval(() => { void refresh(); }, 2500); return () => clearInterval(t); }, []);
  async function send() {
    if (!draft.trim()) return;
    const text = draft.trim();
    const r = started
      ? await fetch("/api/chat/messages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ body: text }) })
      : await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, message: text }) });
    const d = await r.json();
    if (!r.ok) return setNotice(d.error ?? "Pesan gagal dikirim.");
    setDraft(""); setStarted(true); setNotice(""); await refresh();
  }
  return <div className="fixed bottom-4 right-4 z-50 sm:bottom-5 sm:right-5"><button onClick={() => setOpen(x => !x)} className="touch-manipulation rounded-full bg-amber-500 px-4 py-2.5 text-sm font-bold text-black shadow-xl sm:px-5 sm:py-3 sm:text-base">{open ? "Tutup chat" : "Chat Admin"}</button>{open && <section className="mb-3 flex h-[480px] w-[min(92vw,360px)] flex-col overflow-hidden rounded-2xl border border-zinc-700 bg-zinc-950 text-white shadow-2xl"><header className="border-b border-zinc-800 bg-zinc-900 p-4"><h2 className="font-bold">Live Chat Paid Pedia</h2><p className="text-xs text-zinc-400">Kirim pesan untuk menghubungi admin.</p></header>{!started && <div className="grid grid-cols-2 gap-2 p-3"><input value={name} onChange={e => setName(e.target.value)} placeholder="Nama (opsional)" className="min-w-0 rounded-lg border border-zinc-700 bg-zinc-900 px-2 py-2 text-base sm:text-sm"/><input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email (opsional)" className="min-w-0 rounded-lg border border-zinc-700 bg-zinc-900 px-2 py-2 text-base sm:text-sm"/></div>}<div className="flex-1 space-y-3 overflow-y-auto p-3">{messages.map(m => <div key={m.id} className={`max-w-[88%] rounded-xl p-3 text-sm ${m.sender === "VISITOR" ? "ml-auto bg-amber-500 text-black" : "bg-zinc-800 text-white"}`}>{m.body}</div>)}{messages.length === 0 && <p className="text-sm text-zinc-500">Halo! Ada yang bisa kami bantu?</p>}</div><div className="border-t border-zinc-800 p-3"><div className="flex gap-2"><input value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.key === "Enter") void send(); }} placeholder="Tulis pesan..." className="min-w-0 flex-1 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-base sm:text-sm"/><button onClick={send} className="rounded-lg bg-amber-500 px-3 font-bold text-black">Kirim</button></div>{notice && <p className="mt-2 text-xs text-red-300">{notice}</p>}</div></section>}</div>;
}
