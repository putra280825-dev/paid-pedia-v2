"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

type Props = {
  invoice: string;
  initialOrderStatus: string;
  initialPaymentStatus: string;
};

type StatusResponse = {
  orderStatus?: unknown;
  paymentStatus?: unknown;
};

const terminalOrderStatuses = new Set([
  "SUCCESS",
  "FAILED",
  "CANCELED",
  "CANCELLED",
]);

export default function OrderStatusAutoRefresh({
  invoice,
  initialOrderStatus,
  initialPaymentStatus,
}: Props) {
  const router = useRouter();
  const lastStatusKey = useRef(
    `${initialOrderStatus.toUpperCase()}:${initialPaymentStatus.toUpperCase()}`,
  );

  useEffect(() => {
    let active = true;
    let inFlight = false;
    let intervalId: number | undefined;

    const checkStatus = async () => {
      if (!active || inFlight || document.visibilityState === "hidden") return;
      inFlight = true;

      try {
        const response = await fetch(
          `/api/orders/${encodeURIComponent(invoice)}/status`,
          {
            method: "GET",
            cache: "no-store",
            headers: { Accept: "application/json" },
          },
        );

        if (!response.ok || !active) return;

        const data = (await response.json()) as StatusResponse;
        if (typeof data.orderStatus !== "string" || typeof data.paymentStatus !== "string") {
          return;
        }

        const orderStatus = data.orderStatus.toUpperCase();
        const paymentStatus = data.paymentStatus.toUpperCase();
        const statusKey = `${orderStatus}:${paymentStatus}`;

        if (statusKey !== lastStatusKey.current) {
          lastStatusKey.current = statusKey;
          router.refresh();
        }

        if (terminalOrderStatuses.has(orderStatus) && intervalId !== undefined) {
          window.clearInterval(intervalId);
          intervalId = undefined;
        }
      } catch {
        // Transient network errors are ignored; the next poll can recover.
      } finally {
        inFlight = false;
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === "visible") void checkStatus();
    };

    void checkStatus();
    intervalId = window.setInterval(() => void checkStatus(), 4000);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      active = false;
      if (intervalId !== undefined) window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [invoice, router]);

  return null;
}
