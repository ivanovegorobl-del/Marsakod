 "use client";
import { useState } from "react";
import Link from "next/link";
export default function LoginPage() {
  const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [error, setError] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError("");
    const r = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
    const data = await r.json();
    if (!r.ok) return setError(data.error ?? "Ошибка входа");
    location.href = data.user.role === "ADMIN" ? "/admin" : "/account";
  }
  return <main className="auth-page"><form className="auth-card" onSubmit={submit}>
    <h1>Вход в GAMEPAY</h1><p>Войдите в личный кабинет</p>
    <label>Email</label><input type="email" required value={email} onChange={e=>setEmail(e.target.value)} />
    <label>Пароль</label><input type="password" required value={password} onChange={e=>setPassword(e.target.value)} />
    {error && <p className="error">{error}</p>}<button className="pay-button">Войти</button>
    <Link href="/register">Создать аккаунт</Link>
  </form></main>;
}
