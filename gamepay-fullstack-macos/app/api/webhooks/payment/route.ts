import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyWebhook } from "@/lib/payments/webhook";

/**
 * Generic webhook contract for the adapter:
 * { eventId, orderId, providerPaymentId, status: "succeeded" | "failed" }
 * A real provider adapter must map its verified event into this internal shape.
 */
export async function POST(request: Request) {
  const raw = await request.text();
  if (!verifyWebhook(raw, request.headers.get("x-gamepay-signature"))) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }
  let event: { eventId?: string; orderId?: string; providerPaymentId?: string; status?: string };
  try { event = JSON.parse(raw); } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (!event.eventId || !event.orderId || !event.providerPaymentId ||
      !["succeeded", "failed"].includes(event.status ?? "")) {
    return NextResponse.json({ error: "Invalid event" }, { status: 400 });
  }

  const order = await prisma.order.findUnique({ where: { id: event.orderId } });
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

  // Idempotent: a completed order is not processed again.
  if (order.status === "PAID" || order.status === "FAILED") {
    return NextResponse.json({ received: true });
  }

  const success = event.status === "succeeded";
  await prisma.$transaction([
    prisma.order.update({
      where: { id: order.id },
      data: { status: success ? "PAID" : "FAILED" }
    }),
    prisma.payment.upsert({
      where: { orderId: order.id },
      create: {
        orderId: order.id, provider: process.env.PAYMENT_PROVIDER ?? "configured-provider",
        providerPaymentId: event.providerPaymentId,
        status: success ? "SUCCEEDED" : "FAILED",
        rawEvent: { eventId: event.eventId }
      },
      update: {
        providerPaymentId: event.providerPaymentId,
        status: success ? "SUCCEEDED" : "FAILED",
        rawEvent: { eventId: event.eventId }
      }
    })
  ]);
  return NextResponse.json({ received: true });
}
