# رحّال | RAHHAL
**An intelligent Saudi travel companion**

> "لا نخطط لك الرحلة فقط ... نرافقك فيها"  
> "We don't just plan your trip... we accompany you on it."

---

## Testing RAHHAL with Expo Go

### Prerequisites
1. Install **[Expo Go](https://expo.dev/go)** on your iPhone or Android.
2. Make sure your phone is on the **same Wi-Fi network** as the development machine (for local testing).

### Install Dependencies
```bash
cd rahhal-expo
npm install
```

### Start the Development Server
```bash
npx expo start
```
or use the npm script:
```bash
npm start
```

### Open on Your Phone
- **iOS**: Open the Camera app and scan the QR code shown in the terminal.
- **Android**: Open Expo Go and tap **"Scan QR Code"**.

### Remote Team Testing (different networks)
```bash
npx expo start --tunnel
```
or:
```bash
npm run tunnel
```
This uses Expo's tunnel service so team members on any network can scan the QR code.

---

## Testing Checklist

Work through this flow to validate P0 features:

| Feature | Steps |
|---|---|
| **Discover** | Open app → Browse hero + cities + popular stops |
| **Personalization** | Tap "Plan" → Select goal, interests, hours, budget, group, pace, constraints → Generate |
| **Generation** | Watch AI simulation → Auto-navigates to Itinerary |
| **Itinerary** | Review stops → Expand "Why it fits" → Remove a stop → Start Trip |
| **Live Companion** | Map canvas + stop progress → Tap "Mark as Done" |
| **Smart Bell** | Tap "Simulate Smart Bell" → Review → Add / Skip |
| **Dynamic Adapt** | Tap "Simulate Disruption" → Review impact → Accept / Keep |
| **Language** | Tap language button in header → Full RTL Arabic ↔ LTR English |

---

## Project Structure

```
rahhal-expo/
├── app/
│   ├── _layout.tsx          # Root layout (fonts, safe areas, navigation shell)
│   ├── index.tsx            # Redirects to /discover
│   ├── generating.tsx       # AI generation simulation screen
│   └── (tabs)/
│       ├── _layout.tsx      # Tab bar + app header
│       ├── discover.tsx     # Discovery screen
│       ├── plan.tsx         # 7-step personalization flow
│       ├── itinerary.tsx    # Generated itinerary with stop cards
│       └── companion.tsx    # Live companion + Smart Bell + Dynamic Adapt
├── components/
│   ├── RahhalLogo.tsx       # SVG brand mark
│   └── ui.tsx               # Shared: RahhalText, RahhalButton, Chip, etc.
├── constants/
│   └── tokens.ts            # Design tokens: colors, spacing, typography, radii
├── data/
│   └── mockData.ts          # Bilingual mock stops, cities, bell & adapt events
├── localization/
│   ├── ar.ts                # Arabic strings
│   ├── en.ts                # English strings
│   └── index.ts             # useTranslation hook
├── store/
│   └── useAppStore.ts       # Zustand global state
├── types/
│   └── index.ts             # TypeScript interfaces
└── assets/
    └── branding/
        └── logo.jpg         # Generated brand mark
```

---

## Mocked Integrations

| Integration | Status |
|---|---|
| Gemini API | ✅ Simulated locally (step-by-step generation) |
| Maps / Route | ✅ Simulated (mock SVG canvas) |
| Geolocation | ✅ Simulated (mock coordinates) |
| Smart Bell | ✅ Simulated (tap "Simulate Smart Bell") |
| Dynamic Adapt | ✅ Simulated (tap "Simulate Disruption") |
| Tourism data | ✅ Mock bilingual data |

**No API keys are required to run the app.**

---

## Known Expo Go Limitations

- **Custom fonts**: Loaded via `expo-font` — may take a moment on first launch.
- **Maps**: Real map SDK requires native build (Xcode/Android Studio). We use a mock canvas instead.
- **RTL layout**: React Native's `I18nManager.forceRTL()` may require an app reload after the first language switch.
- **Haptics**: Not implemented in this version.

---

## Future Distribution (EAS Preview)

For persistent team testing without requiring the developer's machine to be online:

```bash
npm install -g eas-cli
eas login
eas build --platform all --profile preview
```

This creates a shareable `.apk`/`.ipa` that any team member can install directly, without Expo Go.

See [EAS Build docs](https://docs.expo.dev/build/introduction/) for setup.

---

## Brand

**Logo**: Geometric dune waves + route path mark — located at `assets/branding/logo.jpg` and rendered as SVG via `components/RahhalLogo.tsx`.

**Brand taglines:**
- Core: "لا نخطط لك الرحلة فقط ... نرافقك فيها"
- Smart Bell: "ما راح أخليك تفوّت تجربة مناسبة لك"
- Dynamic Adapt: "لا نغير هدف رحلتك ... نغيّر الطريق إليه"
