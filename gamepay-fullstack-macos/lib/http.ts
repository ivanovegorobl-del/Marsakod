import { NextResponse } from "next/server";
export function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}
export function safeError(error: unknown) {
  if (error instanceof Error && error.message === "UNAUTHORIZED") return jsonError("Требуется вход.", 401);
  if (error instanceof Error && error.message === "FORBIDDEN") return jsonError("Недостаточно прав.", 403);
  return jsonError("Не удалось выполнить запрос.", 500);
}
export function assertSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return;
  const expected = process.env.APP_URL;
  if (expected && new URL(origin).origin !== new URL(expected).origin) throw new Error("FORBIDDEN");
}
