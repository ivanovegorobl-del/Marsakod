import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { safeError } from "@/lib/http";

export async function GET() {
  try {
    await requireAdmin();
    const [users, orders, pending, paid] = await Promise.all([
      prisma.user.count(),
      prisma.order.count(),
      prisma.order.count({ where: { status: "PENDING" } }),
      prisma.order.aggregate({ where: { status: "PAID" }, _sum: { totalMinor: true, commissionMinor: true } })
    ]);
    return NextResponse.json({
      users, orders, pending,
      paidVolumeMinor: paid._sum.totalMinor ?? 0,
      commissionRevenueMinor: paid._sum.commissionMinor ?? 0
    });
  } catch (error) { return safeError(error); }
}
