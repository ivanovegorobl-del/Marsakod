import Link from "next/link";
import Checkout from "@/components/Checkout";
import { Gamepad2, ShieldCheck, Zap, Percent } from "lucide-react";

const games = [
  ["🎮","Steam","Платформа"],["🎯","PlayStation","Консоли"],["🟢","Xbox","Консоли"],
  ["🟥","Roblox","Игры"],["✨","Genshin Impact","Игры"],["⚡","Valorant","Игры"],
  ["🌌","Fortnite","Игры"],["💬","Discord Nitro","Подписки"],["🎵","Spotify","Подписки"]
];
export default function Home() {
  return <main>
    <header className="navbar"><Link href="/" className="logo"><Gamepad2/> GAME<span>PAY</span></Link>
      <nav><a href="#catalog">Каталог</a><a href="#how">Как это работает</a><a href="#fees">Комиссия</a></nav>
      <div className="nav-cta"><Link href="/login">Войти</Link><Link className="small-cta" href="/register">Создать аккаунт</Link></div>
    </header>
    <section className="hero">
      <div className="orb"/>
      <div className="hero-copy"><div className="eyebrow"><i/> Игровые платежи в одном месте</div>
        <h1>Твой игровой мир.<br/><em>Без границ.</em></h1>
        <p>Удобное оформление платежей для игровых аккаунтов и цифровых платформ. Сумма и комиссия известны до оформления заказа.</p>
        <div className="hero-actions"><a className="primary" href="#catalog">Выбрать сервис ↗</a><a className="secondary" href="#how">Как это работает</a></div>
        <div className="trust"><span><ShieldCheck/> Защита данных</span><span><Zap/> Понятный процесс</span><span><Percent/> Комиссия 10%</span></div>
      </div>
      <div className="hero-visual"><div className="payment-card"><div className="card-top"><span>GAMEPAY / CHECKOUT</span><b>● ● ●</b></div><small>Предварительный расчёт</small><strong>5 500 ₽</strong><div className="calc"><span>Пополнение</span><b>5 000 ₽</b></div><div className="calc"><span>Комиссия 10%</span><b>500 ₽</b></div><hr/><div className="card-foot"><i/> Сумма известна заранее</div></div><div className="float-chip">✦ Прозрачная комиссия</div></div>
    </section>
    <section className="section" id="catalog"><div className="section-head"><div><label>КАТАЛОГ</label><h2>Выбери свой сервис</h2><p>Каталог демонстрационных направлений. Доступность пополнения проверяется отдельно.</p></div><Link href="/register">Личный кабинет ↗</Link></div>
      <div className="games">{games.map(([emoji,name,category])=><a href="#fees" className="game" key={name}><span>{emoji}</span><div><b>{name}</b><small>{category}</small></div><i>↗</i></a>)}</div>
    </section>
    <section className="how" id="how"><label>ПРОСТОЙ ПРОЦЕСС</label><h2>Оплата в несколько шагов</h2><div className="steps"><article><b>01</b><h3>Выбери сервис</h3><p>Найди нужную игру или платформу в каталоге.</p></article><article><b>02</b><h3>Укажи данные</h3><p>Введи только необходимые данные аккаунта. Никогда не передавай пароль.</p></article><article><b>03</b><h3>Проверь сумму</h3><p>Увидь сумму пополнения, комиссию 10% и итоговую стоимость.</p></article></div></section>
    <Checkout />
    <section className="fees" id="fees"><div><label>ПРОЗРАЧНЫЙ РАСЧЁТ</label><h2>Никаких сюрпризов<br/>на последнем шаге.</h2><p>Комиссия сервиса — 10% от суммы заказа. Фактическая доступность услуг и окончательная стоимость подтверждаются до оплаты.</p><Link className="primary" href="/register">Создать аккаунт ↗</Link></div><div className="fee-box"><small>ПРИМЕР РАСЧЁТА</small><strong>1 100 ₽</strong><p><span>Пополнение</span><b>1 000 ₽</b></p><p><span>Комиссия 10%</span><b>100 ₽</b></p><hr/><p><span>Итого</span><b>1 100 ₽</b></p></div></section>
    <footer><Link href="/" className="logo"><Gamepad2/> GAME<span>PAY</span></Link><p>Демонстрационный проект. Реальные платежи и пополнения пока не подключены.</p><div><Link href="/login">Вход</Link><Link href="/register">Регистрация</Link><Link href="/admin">Администрирование</Link></div><small>© 2026 GAMEPAY</small></footer>
  </main>;
}
