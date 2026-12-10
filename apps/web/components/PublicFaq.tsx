"use client";
import { useEffect, useState } from "react";
type Item = { id: string; question: string; answer: string };
export default function PublicFaq() {
  const [items, setItems] = useState<Item[]>([]);
  useEffect(() => { fetch("/api/public/faqs").then(r => r.json()).then(d => setItems(d.items ?? [])).catch(() => {}); }, []);
  if (!items.length) return null;
  return <section className="mx-auto w-full max-w-5xl px-4 py-12"><div className="mb-6"><p className="text-xs font-semibold uppercase tracking-[.25em] text-amber-400">Bantuan</p><h2 className="mt-2 text-2xl font-bold text-white md:text-3xl">Pertanyaan yang Sering Ditanyakan</h2></div><div className="space-y-3">{items.map(item => <details key={item.id} className="group rounded-xl border border-zinc-800 bg-zinc-900/70 p-4"><summary className="cursor-pointer list-none font-medium text-zinc-100 marker:hidden">{item.question}<span className="float-right text-amber-400">+</span></summary><p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-zinc-400">{item.answer}</p></details>)}</div></section>;
}
