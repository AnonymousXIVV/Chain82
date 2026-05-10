# SecurePay — Crypto Checkout

A card-native checkout system where buyers pay with Visa, Mastercard, Apple Pay, or Google Pay. Under the hood, MoonPay purchases cryptocurrency in real-time and deposits it directly into a pre-configured platform wallet. Zero crypto terminology is visible to the buyer.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)
- Payment gateway: MoonPay (`@moonpay/moonpay-node` server-side URL signing)

## Where things live

- `artifacts/crypto-checkout/src/pages/home.tsx` — checkout UI (email, amount, iframe modal flow)
- `artifacts/api-server/src/routes/moonpay.ts` — URL signing + Platform session endpoints
- `artifacts/api-server/src/routes/config.ts` — wallet address configuration (ETH, BTC, USDT, BNB)
- `lib/api-spec/openapi.yaml` — API contract (source of truth)
- `lib/db/src/schema/transactions.ts` — DB schema

## Architecture decisions

- **MoonPay widget via signed iframe**: Backend signs the widget URL using HMAC-SHA256 (`@moonpay/moonpay-node`). Frontend loads the signed URL in a full-screen iframe modal. No crypto visible to buyer.
- **PostMessage events**: The iframe emits `moonpaySdk: true` events for `TRANSACTION_CREATED`, `PURCHASE_COMPLETED`, and `CLOSE`. The parent page listens and updates UI state accordingly.
- **Contract-first API**: All endpoints are defined in `lib/api-spec/openapi.yaml` first, then Orval generates React Query mutation hooks. No hand-rolled fetch calls in the frontend.
- **Wallet config server-side**: Wallet addresses are never exposed to the frontend directly. The backend selects the right wallet and embeds it in the signed URL.
- **`@moonpay/platform` ready**: The `POST /api/moonpay/session` endpoint is already wired to `api.moonpay.com/platform/v1/sessions` for when the headless Platform SDK access is granted.

## Product

Users land on a Stripe-style checkout page:
1. Enter email (for receipt) and dollar amount (or use a preset)
2. Click "Pay securely" — backend signs a MoonPay widget URL
3. A modal opens with MoonPay's card/Apple Pay/Google Pay form (fully handled by MoonPay)
4. On completion, a success screen shows with a transaction reference number
5. All transactions are recorded in PostgreSQL

## User preferences

- No crypto terminology visible to buyers
- Clean white/violet theme (primary: `#7c3aed`)
- Buyer experience must feel like a normal payment page (Stripe-like)

## Gotchas

- **`@moonpay/platform` is private**: The headless Platform SDK is not on public npm. The current integration uses the public widget iframe approach, which is fully functional for real payments. The session endpoint is ready for when Platform SDK access is granted.
- **VITE_ prefix on backend**: `process.env.VITE_MOONPAY_API_KEY` works fine in Node.js — the VITE_ prefix is Vite's convention for client injection, not a restriction.
- Run `pnpm --filter @workspace/api-spec run codegen` after any OpenAPI spec change before running typechecks.
- Wallet addresses are hardcoded in `config.ts`. Update them before going live.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
