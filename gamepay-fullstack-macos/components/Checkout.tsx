"use client";
import { useState } from "react";

const choices = [
  ["steam","Steam"],["playstation","PlayStation"],["xbox","Xbox"],["roblox","Roblox"],
  ["genshin-impact","Genshin Impact"],["pubg-mobile","PUBG Mobile"],["valorant","Valorant"],
  ["discord-nitro","Discord Nitro"],["fortnite","Fortnite"],["twitch","Twitch"],["spotify","Spotify"]
];
const rub=(n:number)=>(n/100).toLocaleString("ru-RU")+" ₽";

export default function Checkout() {
  const [game,setGame]=useState("steam");
  const [account,setAccount]=useState("");
  const [amount,setAmount]=useState("1000");
  const [message,setMessage]=useState("");
  const [busy,setBusy]=useState(false);
  const cents=Math.max(0,Math.min(100000000,Math.round(Number(amount||0)*100)));
  const fee=Math.round(cents*.1);
  async function submit(e:React.FormEvent) {
    e.preventDefault(); setMessage(""); setBusy(true);
    try {
      const response=await fetch("/api/orders",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({gameSlug:game,accountIdentifier:account,amountRub:Number(amount)})});
      const data=await response.json();
      if(!response.ok) throw new Error(data.error||"Не удалось создать заказ");
      setMessage(`Заказ ${data.order.id} создан. ${data.message}`);
    } catch(err) { setMessage(err instanceof Error?err.message:"Ошибка"); }
    finally { setBusy(false); }
  }
  return <section className="checkout-section" id="checkout">
    <div><label>ОФОРМЛЕНИЕ ЗАКАЗА</label><h2>Рассчитай платёж</h2><p>Создание заказа пока работает в демонстрационном режиме без списания средств.</p></div>
    <form className="checkout-layout" onSubmit={submit}>
      <div className="checkout-fields">
        <label>Игровой сервис</label>
        <select value={game} onChange={e=>setGame(e.target.value)}>{choices.map(([v,n])=><option value={v} key={v}>{n}</option>)}</select>
        <label>Логин или ID аккаунта</label>
        <input required minLength={2} maxLength={120} value={account} onChange={e=>setAccount(e.target.value)} placeholder="Не вводите пароль от аккаунта"/>
        <label>Сумма пополнения, ₽</label>
        <input required type="number" min="1" max="1000000" step="1" value={amount} onChange={e=>setAmount(e.target.value)}/>
      </div>
      <div className="checkout-total"><small>ПРЕДВАРИТЕЛЬНЫЙ РАСЧЁТ</small><h3>{rub(cents+fee)}</h3>
        <p><span>Пополнение</span><b>{rub(cents)}</b></p><p><span>Комиссия 10%</span><b>{rub(fee)}</b></p>
        <button className="primary" disabled={busy}>{busy?"Создаём заказ…":"Создать заказ →"}</button>
        {message&&<div className="checkout-message">{message}</div>}
        <small>Демо-режим: заказ сохраняется в базе, но деньги не принимаются.</small>
      </div>
    </form>
  </section>;
}
