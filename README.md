# MoveMate

Moving house, minus the chaos.

MoveMate is a moving house planner. Tell it your move date, home size, distance and how many people are moving — plus what needs extra care (fragile items, heavy furniture, pets, plants, a vehicle) — and it builds a week by week packing plan, estimates your boxes room by room with proper labels, and lays the whole move out as a task timeline that ends with everyone sleeping in the new home on night one.

Built by Aryanmouli Cherupalli.

> General planning information only. MoveMate is a planning helper, not a moving company, and timings and box counts are estimates for your own planning.

## Who it helps

- Anyone facing a move and a blank wall of cardboard, who wants the thinking done in the right order.
- Families moving with pets, plants, fragile collections or heavy furniture, whose move needs more than a generic checklist.
- Renters and first-time movers who keep underestimating the box count — MoveMate does the maths room by room.

## Features

- **Countdown home** — a typographic hero with a huge days-left number on a warm amber gradient, the move facts as a strip, and a segmented sealing bar that fills as boxes get packed. Under it: the phase you are in now with its next tasks, a room by room packing strip, and your still-open boxes. Pull to refresh re-runs the plan while the box in the header seals itself with tape.
- **Plan my move** — move date (with quick chips), home size, distance and people steppers, and five care toggles. Results are labelled LIVE AI when the hosted service answers and DEMO when the on-device demo generator answers. Applying a plan builds the task timeline and the full box inventory in one tap.
- **The box wall** — every box is a packing box card with a tape stripe: room label ("KITCHEN 3 of 5"), contents, a FRAGILE stamp when needed, and a packed check. Add your own boxes room by room; labels renumber themselves. Tap any box for a full-screen takeover: big label, editable contents, fragile switch, seal/open, remove.
- **The timeline** — plan tasks hang off a vertical tape line, grouped by phase (Sort and Book, Pack the Easy Stuff, Room by Room, Final Week and Moving Day), each phase with its own progress. Check tasks off, or add your own.
- **Accounts** — Welcome gate with Continue with Google, Create account (name, email, password, confirm password), Log in with Forgot password, or Continue without an account. Signed in users stay signed in; guest mode is per visit only. Profile editor with picture, display name, password reset and sign out.
- **History** — built plans are saved in Settings for one tap reuse, with a clear history control. A seeded demo move (2 bed, moving in 12 days, 18 boxes, 55 percent packed) is clearly labelled DEMO and clearable in Settings.
- **Responsive** — one codebase across phone, foldable and tablet widths, with the content column widening and the hero scaling up on larger screens.

## Design

The design lives in [DESIGN.md](DESIGN.md): the "moving day" identity (espresso ink #2B2118 + amber #D97706 on warm cream #FBF6EE, Plus Jakarta Sans display type, top phase stepper navigation, box-sealing refresh motif), tokens, responsive plan and the full screen inventory.

Figma: https://www.figma.com/design/z2kLZbdaBSa2qKqF2YDCYW

## How it works

- The plan client (`lib/ai.ts`) calls the Java backend's `POST /api/plan` (Spring Boot, `backend/`). When no backend answers, the on-device demo generator (`lib/demoPlan.ts`) builds the same shape of plan from fixed planning rules — box counts scale with home size, and each care toggle adds only its own conditional tasks and boxes — and the result is labelled DEMO. `aiMode` in `lib/config.ts` stays `demo` until a backend is hosted.
- All move data (move, plan, boxes, tasks, history) is stored on the device with AsyncStorage. Accounts use Firebase Auth + Firestore when a project is wired (see the TODO-MOVEMATE placeholders in `lib/firebase.ts` and `lib/firebase.native.ts`, owner-only rules in `firestore.rules`); until then the app runs in full local/guest mode and Settings says so plainly. The Gemini key, when a backend is hosted, lives server-side only and never appears in app code.

## How to run

### App (Android / iOS / web)

```bash
npm install
npm run start        # Expo dev server
npm run web          # web in the browser
npm run export:web   # static web build into dist/
npm run typecheck    # tsc --noEmit
npm run lint         # eslint app components lib
```

iOS runs via Expo Go or the live web app; there is no App Store publication. Android APK builds use the preview profile in `eas.json` or the GitHub Actions workflow in `.github/workflows/build-apk.yml`.

## Live web link

Live link coming soon (Vercel deploy is a publish step). The web build is produced with `npx expo export --platform web` and served from `dist` with clean URLs (see `vercel.json`).

## Tech stack

React Native + Expo (SDK 58) + TypeScript, one codebase for Android, iOS and web; expo-router; react-native-reanimated and gesture-handler; expo-blur, expo-linear-gradient, expo-haptics; Java Spring Boot backend for `POST /api/plan` (not yet hosted; the app runs its on-device demo generator); Firebase Authentication and Firestore (when a project is configured).

## License

MIT License — Copyright (c) 2026 Aryanmouli Cherupalli. See [LICENSE](LICENSE).

© 2026 Aryanmouli Cherupalli
