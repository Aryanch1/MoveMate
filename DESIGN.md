# MoveMate — Design

## Identity: "moving day"

Warm, cardboard-and-tape optimism. Espresso ink on warm cream, vivid amber doing the heavy lifting, tape-tan accents everywhere the eye needs a rest. Everything reads like a well labelled packing box.

- **Layout structure:** a frosted top bar with the box mark and wordmark, content flowing under a persistent phase stepper; the home screen is a countdown dashboard (typographic hero, current phase card, room strip, open boxes), not a feed or a lane stack.
- **Navigation pattern:** TOP PHASE STEPPER — four stops (Move, Plan, Boxes, Tasks) joined by a packing tape line under the header; the active stop is sealed in amber, earlier stops show a check, and a thin tape progress bar under the stepper fills with the packing percent. Settings lives behind a gear in the top bar. No bottom bar, no side rail.
- **Hero treatment:** typographic countdown hero — a huge Plus Jakarta Sans days-left number on an amber gradient, the move facts as a one-line strip, and a 12-segment sealing bar that fills as boxes get packed. No photo hero, no progress ring.
- **Card shapes:** box cards shaped like labelled packing boxes — cardboard body (#F5E3BC) at 24px radius, a tape stripe sealing the top centre, the room label in heavy display type, a contents line, a tilted FRAGILE stamp, and a packed check circle on the right. Room estimates in the plan reuse the same cardboard body in miniature.
- **Detail treatment:** full-screen takeover for a box — big label, room, the FRAGILE stamp at reading size, status pill, an editable contents list, and one big seal/open action. No overlapping sheets.
- **Display font:** Plus Jakarta Sans 700/800 via @expo-google-fonts/plus-jakarta-sans — a new family, different from ReadyKit (Rubik, marine/sand, left icon rail) and ListWise (Manrope, navy/tangerine, bottom tab bar).
- **Palette:** espresso ink #2B2118, amber #D97706 primary with a gradient to #F59E0B, warm cream ground #FBF6EE, tape #E8D5B5 / #D6BE94, cardboard #F5E3BC, ok green #1F7A4D, error #B42318.
- **Refresh motif:** a cardboard box sealing with tape — pull to refresh re-runs the plan while the header box mark's tape stripe fills across (BoxMark fill 0 → 1) beside a "Sealing the plan with fresh tape…" pill; native pull-to-refresh uses the amber tint.

## Tokens

- Spacing: 8pt grid (4/8/16/24/32/48). Radii: cards 24, sheets 36, inputs 22, pills fully round.
- Type: Plus Jakarta Sans 800 display (36 compact / 50 wide; countdown number 92 compact / 120 wide), 700 titles, system body with 700 strong weight, 11px tracked labels.
- Buttons: primary = amber-to-amber-bright gradient pill with glow shadow and a spring press to 0.96 plus a light haptic; secondary = frosted glass pill; chips pop (scale bounce) on selection; loading = three bouncing amber dots.
- Glass: two-layer frosted glass (outer view carries background and shadow, inner overflow-hidden view clips the expo-blur layer) for the plan form and the add forms; the header is a single frosted blur bar with a tape progress strip.
- Motion: Reanimated springs for presses and checks, staggered card rises (FadeInDown, 70ms steps) on every list screen, stepper tape fill and countdown segments animate with state.

## Transition plan

- Stepper stops swap screens with the stack's default slide; the active stop seals in amber and completed stops gain a check.
- Cards rise in with a short stagger on first mount; checking a box or task springs the circle to its filled state with a check mark.
- Plan results fade and rise as one block; Apply swaps in place to the confirmation panel (no navigation surprise), then offers See my boxes.
- The box-sealing refresh animates the tape fill 0 → 1 while the plan re-runs, then settles.
- Box detail is a full-screen modal takeover so the label reads like the real box in your hands.

## Responsive plan

Breakpoints via useWindowDimensions and theme tokens (`useResponsive`): under 600 (phones 5 to 7 inch) single column, content full width, pad 18, countdown number 92; 600 to 840 content cap 620, pad 24, wide display type; 840 to 1280 content cap 980, pad 30, two-pane flag on; 1280 and up content cap 1080, pad 36. Room grids wrap at 150px cells so they flow 1 → 2 → 3+ across as width grows. Tap targets stay at least 44px, no horizontal scrolling, layouts reflow on resize, rotation and unfold.

## Full screen inventory

1. **Splash** — cream ground, MoveMate box mark (app.json splash).
2. **Welcome** — box mark, big Jakarta headline, intro, the four standard options (Continue with Google / Create account with name + email + password + confirm / Log in with Forgot password / Continue without an account, per-visit guest), accounts status note while Firebase is unwired, disclaimer at the foot.
3. **Home** — countdown hero (days number + segments + packed line), plan note, "Up next" current-phase card, room by room strip, still-open box cards, rebuild CTA, pull-to-refresh sealing motif, disclaimer.
4. **Plan** — date field with quick chips, home size chips, distance and people steppers, five care toggle rows in a frosted glass card; result with LIVE AI / DEMO badge, total boxes, room estimate mini box cards, phase blocks; apply with in-place confirmation and a See my boxes button; disclaimer.
5. **Boxes** — the box wall grouped by room in ROOMS order, per-room sealed counts, add-box glass form (room chips, contents, fragile switch), empty state with plan CTA.
6. **Box detail (/box/[id])** — full-screen takeover: tape stripe, huge label, room, FRAGILE stamp, status pill, contents editor with save, fragile switch, seal/open, two-tap remove; missing-box state.
7. **Tasks** — phases as sections hanging off a vertical tape timeline, per-phase done counts, check circles with strikethrough on done titles, add-task glass form with phase chips, empty state.
8. **Settings** — profile card (picture or initials, name, email, mode badge), display name editor, password reset, sign out, demo data clear, history with one-tap reuse and clear history, reset all data with two-tap confirm, about (version, plan mode, accounts status, disclaimer).

## Per-screen quality + distinctness (honest self-scores, vs the previous apps)

Previous apps: ReadyKit (Rubik, marine/sand, left icon rail, percent hero, lantern refresh) and ListWise (Manrope, navy/tangerine, bottom tab bar, aisle lanes, money total hero).

| Screen | Quality /10 | Distinctness /10 | Why |
|---|---|---|---|
| Welcome | 8 | 9 | Box mark and cream/amber ground replace the lantern and basket; same proven account flow. |
| Home | 9 | 10 | Top phase stepper, countdown days hero with sealing segments, room strip — no rail, no bottom bar, no percent or money hero. |
| Plan | 9 | 9 | Move form (date, distance, care toggles) has no analogue in either previous app; result reads as a moving manifest with mini box cards. |
| Boxes | 9 | 10 | Packing box cards with tape stripes and FRAGILE stamps are a new card language entirely. |
| Box detail | 8 | 9 | Full-screen takeover styled as the box itself, vs ReadyKit's spine card detail. |
| Tasks | 9 | 9 | Vertical tape timeline with phase sections; neither previous app has a timeline. |
| Settings | 8 | 8 | Same account machinery (by design), re-skinned to espresso/amber/Jakarta with demo and history controls. |

No screen could be mistaken for a previous app: different font, palette, navigation chrome, hero, card language and refresh motif.
