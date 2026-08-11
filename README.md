# RAHHAL

RAHHAL is a bilingual Saudi travel companion built with Expo, React Native, Express, Prisma, SQLite, and Gemini.

The app generates personalized Saudi itineraries, saves trips in a local database, suggests nearby context-aware stops with Smart Bell, and supports Dynamic Adapt itinerary replacement proposals.

## Features

- Expo Go compatible mobile app
- Arabic and English UI support
- Personalized itinerary generation
- Gemini structured-output planning on the backend
- Safe fallback planner when Gemini is unavailable
- SQLite database with seeded Saudi tourism places
- Trip persistence with Prisma
- Smart Bell contextual suggestions
- Dynamic Adapt non-destructive replanning

## Project Structure

```text
Rahhal-main/
  app/                 Expo Router screens
  components/          React Native UI components
  data/                Demo-safe frontend mock data
  services/            Frontend API client
  store/               Zustand app state
  types/               Frontend TypeScript models
  backend/
    src/
      routes/          Express API routes
      services/        Gemini, itinerary, Smart Bell, Dynamic Adapt
      schemas/         Request and Gemini output validation
      database/        Prisma client and seed data
    prisma/
      schema.prisma
      migrations/
      seed.ts
```

## Requirements

- Node.js 20 or newer
- npm
- Expo Go app on your phone

## Environment Setup

Create a frontend `.env` file in the project root:

```bash
EXPO_PUBLIC_API_URL=http://YOUR_COMPUTER_LAN_IP:4000/api/v1
```

For Android emulator you can often use:

```bash
EXPO_PUBLIC_API_URL=http://10.0.2.2:4000/api/v1
```

Create a backend `backend/.env` file:

```bash
PORT=4000
DATABASE_URL="file:./dev.db"
GEMINI_API_KEY=your_gemini_key_here
GEMINI_MODEL=gemini-flash-latest
```

Do not put `GEMINI_API_KEY` in any `EXPO_PUBLIC_*` variable. Expo public variables are bundled into the mobile app.

## Backend Setup

```bash
cd backend
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

The backend runs at:

```text
http://localhost:4000
```

Health check:

```text
http://localhost:4000/health
```

## Frontend Setup

In another terminal:

```bash
npm install
npm start
```

## Run On A Phone With Expo Go

1. Connect your phone and computer to the same Wi-Fi network.
2. Find your computer LAN IP address.
3. Set root `.env` to:

```bash
EXPO_PUBLIC_API_URL=http://YOUR_COMPUTER_LAN_IP:4000/api/v1
```

4. Start the backend:

```bash
cd backend
npm run dev
```

5. Start Expo from the project root:

```bash
npm start -- --host lan
```

6. Scan the QR code with Expo Go.

If the phone cannot reach the backend, allow Node.js through Windows Firewall and confirm this URL works from the computer:

```text
http://YOUR_COMPUTER_LAN_IP:4000/health
```

## Useful Commands

From the project root:

```bash
npm run backend:dev
npm run backend:db:migrate
npm run backend:db:seed
npm run backend:test
npx tsc --noEmit
```

From `backend/`:

```bash
npm run dev
npm run build
npm test
npm run db:migrate
npm run db:seed
```

## Gemini Integration

The backend uses Gemini structured output for itinerary planning.

Gemini receives traveler preferences and candidate places from SQLite, then returns JSON containing stop IDs, order, timing, duration, estimated cost, and bilingual reasons. The backend validates this JSON before saving it.

If Gemini is not configured or the request fails, the backend falls back to a deterministic database-backed planner so the app can still run.

Current default model:

```text
gemini-flash-latest
```

## Core API

```text
POST   /api/v1/itineraries/generate
GET    /api/v1/places
GET    /api/v1/places/:id
GET    /api/v1/trips/:id
PATCH  /api/v1/trips/:id
DELETE /api/v1/trips/:id
PATCH  /api/v1/trips/:id/stops/:stopId
DELETE /api/v1/trips/:id/stops/:stopId
POST   /api/v1/trips/:id/stops/:stopId/replace
POST   /api/v1/trips/:id/context
POST   /api/v1/trips/:id/replan
POST   /api/v1/trips/:id/replan/confirm
```

Pace rules:

```text
relaxed   -> 2 to 3 stops
balanced  -> 4 to 5 stops
intensive -> 6 to 8 stops
```

## Safety Notes

- `.env` files are ignored by Git.
- SQLite local database files are ignored by Git.
- `node_modules` is ignored by Git.
- Gemini keys must stay only on the backend.
