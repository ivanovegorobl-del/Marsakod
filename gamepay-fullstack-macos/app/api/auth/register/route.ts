import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";
import { assertSameOrigin, jsonError } from "@/lib/http";

const schema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(10).max(72),
  name: z.string().trim().min(1).max(80).optional()
});

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return jsonError("Проверьте email, имя и пароль (не менее 10 символов).");
    const email = parsed.data.email.toLowerCase();
    if (await prisma.user.findUnique({ where: { email } })) return jsonError("Этот email уже зарегистрирован.", 409);
    const user = await prisma.user.create({
      data: { email, name: parsed.data.name, passwordHash: await bcrypt.hash(parsed.data.password, 12) }
    });
    await createSession({ id: user.id, email: user.email, role: user.role, name: user.name });
    return NextResponse.json({ user: { id: user.id, email: user.email, name: user.name } }, { status: 201 });
  } catch { return jsonError("Не удалось зарегистрироваться.", 500); }
}
