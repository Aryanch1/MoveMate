import { useWindowDimensions } from 'react-native';
/**
 * MoveMate design tokens.
 * Identity: "moving day" — warm espresso ink #2B2118, vivid amber #D97706
 * primary with a gradient to #F59E0B, warm cream ground #FBF6EE, soft
 * tape-tan accents. Display face Plus Jakarta Sans (700/800) via
 * @expo-google-fonts/plus-jakarta-sans — a NEW family, different from
 * ReadyKit (Rubik, marine/sand, left icon rail) and ListWise (Manrope,
 * navy/tangerine, bottom tab bar). MoveMate instead uses a TOP PHASE
 * STEPPER header, a typographic countdown hero with a huge days-left
 * number, box cards shaped like labelled packing boxes with a tape
 * stripe on top, full-screen takeovers for box detail, and a refresh
 * motif of a cardboard box sealing with tape.
 */
export const palette = {
  ground: '#FBF6EE', groundDeep: '#F3E8D7',
  amber: '#D97706', amberDeep: '#B45309', amberBright: '#F59E0B', amberSoft: '#FDEFD3',
  tape: '#E8D5B5', tapeDeep: '#D6BE94',
  espresso: '#2B2118', ink: '#2B2118', inkSoft: '#6B5D4F', inkLight: '#A08B76',
  sand: '#FFFFFF', sandCard: '#FFFCF6',
  ok: '#1F7A4D', okSoft: '#DFF3E6', warn: '#B45309', warnSoft: '#FDEECB',
  error: '#B42318', errorSoft: '#FDECEA', success: '#1F7A4D', successSoft: '#DFF3E6',
  body: '#6B5D4F', muted: '#D8C9B4', line: 'rgba(43, 33, 24, 0.13)',
  surface: '#FFFFFF', glass: 'rgba(255, 252, 246, 0.78)', glassStrong: 'rgba(255, 252, 246, 0.94)',
  sheet: 'rgba(255, 252, 246, 0.97)', aurora: ['#FBF6EE', '#F3E8D7', '#FDEFD3'] as const,
  plum: '#D97706', plumDeep: '#B45309', plumSoft: '#FDEFD3',
  peach: '#F59E0B', peachDeep: '#D97706', peachSoft: '#FDEFD3',
  marine: '#D97706', marineDeep: '#B45309', marineSoft: '#FDEFD3',
  sky: '#F59E0B', skyDeep: '#D97706', skySoft: '#FDEFD3',
} as const;
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;
export const radii = { sm: 12, md: 18, card: 24, sheet: 36, pill: 999, input: 22 } as const;
export const font = { display: 'PlusJakartaSans_700Bold', displayHeavy: 'PlusJakartaSans_800ExtraBold', bold: 'PlusJakartaSans_700Bold' } as const;
export const type = {
  display: { fontFamily: font.displayHeavy, fontSize: 36, lineHeight: 42, letterSpacing: 0.2 },
  displayWide: { fontFamily: font.displayHeavy, fontSize: 50, lineHeight: 56, letterSpacing: 0.2 },
  title: { fontFamily: font.display, fontSize: 24, lineHeight: 30, letterSpacing: 0.2 },
  subtitle: { fontSize: 17, lineHeight: 24, fontWeight: '700' as const },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
  bodyStrong: { fontSize: 15, lineHeight: 22, fontWeight: '700' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '600' as const, letterSpacing: 0.6 },
  label: { fontSize: 11, lineHeight: 14, fontWeight: '700' as const, letterSpacing: 1.1 },
} as const;
export const shadows = {
  card: { shadowColor: '#2B2118', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.09, shadowRadius: 24, elevation: 6 },
  glow: { shadowColor: '#D97706', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.32, shadowRadius: 18, elevation: 8 },
  float: { shadowColor: '#2B2118', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.07, shadowRadius: 12, elevation: 3 },
} as const;
export type Breakpoint = 'compact' | 'medium' | 'wide' | 'desktop';
export interface Responsive { breakpoint: Breakpoint; width: number; contentMaxWidth: number; pad: number; columns: number; twoPane: boolean; railWidth: number; display: typeof type.display | typeof type.displayWide; }
export function useResponsive(): Responsive {
  const { width } = useWindowDimensions();
  if (width < 600) return { breakpoint: 'compact', width, contentMaxWidth: width, pad: 18, columns: 1, twoPane: false, railWidth: 64, display: type.display };
  if (width < 840) return { breakpoint: 'medium', width, contentMaxWidth: 620, pad: 24, columns: 2, twoPane: false, railWidth: 64, display: type.displayWide };
  if (width < 1280) return { breakpoint: 'wide', width, contentMaxWidth: 980, pad: 30, columns: 2, twoPane: true, railWidth: 84, display: type.displayWide };
  return { breakpoint: 'desktop', width, contentMaxWidth: 1080, pad: 36, columns: 3, twoPane: true, railWidth: 84, display: type.displayWide };
}
