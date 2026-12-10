"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { BellRing, Check, ExternalLink, X } from "lucide-react";

type IncomingOrder = {
  id: string;
  invoice: string;
  customerName: string;
  total: number;
  createdAt: string;
};

function formatMoney(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

export default function OrderLiveNotifications() {
  const [connected, setConnected] = useState(false);
  const [desktopPermission, setDesktopPermission] = useState<NotificationPermission | "unsupported">("default");
  const [incomingOrders, setIncomingOrders] = useState<IncomingOrder[]>([]);

  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setDesktopPermission("unsupported");
    } else {
      setDesktopPermission(Notification.permission);
    }

    // Ignore historic orders on the first connection. The stream itself resumes
    // from Last-Event-ID automatically after a temporary disconnect.
    const since = new Date().toISOString();
    const source = new EventSource(
      `/api/admin/orders/stream?since=${encodeURIComponent(since)}`,
    );

    source.onopen = () => setConnected(true);
    source.onerror = () => setConnected(false);

    const handleOrder = (event: Event) => {
      const message = event as MessageEvent<string>;
      let order: IncomingOrder;
      try {
        order = JSON.parse(message.data) as IncomingOrder;
      } catch {
        return;
      }
      if (!order?.id || !order.invoice) return;

      setIncomingOrders((current) => {
        if (current.some((item) => item.id === order.id)) return current;
        return [order, ...current].slice(0, 4);
      });

      if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
        const notification = new Notification("Order baru masuk · Paid Pedia", {
          body: `${order.invoice} · ${order.customerName} · ${formatMoney(order.total)}`,
          tag: `paidpedia-order-${order.id}`,
        });
        notification.onclick = () => {
          window.focus();
          window.location.href = `/dashboard/orders/${order.id}`;
          notification.close();
        };
      }
    };

    source.addEventListener("order", handleOrder);
    return () => {
      source.removeEventListener("order", handleOrder);
      source.close();
    };
  }, []);

  const enableDesktopNotifications = useCallback(async () => {
    if (!("Notification" in window)) {
      setDesktopPermission("unsupported");
      return;
    }
    try {
      const permission = await Notification.requestPermission();
      setDesktopPermission(permission);
    } catch {
      setDesktopPermission("denied");
    }
  }, []);

  return (
    <div className="pointer-events-none fixed right-4 top-20 z-[80] flex w-[min(24rem,calc(100vw-2rem))] flex-col items-end gap-3">
      <div className="pointer-events-auto flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-950/95 px-3 py-2 text-xs text-zinc-300 shadow-xl shadow-black/30 backdrop-blur-xl">
        <span className={`h-2 w-2 rounded-full ${connected ? "bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.6)]" : "bg-amber-400"}`} />
        <span>{connected ? "Live order aktif" : "Menyambungkan live order…"}</span>
        {incomingOrders.length > 0 && (
          <span className="rounded-full bg-yellow-300 px-2 py-0.5 font-black text-black">
            {incomingOrders.length} baru
          </span>
        )}
        {desktopPermission === "default" && (
          <button
            type="button"
            onClick={enableDesktopNotifications}
            className="ml-1 inline-flex items-center gap-1 rounded-lg border border-zinc-700 px-2 py-1 font-semibold text-yellow-200 transition hover:border-yellow-300/60 hover:bg-yellow-300/10"
          >
            <BellRing className="h-3.5 w-3.5" /> Aktifkan notif
          </button>
        )}
        {desktopPermission === "granted" && (
          <span className="ml-1 inline-flex items-center gap-1 text-emerald-300">
            <Check className="h-3.5 w-3.5" /> Desktop aktif
          </span>
        )}
        {desktopPermission === "denied" && (
          <span className="ml-1 text-zinc-500">Notif desktop diblokir</span>
        )}
      </div>

      {incomingOrders.map((order) => (
        <div
          key={order.id}
          className="order-toast pointer-events-auto w-full overflow-hidden rounded-2xl border border-yellow-300/25 bg-zinc-950/95 text-white shadow-2xl shadow-black/40 backdrop-blur-xl"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-start gap-3 p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-yellow-300/20 bg-yellow-300/10 text-yellow-200">
              <BellRing className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-yellow-200">
                Order baru masuk
              </p>
              <p className="mt-1 truncate text-sm font-extrabold">{order.invoice}</p>
              <p className="mt-1 truncate text-xs text-zinc-400">{order.customerName}</p>
              <p className="mt-2 text-sm font-bold text-emerald-300">{formatMoney(order.total)}</p>
              <Link
                href={`/dashboard/orders/${order.id}`}
                onClick={() => setIncomingOrders((current) => current.filter((item) => item.id !== order.id))}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-yellow-300 px-3 py-2 text-xs font-black text-black transition hover:bg-yellow-200"
              >
                Respons order <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
            <button
              type="button"
              aria-label={`Tutup notifikasi ${order.invoice}`}
              onClick={() => setIncomingOrders((current) => current.filter((item) => item.id !== order.id))}
              className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}

      <style jsx>{`
        @keyframes order-toast-in {
          from { opacity: 0; transform: translateY(-8px) scale(0.985); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .order-toast {
          animation: order-toast-in 220ms ease-out;
        }
        @media (prefers-reduced-motion: reduce) {
          .order-toast { animation: none; }
        }
      `}</style>
    </div>
  );
}
