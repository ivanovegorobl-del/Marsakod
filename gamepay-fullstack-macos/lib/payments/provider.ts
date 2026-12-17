export type CreateCheckoutInput = {
  orderId: string; amountMinor: number; currency: string; description: string;
};
export type CheckoutResult = { provider: string; providerReference: string; checkoutUrl: string | null };

/**
 * Payment adapter boundary.
 * Mock mode deliberately does not collect money.
 * Implement a provider only after confirming its availability, merchant eligibility,
 * legal terms and webhook signature scheme for the target countries.
 */
export async function createCheckout(input: CreateCheckoutInput): Promise<CheckoutResult> {
  const mode = process.env.PAYMENT_MODE ?? "mock";
  if (mode !== "mock") {
    throw new Error("Платёжный провайдер не настроен. Подключите проверенный адаптер.");
  }
  return {
    provider: "mock",
    providerReference: `mock_${input.orderId}`,
    checkoutUrl: null
  };
}
