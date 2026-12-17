import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

const COOKIE = "gamepay_session";
const secret = () => {
  const value = process.env.AUTH_SECRET;
  if (!value || value.length < 32) throw new Error("AUTH_SECRET must be at least 32 characters.");
  return new TextEncoder().encode(value);
};

export type SessionUser = { id: string; email: string; role: "USER" | "ADMIN"; name: string | null };

export async function createSession(user: SessionUser) {
  const token = await new SignJWT({ email: user.email, role: user.role, name: user.name })
    .setProtectedHeader({ alg: "HS256" }).setSubject(user.id)
    .setIssuedAt().setExpirationTime("7d").sign(secret());
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true, secure: process.env.NODE_ENV === "production",
    sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7
  });
}

export async function getSession(): Promise<SessionUser | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    if (!payload.sub || typeof payload.email !== "string" ||
        (payload.role !== "USER" && payload.role !== "ADMIN")) return null;
    return {
      id: payload.sub, email: payload.email, role: payload.role,
      name: typeof payload.name === "string" ? payload.name : null
    };
  } catch { return null; }
}

export async function requireUser() {
  const session = await getSession();
  if (!session) throw new Error("UNAUTHORIZED");
  return session;
}

export async function requireAdmin() {
  const session = await requireUser();
  if (session.role !== "ADMIN") throw new Error("FORBIDDEN");
  return session;
}

export async function destroySession() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export async function refreshUserSession(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return destroySession();
  await createSession({ id: user.id, email: user.email, role: user.role, name: user.name });
}
