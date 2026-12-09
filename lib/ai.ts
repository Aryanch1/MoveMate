import { Platform } from 'react-native';
import { API_BASE } from './config';
import { buildDemoPlan } from './demoPlan';
import type { MoveInput, PlanResult } from './types';
/**
 * MoveMate plan client. The Java backend serves POST /api/plan and
 * returns a `source` of "live" or "demo". When it does not answer, the
 * call falls back to the on-device demo generator in lib/demoPlan.ts
 * and is labelled DEMO, so the helper always works.
 */
function baseUrl(): string { if (API_BASE) return API_BASE; if (Platform.OS === 'web') return ''; return ''; }
export function backendConfigured(): boolean { return baseUrl().length > 0 || Platform.OS === 'web'; }
async function postJson(path: string, body: unknown, timeoutMs = 12000): Promise<unknown | null> {
  const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${baseUrl()}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: controller.signal });
    if (!res.ok) return null; return (await res.json()) as unknown;
  } catch { return null; } finally { clearTimeout(timer); }
}
export async function fetchPlan(input: MoveInput): Promise<PlanResult> {
  const data = (await postJson('/api/plan', {
    moveDate: input.moveDate, homeSize: input.homeSize, distanceMiles: input.distanceMiles, people: input.people,
    fragile: input.toggles.fragile, heavy: input.toggles.heavy, pets: input.toggles.pets, plants: input.toggles.plants, vehicle: input.toggles.vehicle,
  })) as { phases?: PlanResult['phases']; rooms?: PlanResult['rooms']; totalBoxes?: number; note?: string; source?: string } | null;
  if (data && Array.isArray(data.phases) && data.phases.length > 0 && Array.isArray(data.rooms)) {
    return { phases: data.phases, rooms: data.rooms, totalBoxes: data.totalBoxes ?? data.rooms.reduce((s, r) => s + r.boxes, 0), note: data.note ?? '', source: data.source === 'live' ? 'live' : 'demo' };
  }
  return buildDemoPlan(input);
}
