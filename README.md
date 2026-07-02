# Dikhr

Production-oriented Expo + TypeScript starter for a Dhikr, prayer times, Hijri date, Qibla, reminders, and multilingual Islamic utility app.

## What is implemented

- Expo Router app structure.
- Strict TypeScript configuration.
- Arabic, English, Turkish, Urdu, and Indonesian interface translations.
- Persistent language, theme, favorites, recently viewed items, counters, and reminder settings.
- Real location-based prayer-time calculations using astronomical equations.
- Hijri date through the platform `Intl` Islamic calendar.
- Qibla bearing and Makkah distance from user location.
- Expo notification permission handling and reminder scheduling.
- Dhikr search, categories, favorites, counters, recent tracking, and progress state.

## Required before production release

- Replace `assets/data/hisn-al-muslim.json` with the full Hisn Al-Muslim dataset.
- Add app icon, adaptive icon, splash screen, and any custom notification sounds.
- Install Node.js/npm, then run `npx expo install expo@^57.0.0 --fix`, `npm run typecheck`, `npm run lint`, and platform builds.
- Verify prayer calculation method with the exact jurisdiction/user preference required by your release market.
