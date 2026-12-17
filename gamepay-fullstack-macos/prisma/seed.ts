import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
const prisma = new PrismaClient();
async function main() {
  const games = [
    ["steam","Steam","Платформа","🎮"],["playstation","PlayStation","Консоли","🎯"],
    ["xbox","Xbox","Консоли","🟢"],["roblox","Roblox","Игры","🟥"],
    ["genshin-impact","Genshin Impact","Игры","✨"],["pubg-mobile","PUBG Mobile","Игры","🎮"],
    ["valorant","Valorant","Игры","⚡"],["discord-nitro","Discord Nitro","Подписки","💬"],
    ["fortnite","Fortnite","Игры","🌌"],["twitch","Twitch","Подписки","📺"],["spotify","Spotify","Подписки","🎵"]
  ];
  for (const [slug,name,category,emoji] of games) {
    await prisma.game.upsert({ where:{slug}, update:{name,category,emoji}, create:{slug,name,category,emoji} });
  }
  const email = process.env.SEED_ADMIN_EMAIL;
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (email && password && password.length >= 14) {
    await prisma.user.upsert({
      where:{email:email.toLowerCase()},
      update:{role:"ADMIN"},
      create:{email:email.toLowerCase(),passwordHash:await bcrypt.hash(password,12),role:"ADMIN",name:"GAMEPAY Admin"}
    });
    console.log("Admin account seeded.");
  } else {
    console.log("Admin not created. Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD (14+ chars) before seeding.");
  }
}
main().finally(()=>prisma.$disconnect());
