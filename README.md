# RAHHAL | رحّال

**An Intelligent Saudi Travel Companion**

> "لا نخطط لك الرحلة فقط ... نرافقك فيها"  
> "We don't just plan your trip... we accompany you on it."

RAHHAL is a bilingual Arabic/English travel companion designed to help users plan personalized trips and accompany them throughout their journey.

The current version is a frontend prototype built with React Native, Expo, Expo Router, Zustand, and TypeScript.

---

## Running RAHHAL with Expo Go

### Prerequisites

1. Install **Expo Go** on your iPhone or Android device.
2. Install **Node.js** and npm on the development machine.
3. Make sure the project dependencies are installed.

> When using LAN mode, the phone and development machine should be connected to the same local network.  
> If they are on different networks, use Expo Tunnel mode instead.

### Install Dependencies

```bash
cd rahhal-expo
npm install
```

### Start the Development Server

```bash
npx expo start
```

or:

```bash
npm start
```

### Open on Your Phone

**iOS**
- Open the Camera app.
- Scan the QR code displayed by Expo.
- Open the project in Expo Go.

**Android**
- Open Expo Go.
- Tap **Scan QR Code**.
- Scan the QR code displayed by Expo.

---

## Testing Across Different Networks

The phone and development machine do **not** need to be connected to the same Wi-Fi when using Expo Tunnel.

Run:

```bash
npx expo start --tunnel
```

or:

```bash
npm run tunnel
```

Tunnel mode allows team members to open the development project from another network using Expo Go.

> The development machine and Expo server must remain running while testing through Expo Go.

---

## Testing Checklist

Use the following flow to validate the current prototype:

| Feature | Test |
|---|---|
| **Discover** | Open the app and browse destinations, cities, and popular stops |
| **Personalization** | Open Plan and select goals, interests, available time, budget, group, pace, and constraints |
| **Trip Generation** | Generate a personalized itinerary and verify the generation flow |
| **Dynamic Itinerary** | Test different trip durations and travel paces and verify that the generated number of stops changes appropriately |
| **Itinerary** | Review all generated stops, edit available stop options, remove stops, and start the trip |
| **Live Companion** | Review the simulated route, stop progress, map markers, and upcoming stops |
| **Language** | Switch between Arabic and English and verify RTL/LTR behavior |

---

## Project Structure

```text
rahhal-expo/
├── app/
│   ├── _layout.tsx
│   ├── index.tsx
│   ├── generating.tsx
│   └── (tabs)/
│       ├── _layout.tsx
│       ├── discover.tsx
│       ├── plan.tsx
│       ├── itinerary.tsx
│       └── companion.tsx
│
├── assets/
│   └── branding/
│
├── components/
│   ├── DesertEnvironment.tsx
│   ├── RahhalImage.tsx
│   ├── RahhalLogo.tsx
│   └── ui.tsx
│
├── constants/
│   └── tokens.ts
│
├── data/
│   └── mockData.ts
│
├── features/
│   ├── companion/
│   ├── itinerary/
│   └── personalization/
│
├── localization/
│   ├── ar.ts
│   ├── en.ts
│   └── index.ts
│
├── store/
│   └── useAppStore.ts
│
├── types/
│   └── index.ts
│
├── AGENTS.md
├── app.json
├── package.json
├── package-lock.json
└── tsconfig.json
```

The active application routes are managed through **Expo Router** inside the `app/` directory.

---

## Technology Stack

| Technology | Usage |
|---|---|
| **React Native** | Mobile application UI |
| **Expo** | Development and mobile runtime |
| **Expo Router** | File-based navigation |
| **TypeScript** | Type-safe application development |
| **Zustand** | Global application state |
| **React Native SVG** | Visual route and map simulation |

---

## Integration Status

RAHHAL currently uses local mock data and simulated integrations for prototype development.

Real integrations will be introduced progressively as the project moves toward production.

| Integration | Current Status |
|---|---|
| **AI / Gemini API** | Simulated locally — real AI integration planned |
| **Maps & Routing** | Simulated route/map experience — real maps and routing planned |
| **Geolocation** | Mock coordinates — device GPS integration planned |
| **Smart Bell** | Prototype / simulated — real integration coming soon |
| **Dynamic Adaptation** | Prototype / simulated — real-time adaptation planned |
| **Tourism Data** | Local bilingual mock dataset — real tourism data integration planned |

**No API keys are currently required to run the prototype.**

---

## Current Prototype Notes

### AI Trip Generation

Trip generation is currently performed locally using application logic and mock tourism data.

The prototype considers factors such as:

- Available trip time
- Travel pace
- Interests
- Goals
- Budget
- Travel group
- User constraints

The number of itinerary stops is generated dynamically based on the available time and selected travel pace.

### Maps & Routing

The current map experience is simulated locally.

It supports dynamic itinerary stop markers and route visualization without requiring an external map provider.

A real mapping and routing service can be integrated in a later development phase.

### Geolocation

The current prototype uses mock location coordinates.

Device GPS integration is planned for a future version.

### Smart Bell

Smart Bell is currently in the prototype stage.

The real integration is planned for an upcoming development phase.

### Dynamic Adaptation

Dynamic Adaptation is currently simulated for prototype testing.

Future versions are intended to react to real trip conditions and update the itinerary accordingly.

### Tourism Data

The current prototype uses local bilingual mock tourism data.

A production version can later connect to verified tourism data sources and backend services.

---

## Arabic & English Support

RAHHAL supports both:

- Arabic — RTL
- English — LTR

The interface, navigation, cards, actions, and itinerary experience are designed to adapt to the selected language direction.

---

## Expo Go Notes

Expo Go is currently used for development and prototype testing.

When using Expo Go:

- The development server must remain running.
- LAN mode normally requires the phone and computer to be reachable on the same local network.
- Tunnel mode allows testing from different networks.
- Some future native integrations may require a Development Build or standalone application instead of Expo Go.

---

## Future Distribution

For persistent team testing without requiring the developer's computer and Metro server to remain online, RAHHAL can later use an **EAS Preview Build**.

After EAS has been configured for the project:

```bash
npm install -g eas-cli
eas login
eas build --platform all --profile preview
```

This can provide installable test builds that do not depend on the local Expo development server.

---
## Brand

**RAHHAL | رحّال** combines Saudi-inspired visual identity with intelligent trip planning and live travel assistance.

### Brand Taglines

**Core**

لا نخطط لك الرحلة فقط ... نرافقك فيها

_We don't just plan your trip... we accompany you on it._

**Smart Bell**

ما راح أخليك تفوّت تجربة مناسبة لك

_Don't miss an experience that's right for you._

**Dynamic Adaptation**

لا نغير هدف رحلتك ... نغيّر الطريق إليه

_We don't change the goal of your journey... we change the way to reach it._
