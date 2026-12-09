import type { MoveInput, PlanPhase, PlanResult, PlanTask, RoomEstimate } from './types';
/**
 * MoveMate on-device demo plan generator. Mirrors the Java backend in
 * backend/ (POST /api/plan) so the app works fully offline and demo
 * output is honest, labelled DEMO, and built from fixed planning rules:
 * box counts scale with home size, and each toggle adds only its own
 * conditional tasks and boxes.
 */
export const HOME_BOX_BASE: Record<string, number> = {
  Studio: 10, '1 bed': 16, '2 bed': 24, '3 bed': 34, '4+ bed house': 48,
};
const ROOM_SHARES: { room: string; share: number; label: string }[] = [
  { room: 'Kitchen', share: 0.24, label: 'KITCHEN' },
  { room: 'Living Room', share: 0.20, label: 'LIVING' },
  { room: 'Bedroom', share: 0.22, label: 'BEDROOM' },
  { room: 'Bathroom', share: 0.08, label: 'BATH' },
  { room: 'Office', share: 0.12, label: 'OFFICE' },
  { room: 'Hallway', share: 0.14, label: 'HALLWAY' },
];
export function estimateRooms(input: MoveInput): RoomEstimate[] {
  const base = HOME_BOX_BASE[input.homeSize] ?? 24;
  const extra = (input.toggles.fragile ? 2 : 0) + (input.toggles.plants ? 1 : 0) + (input.toggles.pets ? 1 : 0);
  const total = base + extra;
  const rooms: RoomEstimate[] = [];
  let assigned = 0;
  ROOM_SHARES.forEach((r, i) => {
    const boxes = i === ROOM_SHARES.length - 1 ? Math.max(1, total - assigned) : Math.max(1, Math.round(total * r.share));
    assigned += boxes;
    rooms.push({ room: r.room, boxes, label: `${r.label} 1 of ${boxes}` });
  });
  return rooms;
}
export function buildDemoPlan(input: MoveInput): PlanResult {
  const rooms = estimateRooms(input);
  const totalBoxes = rooms.reduce((s, r) => s + r.boxes, 0);
  const t = input.toggles;
  const p1: PlanTask[] = [
    { title: 'Measure and book help', detail: `Your move is about ${input.distanceMiles} miles. Get two quotes, check access at both homes, and book the date.` },
    { title: 'Sort room by room', detail: 'Work through each room once: keep, donate, recycle, or throw away. Fewer boxes means a cheaper, calmer move.' },
    { title: 'Gather packing supplies', detail: `Plan for about ${totalBoxes} boxes, plus tape, paper, markers and labels for every room.` },
  ];
  if (t.vehicle) p1.push({ title: 'Plan the vehicle move', detail: 'Decide who drives the vehicle, check insurance and fuel, and book any transporter early for longer distances.' });
  const p2: PlanTask[] = [
    { title: 'Pack non essentials first', detail: 'Books, decor, out of season clothes and spare linens can be boxed weeks ahead without disrupting daily life.' },
    { title: 'Label every box by room', detail: 'Write the room and a short contents list on two sides of each box so unloading lands boxes in the right room.' },
  ];
  if (t.plants) p2.push({ title: 'Prepare plants for travel', detail: 'Repot fragile plants into light plastic pots a week ahead, water the day before, and plan to carry them in the car, not the truck.' });
  if (t.pets) p2.push({ title: 'Set up a pet plan', detail: 'Book the vet check, update microchip details, and arrange a quiet room or a trusted sitter for moving day itself.' });
  const p3: PlanTask[] = [
    { title: 'Pack room by room', detail: 'Finish one room fully before starting the next. Keep screws, remotes and chargers in labelled bags taped to their items.' },
  ];
  if (t.fragile) p3.push({ title: 'Wrap fragile items individually', detail: 'Wrap each fragile piece in paper, fill gaps so nothing moves, mark the box FRAGILE on all sides, and keep glass upright.' });
  if (t.heavy) p3.push({ title: 'Plan heavy furniture', detail: 'Measure doorways, empty and dismantle heavy pieces, protect corners, and book a dolly plus enough lifters for moving day.' });
  const p4: PlanTask[] = [
    { title: 'Pack an essentials box', detail: 'One clearly marked box per person: documents, chargers, medicines, snacks, toiletries and a change of clothes for the first night.' },
    { title: 'Final walkthrough and meter photos', detail: 'Photograph meter readings and the condition of both homes, hand back keys, and check every cupboard once more.' },
    { title: 'Moving day run order', detail: 'Heavy furniture first, then boxes room by room, fragile boxes last and upright. Finish with beds so everyone can sleep on night one.' },
  ];
  if (t.pets) p4.push({ title: 'Settle pets last', detail: 'Move pets after the furniture is in, with food, water and a familiar blanket waiting in one closed, quiet room.' });
  if (t.plants) p4.push({ title: 'Move plants in the car', detail: 'Load plants last into the car, keep them shaded, and unload them first at the new home.' });
  const phases: PlanPhase[] = [
    { title: 'Sort and Book', when: 'Weeks 4 to 3 before', tasks: p1 },
    { title: 'Pack the Easy Stuff', when: 'Week 3 to 2 before', tasks: p2 },
    { title: 'Room by Room', when: 'Week 2 to 1 before', tasks: p3 },
    { title: 'Final Week and Moving Day', when: 'Last 7 days', tasks: p4 },
  ];
  const note = `A week by week plan for a ${input.homeSize} home, ${input.distanceMiles} miles, ${input.people} ${input.people === 1 ? 'person' : 'people'} moving. About ${totalBoxes} boxes across ${rooms.length} rooms.`;
  return { phases, rooms, totalBoxes, note, source: 'demo' };
}
export function packingPercent(boxes: { packed: boolean }[]): number {
  if (boxes.length === 0) return 0;
  return Math.round((boxes.filter((b) => b.packed).length / boxes.length) * 100);
}
