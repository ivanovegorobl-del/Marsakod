import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { calculateTotals } from "@/lib/money";
import { createCheckout } from "@/lib/payments/provider";
import { assertSameOrigin, jsonError } from "@/lib/http";

const schema = z.object({
  gameSlug: z.string().min(1).max(80),
  accountIdentifier: z.string().trim().min(2).max(120),
  amountRub: z.number().int().min(1).max(1_000_000)
});

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return jsonError("Проверьте игру, аккаунт и сумму.");
    const game = await prisma.game.findFirst({ where: { slug: parsed.data.gameSlug, enabled: true } });
    if (!game) return jsonError("Выбранное направление сейчас недоступно.", 404);
    const totals = calculateTotals(parsed.data.amountRub * 100);
    const session = await getSession();

    const order = await prisma.order.create({
      data: {
        publicId: `GP-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
        userId: session?.id ?? null,
        gameId: game.id,
        accountIdentifier: parsed.data.accountIdentifier,
        ...totals
      }
    });

    try {
      const checkout = await createCheckout({
        orderId: order.id, amountMinor: order.totalMinor,
        currency: order.currency, description: `GAMEPAY ${game.name} ${order.publicId}`
      });
      await prisma.$transaction([
        prisma.order.update({
          where: { id: order.id },
          data: { providerReference: checkout.providerReference, checkoutUrl: checkout.checkoutUrl }
        }),
        prisma.payment.create({
          data: { orderId: order.id, provider: checkout.provider, status: "CREATED" }
        })
      ]);
      return NextResponse.json({
        order: { id: order.publicId, status: order.status },
        checkoutUrl: checkout.checkoutUrl,
        mode: process.env.PAYMENT_MODE ?? "mock",
        message: "Заказ создан. Деморежим не принимает оплату."
      }, { status: 201 });
    } catch (error) {
      await prisma.order.update({ where: { id: order.id }, data: { status: "FAILED" } });
      throw error;
    }
  } catch (error) {
    if (error instanceof Error && error.message === "FORBIDDEN") return jsonError("Запрос отклонён.", 403);
    return jsonError(error instanceof Error ? error.message : "Не удалось создать заказ.", 400);
  }
}

export async function GET() {
  const session = await getSession();
  if (!session) return jsonError("Войдите, чтобы просматривать историю заказов.", 401);
  const orders = await prisma.order.findMany({
    where: { userId: session.id },
    include: { game: { select: { name: true, emoji: true } } },
    orderBy: { createdAt: "desc" }, take: 50
  });
  return NextResponse.json({ orders });
}
