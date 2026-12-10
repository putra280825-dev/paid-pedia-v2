import { prisma } from "@paidpedia/database";
import { adminApiDenied, requireAdminApi } from "@/lib/admin-api-auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const POLL_INTERVAL_MS = 1000;
const HEARTBEAT_INTERVAL_MS = 15000;
const BATCH_SIZE = 50;

type Cursor = {
  createdAt: Date;
  id: string;
};

function parseCursor(value: string | null): Cursor | null {
  if (!value) return null;
  const separator = value.indexOf("|");
  if (separator < 0) return null;
  const createdAt = new Date(value.slice(0, separator));
  const id = value.slice(separator + 1);
  if (Number.isNaN(createdAt.getTime()) || !id) return null;
  return { createdAt, id };
}

function encodeCursor(cursor: Cursor): string {
  return `${cursor.createdAt.toISOString()}|${cursor.id}`;
}

export async function GET(request: Request) {
  const authorization = await requireAdminApi();
  if (!authorization.authorized) {
    return adminApiDenied(authorization.status);
  }

  const url = new URL(request.url);
  const requestedSince = new Date(url.searchParams.get("since") ?? Date.now());
  const safeSince = Number.isNaN(requestedSince.getTime())
    ? new Date()
    : requestedSince;

  // EventSource sends Last-Event-ID automatically when it reconnects. This lets
  // the stream resume after the last delivered order instead of losing events.
  const resumeCursor = parseCursor(request.headers.get("last-event-id"));
  let cursor: Cursor = resumeCursor ?? {
    createdAt: safeSince,
    id: "",
  };

  const encoder = new TextEncoder();
  let closed = false;

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const send = (chunk: string) => {
        if (closed || request.signal.aborted) return;
        try {
          controller.enqueue(encoder.encode(chunk));
        } catch {
          closed = true;
        }
      };

      send(": connected\n\n");
      void (async () => {
        let lastHeartbeat = Date.now();

        while (!closed && !request.signal.aborted) {
          try {
            const where = cursor.id
              ? {
                  OR: [
                    { createdAt: { gt: cursor.createdAt } },
                    { createdAt: cursor.createdAt, id: { gt: cursor.id } },
                  ],
                }
              : { createdAt: { gte: cursor.createdAt } };

            const orders = await prisma.order.findMany({
              where,
              orderBy: [{ createdAt: "asc" }, { id: "asc" }],
              take: BATCH_SIZE,
              select: {
                id: true,
                invoice: true,
                createdAt: true,
                total: true,
                user: { select: { name: true } },
              },
            });

            for (const order of orders) {
              cursor = { createdAt: order.createdAt, id: order.id };
              const payload = {
                id: order.id,
                invoice: order.invoice,
                customerName: order.user?.name ?? "Customer",
                total: Number(order.total),
                createdAt: order.createdAt.toISOString(),
              };
              send(
                `id: ${encodeCursor(cursor)}\nevent: order\ndata: ${JSON.stringify(payload)}\n\n`,
              );
            }

            if (Date.now() - lastHeartbeat >= HEARTBEAT_INTERVAL_MS) {
              send(": keep-alive\n\n");
              lastHeartbeat = Date.now();
            }
          } catch {
            // A transient database error should not expose details or crash the
            // dashboard. The stream retries on the next polling tick.
            send("event: stream-status\ndata: {\"connected\":false}\n\n");
          }

          await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
        }

        if (!closed) {
          closed = true;
          try {
            controller.close();
          } catch {
            // The browser may already have disconnected.
          }
        }
      })();
    },
    cancel() {
      closed = true;
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
