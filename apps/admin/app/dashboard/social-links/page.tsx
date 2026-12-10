"use client";
import { useEffect, useState } from "react";

type Item = { id?: string; platform: string; url: string; isActive: boolean; sortOrder: number };
const platforms = ["INSTAGRAM", "TIKTOK", "FACEBOOK", "TELEGRAM", "WHATSAPP"];
export default function SocialLinksPage() {
  const [items, setItems] = useState<Item[]>(platforms.map((platform, sortOrder) => ({ platform, url: "", isActive: false, sortOrder })));
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => { fetch("/api/admin/social-links").then(r => r.json()).then(d => { if (d.items) setItems(old => old.map(x => d.items.find((y: Item) => y.platform === x.platform) ?? x)); }).catch(() => setNotice("Gagal memuat data")).finally(() => setLoading(false)); }, []);
  function update(platform: string, patch: Partial<Item>) { setItems(old => old.map(x => x.platform === platform ? { ...x, ...patch } : x)); }
  async function save() { setNotice(""); const res = await fetch("/api/admin/social-links", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items }) }); const data = await res.json(); setNotice(res.ok ? "Social Media berhasil disimpan." : data.error ?? "Gagal menyimpan."); }
  return <div className="mx-auto max-w-4xl space-y-6 text-zinc-100"><div><h1 className="text-2xl font-bold">Social Media</h1><p className="mt-1 text-sm text-zinc-400">Atur tautan sosial yang tampil di website.</p></div>{loading ? <p>Memuat...</p> : items.map(item => <div key={item.platform} className="grid gap-3 rounded-xl border border-zinc-800 bg-zinc-900 p-4 md:grid-cols-[140px_1fr_auto] md:items-center"><strong>{item.platform}</strong><input value={item.url} onChange={e => update(item.platform, { url: e.target.value })} placeholder="https://..." className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 outline-none focus:border-amber-500"/><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={item.isActive} onChange={e => update(item.platform, { isActive: e.target.checked })}/>Aktif</label></div>)}<button onClick={save} className="rounded-lg bg-amber-500 px-5 py-2 font-semibold text-black">Simpan Perubahan</button>{notice && <p className="text-sm text-zinc-300">{notice}</p>}</div>;
}
