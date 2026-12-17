export const COMMISSION_BPS = 1000; // 10.00%
export function calculateTotals(amountMinor: number) {
  if (!Number.isSafeInteger(amountMinor) || amountMinor < 100 || amountMinor > 100_000_000) {
    throw new Error("Сумма должна быть от 1 до 1 000 000 RUB.");
  }
  const commissionMinor = Math.round(amountMinor * COMMISSION_BPS / 10_000);
  return { amountMinor, commissionMinor, totalMinor: amountMinor + commissionMinor };
}
export function formatRub(minor: number) {
  return new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB" }).format(minor / 100);
}
