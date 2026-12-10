import { NextResponse } from "next/server";
import { prisma } from "@paidpedia/database";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ invoice: string }> },
) {
  const { invoice } = await context.params;
  const normalizedInvoice = invoice.trim();

  if (!normalizedInvoice || normalizedInvoice.length > 100) {
    return NextResponse.json(
      { error: "Invoice tidak valid." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const order = await prisma.order.findUnique({
      where: { invoice: normalizedInvoice },
      select: {
        status: true,
        payment: { select: { status: true } },
      },
    });

    if (!order) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan." },
        { status: 404, headers: { "Cache-Control": "no-store" } },
      );
    }

    // Only return state required by the live status indicator.
    // Do not expose customer details, item data, totals, or payment references.
    return NextResponse.json(
      {
        orderStatus: String(order.status).toUpperCase(),
        paymentStatus: String(order.payment?.status ?? "PENDING").toUpperCase(),
      },
      { headers: { "Cache-Control": "no-store, max-age=0" } },
    );
  } catch (error) {
    console.error("Order status poll failed:", error);
    return NextResponse.json(
      { error: "Status pesanan belum dapat diperiksa." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
