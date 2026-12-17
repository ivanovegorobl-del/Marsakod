 "use client";
import { useEffect, useState } from "react";
import Link from "next/link";
type Order = { publicId: string; status: string; totalMinor: number; createdAt: string; game: { name: string; emoji: string } };
export default function AccountPage() {
  const [user, setUser] = useState<{email:string}|null>(null); const [orders, setOrders] = useState<Order[]>([]);
  useEffect(() => { fetch("/api/me").then(r=>r.json()).then(d=>{ if (!d.user) location.href="/login"; else setUser(d.user); });
    fetch("/api/orders").then(r=>r.json()).then(d=>setOrders(d.orders ?? [])); }, []);
  async function logout() { await fetch("/api/auth/logout", { method:"POST" }); location.href="/"; }
  return <main className="dashboard"><header><Link className="logo" href="/">GAME<span>PAY</span></Link><button onClick={logout}>Выйти</button></header>
    <h1>Личный кабинет</h1><p>{user?.email}</p><section className="dash-panel"><h2>История заказов</h2>
    {orders.length ? orders.map(o=><div className="order-row" key={o.publicId}><span>{o.game.emoji} {o.game.name}<small>{o.publicId}</small></span><strong>{(o.totalMinor/100).toLocaleString("ru-RU")} ₽</strong><span>{o.status}</span></div>) : <p>Пока нет заказов.</p>}
    </section><Link className="primary-btn" href="/#catalog">Перейти в каталог</Link></main>;
}
