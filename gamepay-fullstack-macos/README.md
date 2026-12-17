# GAMEPAY — full-stack starter

Next.js + TypeScript + PostgreSQL + Prisma. Includes account registration/login, signed HTTP-only sessions, order creation, 10% fee calculation, customer order history, admin reporting, audit records for admin order changes, and a signed-webhook integration boundary.

## Important payment limitation

This project runs in `PAYMENT_MODE=mock`. It does **not** accept money or top up any game account. No real provider credentials or provider API are included. Before real payments, choose a provider that explicitly supports your legal entity, customer geography, currencies and intended digital-goods business. Implement its hosted-checkout API and verify its actual webhook signature and event schema in `lib/payments/provider.ts` and `app/api/webhooks/payment/route.ts`. Do not trust browser redirects as proof of payment. Keep fulfillment disabled until verified provider events are received.

## Requirements

- macOS on Apple Silicon (M2 supported)
- Node.js 20.9+
- Docker Desktop (or a reachable PostgreSQL instance)

## Setup

```bash
cp .env.example .env
```

Edit `.env` and set a random `AUTH_SECRET` (32+ characters), then start PostgreSQL:

```bash
docker compose up -d
npm install
npx prisma generate
npx prisma migrate dev --name init
```

Seed catalog and optional admin. Set credentials only in your shell; do not commit them:

```bash
export SEED_ADMIN_EMAIL="admin@your-domain.example"
export SEED_ADMIN_PASSWORD="a-long-unique-password-14chars"
npm run db:seed
```

Run the site:

```bash
npm run dev
```

Open http://localhost:3000.

## Routes

- `/` — storefront and 10% calculator
- `/register`, `/login` — customer auth
- `/account` — customer order history
- `/admin` — admin overview and order list
- `GET /api/games`
- `POST /api/orders`, `GET /api/orders`
- `POST /api/auth/register`, `/api/auth/login`, `/api/auth/logout`
- `GET /api/admin/overview`, `GET /api/admin/orders`
- `POST /api/webhooks/payment` — internal normalized webhook contract

## Security and production checklist

This is a starter, not a certified payment platform. Before production:
1. Add rate limiting (login, registration, order creation and webhooks), bot protection and monitoring.
2. Add email verification, password reset, account lockout and MFA for administrators.
3. Add provider-specific webhook verification, event replay/idempotency storage, amount/currency/reference matching and reconciliation.
4. Add fulfillment adapters only for permitted services and authorized suppliers; validate region, account identifiers and provider terms.
5. Never collect game passwords, card numbers, CVV, one-time codes or recovery codes. Use hosted payment pages/tokenization from a compliant provider.
6. Add legal pages, consent, privacy retention/deletion, refund/chargeback handling, tax/accounting and KYC/AML controls as applicable.
7. Deploy behind HTTPS, configure secure secrets, backups, database migrations, alerts and a tested incident response process.
8. Add automated tests and independent security review.
9. Do not expose admin registration publicly. Promote the initial admin through the protected seed process only.
10. A successful return URL is not payment confirmation. Only verified provider-side events can mark an order paid.

The current admin API intentionally refuses manual `PAID` status changes. Real provider selection and merchant onboarding are required before enabling live checkout.
