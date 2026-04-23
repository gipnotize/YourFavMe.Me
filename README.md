# Steam Trade Bot MVP (Aim -> Steam)

MVP scaffold for a Steam trading bot flow inspired by typical "buy on external platform, rotate in Steam" logic.

## What is included

- TypeScript project setup
- PostgreSQL schema for opportunities/trades/offers/audit trail
- Redis + BullMQ queues
- Scan worker (mock market feed)
- Execution worker (risk checks + state transitions)
- Steam worker (login, incoming offer match, accept + confirmation path)
- Telegram notifications (optional)

## Quick start

1. Copy environment file:

```bash
cp .env.example .env
```

2. Start local services:

```bash
docker compose up -d
```

3. Apply DB schema (example with psql):

```bash
psql "postgres://steam_bot:steam_bot@localhost:5432/steam_bot" -f db/schema.sql
```

4. Install deps and run:

```bash
npm install
npm run dev
```

## Scripts

- `npm run dev` - run in development mode with tsx
- `npm run build` - compile TypeScript
- `npm run start` - run compiled build
- `npm run lint` - ESLint over `src/**/*.ts`
- `npm run check` - lint + build

## Notes

- `DRY_RUN=true` by default: no real Steam actions are executed.
- Replace mock scanner logic in `src/services/priceScanner.ts` with real Aim/Steam market data adapters.
- Add strict partner whitelist checks before accepting offers in production.
