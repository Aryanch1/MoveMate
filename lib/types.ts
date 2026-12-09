/** MoveMate types: a move, a week by week plan, and a room by room box inventory. */
export type HomeSize = 'Studio' | '1 bed' | '2 bed' | '3 bed' | '4+ bed house';
export const HOME_SIZES: HomeSize[] = ['Studio', '1 bed', '2 bed', '3 bed', '4+ bed house'];
export interface MoveToggles { fragile: boolean; heavy: boolean; pets: boolean; plants: boolean; vehicle: boolean; }
export const TOGGLE_LABELS: Record<keyof MoveToggles, string> = {
  fragile: 'Fragile items', heavy: 'Heavy furniture', pets: 'Pets', plants: 'Plants', vehicle: 'Vehicle to move',
};
export interface MoveInput {
  moveDate: string; homeSize: HomeSize; distanceMiles: number; people: number; toggles: MoveToggles;
}
export interface PlanTask { title: string; detail: string; }
export interface PlanPhase { title: string; when: string; tasks: PlanTask[]; }
export interface RoomEstimate { room: string; boxes: number; label: string; }
export interface PlanResult { phases: PlanPhase[]; rooms: RoomEstimate[]; totalBoxes: number; note: string; source: 'live' | 'demo'; }
export interface BoxItem { id: string; room: string; label: string; contents: string; fragile: boolean; packed: boolean; isDemo: boolean; }
export interface TaskItem { id: string; phase: string; when: string; title: string; detail: string; done: boolean; isDemo: boolean; }
export interface HistoryEntry { id: string; at: number; title: string; refId: string | null; }
export const ROOMS = ['Kitchen', 'Living Room', 'Bedroom', 'Bathroom', 'Office', 'Kids Room', 'Garage', 'Hallway'] as const;
export const DISCLAIMER = 'General planning information only. MoveMate is a planning helper, not a moving company, and timings and box counts are estimates for your own planning.';
export const DEMO_NOTE = 'A demo move is shown so you can see how MoveMate works: a 2 bed apartment, moving in 12 days, with 18 boxes and 55 percent packed. It is labelled DEMO and can be cleared in Settings.';
export function daysUntil(moveDate: string, now: number = Date.now()): number {
  const d = new Date(moveDate + 'T12:00:00');
  if (Number.isNaN(d.getTime())) return 0;
  return Math.ceil((d.getTime() - now) / 86400000);
}
export function isoIn(days: number): string {
  const d = new Date(Date.now() + days * 86400000);
  return d.toISOString().slice(0, 10);
}
