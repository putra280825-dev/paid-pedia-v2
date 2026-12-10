"use client";
import { useEffect, useState } from "react";
type Item = { id: string; platform: string; url: string };
export default function PublicSocialLinks() {
  const [items, setItems] = useState<Item[]>([]);
  useEffect(() => { fetch("/api/public/social-links").then(r => r.json()).then(d => setItems(d.items ?? [])).catch(() => {}); }, []);
  if (!items.length) return null;
  return <div className="flex flex-wrap items-center gap-3">{items.map(item => <a key={item.id} href={item.url} target="_blank" rel="noopener noreferrer" className="rounded-full border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-amber-400 hover:text-amber-300">{item.platform}</a>)}</div>;
}
