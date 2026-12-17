import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
export async function GET() {
  const games = await prisma.game.findMany({
    where: { enabled: true }, orderBy: { name: "asc" },
    select: { id: true, slug: true, name: true, category: true, emoji: true, description: true }
  });
  return NextResponse.json({ games });
}
