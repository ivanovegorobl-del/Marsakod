 "use client";
import { useState } from "react";
import Link from "next/link";
export default function RegisterPage() {
  const [email, setEmail] = useState(""); const [name, setName] = useState("");
  const [password, setPassword] = useState(""); const [error, setError] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError("");
    const r = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, name, password }) });
    const data = await r.json();
    if (!r.ok) return setError(data.error ?? "Ошибка регистрации");
    location.href = "/account";
  }
  return <main className="auth-page"><form className="auth-card" onSubmit={submit}>
    <h1>Создать аккаунт</h1><p>Регистрация GAMEPAY</p>
    <label>Имя</label><input value={name} onChange={e=>setName(e.target.value)} />
    <label>Email</label><input type="email" required value={email} onChange={e=>setEmail(e.target.value)} />
    <label>Пароль (от 10 символов)</label><input type="password" minLength={10} required value={password} onChange={e=>setPassword(e.target.value)} />
    {error && <p className="error">{error}</p>}<button className="pay-button">Зарегистрироваться</button>
    <Link href="/login">Уже есть аккаунт? Войти</Link>
  </form></main>;
}
