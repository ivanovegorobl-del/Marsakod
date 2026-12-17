 "use client";
import { useEffect, useState } from "react";
type Stats = { users:number; orders:number; pending:number; paidVolumeMinor:number; commissionRevenueMinor:number };
type Order = { id:string; publicId:string; status:string; totalMinor:number; createdAt:string; game:{name:string}; user:{email:string}|null };
const rub=(n:number)=>(n/100).toLocaleString("ru-RU")+" ₽";
export default function AdminPage() {
  const [stats,setStats]=useState<Stats|null>(null); const [orders,setOrders]=useState<Order[]>([]); const [error,setError]=useState("");
  async function load() {
    const [a,b]=await Promise.all([fetch("/api/admin/overview"),fetch("/api/admin/orders")]);
    if (!a.ok || !b.ok) { setError("Доступ только для администратора. Войдите под администраторской учётной записью."); return; }
    setStats(await a.json()); setOrders((await b.json()).orders);
  }
  useEffect(()=>{load()},[]);
  async function cancel(id:string) {
    await fetch(`/api/admin/orders/${id}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({status:"CANCELLED"})});
    load();
  }
  return <main className="dashboard"><h1>GAMEPAY / Администрирование</h1>{error && <p className="error">{error}</p>}
    {stats && <div className="stats-grid">{[
      ["Пользователи",stats.users],["Все заказы",stats.orders],["Ожидают оплаты",stats.pending],
      ["Оборот оплаченных",rub(stats.paidVolumeMinor)],["Комиссия",rub(stats.commissionRevenueMinor)]
    ].map(([k,v])=><div className="stat-card" key={String(k)}><span>{k}</span><strong>{v}</strong></div>)}</div>}
    <section className="dash-panel"><h2>Последние заказы</h2>{orders.map(o=><div className="order-row" key={o.id}>
      <span>{o.publicId}<small>{o.game.name} · {o.user?.email ?? "Гость"}</small></span><strong>{rub(o.totalMinor)}</strong><span>{o.status}</span>
      {o.status==="PENDING" && <button onClick={()=>cancel(o.id)}>Отменить</button>}
    </div>)}</section>
  </main>;
}
