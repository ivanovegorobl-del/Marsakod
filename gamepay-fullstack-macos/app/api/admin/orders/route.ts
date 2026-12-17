import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { safeError } from "@/lib/http";

export async function GET() {
  try {
    await requireAdmin();
    const orders = await prisma.order.findMany({
      include: { game: true, user: { select: { email: true } }, payment: true },
      orderBy: { createdAt: "desc" }, take: 100
    });
    return NextResponse.json({ orders });
  } catch (error) { return safeError(error); }
}
