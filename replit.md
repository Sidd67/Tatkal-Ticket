# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Tatkal Ticket Booking API + Expo mobile app.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: None (in-memory using arrays)
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Mobile**: Expo (React Native) with Expo Router

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server (in-memory, no DB)
│   │   └── src/
│   │       ├── data/       # trains.ts, bookings.ts (in-memory storage)
│   │       └── routes/     # trains.ts, bookings.ts, health.ts
│   └── mobile/             # Expo React Native app
│       ├── app/
│       │   ├── (tabs)/     # index.tsx (search), bookings.tsx (history)
│       │   ├── train/      # [trainNumber].tsx (detail + availability)
│       │   └── booking.tsx # Passenger form + booking
│       ├── components/     # TrainCard, BookingCard, BookingConfirmModal, SeatClassSelector
│       └── context/        # BookingContext.tsx
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema (unused)
└── scripts/                # Utility scripts
```

## API Endpoints

- `GET /api/trains` — list all trains
- `GET /api/trains/search?source=&destination=` — search by route
- `GET /api/trains/:trainNumber/availability` — seat availability
- `POST /api/bookings` — book a Tatkal ticket
- `GET /api/bookings` — list all bookings

## Mobile App Features

- Search trains by source & destination
- Browse all trains with seat class availability badges
- Train detail page with seat availability
- Booking form (name, age, gender, seat class)
- Booking confirmation modal with PNR
- Booking history tab with styled ticket cards

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API client and Zod schemas
