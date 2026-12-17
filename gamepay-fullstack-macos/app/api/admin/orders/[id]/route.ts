import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { assertSameOrigin, safeError, jsonError } from "@/lib/http";

const schema = z.object({ status: z.enum(["PAID", "FAILED", "CANCELLED", "REFUNDED"]) });
export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    const admin = await requireAdmin();
    const { id } = await context.params;
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return jsonError("Недопустимый статус.");
    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) return jsonError("Заказ не найден.", 404);
    // Never mark an order PAID manually in production without verified provider evidence.
    if (parsed.data.status === "PAID") return jsonError("Статус PAID устанавливается только проверенным webhook.", 403);
    await prisma.$transaction([
      prisma.order.update({ where: { id }, data: { status: parsed.data.status } }),
      prisma.auditLog.create({ data: { actorId: admin.id, action: "ORDER_STATUS_CHANGED", target: id, metadata: { status: parsed.data.status } } })
    ]);
    return NextResponse.json({ ok: true });
  } catch (error) { return safeError(error); }
}
