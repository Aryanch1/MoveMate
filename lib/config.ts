import Constants from 'expo-constants';
/**
 * MoveMate runtime config. The Java backend serves POST /api/plan
 * (Spring Boot, backend/). On web the app calls the same-origin /api
 * path when deployed alongside it; on native, EXPO_PUBLIC_API_URL is
 * the deployed origin. When no backend answers, the app falls back to
 * its on-device demo plan generator (lib/demoPlan.ts) and labels the
 * result DEMO. The Gemini key lives server-side only.
 */
export const API_BASE = (process.env.EXPO_PUBLIC_API_URL ?? '').trim().replace(/\/$/, '');
export const API_BASE_DEFAULT = '';
export const backendUrl: string = API_BASE;
export const firebaseConfigured = false;
export const aiMode: 'live' | 'demo' = 'demo';
export const appName: string = Constants.expoConfig?.name ?? 'MoveMate';
export const appVersion: string = Constants.expoConfig?.version ?? '1.0.0';
export const figmaUrl = 'https://www.figma.com/design/z2kLZbdaBSa2qKqF2YDCYW';
