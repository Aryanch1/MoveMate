import { isoIn, type BoxItem, type MoveInput, type TaskItem } from './types';
/** Seeded DEMO move: 2 bed apartment, move in 12 days, 18 boxes, 55% packed (10 of 18). Clearable in Settings. */
export function seedMove(): MoveInput {
  return { moveDate: isoIn(12), homeSize: '2 bed', distanceMiles: 25, people: 2, toggles: { fragile: true, heavy: true, pets: false, plants: true, vehicle: false } };
}
const B = (id: string, room: string, label: string, contents: string, fragile: boolean, packed: boolean): BoxItem => ({ id, room, label, contents, fragile, packed, isDemo: true });
export function seedBoxes(): BoxItem[] {
  return [
    B('demo-b1', 'Kitchen', 'KITCHEN 1 of 5', 'Plates and bowls, wrapped', true, true),
    B('demo-b2', 'Kitchen', 'KITCHEN 2 of 5', 'Glasses and mugs', true, true),
    B('demo-b3', 'Kitchen', 'KITCHEN 3 of 5', 'Pots, pans and lids', false, true),
    B('demo-b4', 'Kitchen', 'KITCHEN 4 of 5', 'Cutlery and utensils', false, false),
    B('demo-b5', 'Kitchen', 'KITCHEN 5 of 5', 'Small appliances', false, false),
    B('demo-b6', 'Living Room', 'LIVING 1 of 4', 'Books and games', false, true),
    B('demo-b7', 'Living Room', 'LIVING 2 of 4', 'Cushions and throws', false, true),
    B('demo-b8', 'Living Room', 'LIVING 3 of 4', 'Picture frames, wrapped', true, false),
    B('demo-b9', 'Living Room', 'LIVING 4 of 4', 'Cables and remotes', false, false),
    B('demo-b10', 'Bedroom', 'BEDROOM 1 of 4', 'Winter clothes', false, true),
    B('demo-b11', 'Bedroom', 'BEDROOM 2 of 4', 'Bedding and towels', false, true),
    B('demo-b12', 'Bedroom', 'BEDROOM 3 of 4', 'Shoes and bags', false, true),
    B('demo-b13', 'Bedroom', 'BEDROOM 4 of 4', 'Bedside items and lamp', true, false),
    B('demo-b14', 'Bathroom', 'BATH 1 of 2', 'Toiletries, sealed bag', false, true),
    B('demo-b15', 'Bathroom', 'BATH 2 of 2', 'Cleaning supplies', false, false),
    B('demo-b16', 'Office', 'OFFICE 1 of 2', 'Files and notebooks', false, true),
    B('demo-b17', 'Office', 'OFFICE 2 of 2', 'Monitor and keyboard', true, false),
    B('demo-b18', 'Hallway', 'HALLWAY 1 of 1', 'Coats and entry items', false, false),
  ];
}
const T = (id: string, phase: string, when: string, title: string, detail: string, done: boolean): TaskItem => ({ id, phase, when, title, detail, done, isDemo: true });
export function seedTasks(): TaskItem[] {
  return [
    T('demo-t1', 'Sort and Book', 'Weeks 4 to 3 before', 'Measure and book help', 'Get two quotes, check access at both homes, and book the date.', true),
    T('demo-t2', 'Sort and Book', 'Weeks 4 to 3 before', 'Sort room by room', 'Keep, donate, recycle, or throw away, one room at a time.', true),
    T('demo-t3', 'Sort and Book', 'Weeks 4 to 3 before', 'Gather packing supplies', 'Boxes, tape, paper, markers and labels for every room.', false),
    T('demo-t4', 'Pack the Easy Stuff', 'Week 3 to 2 before', 'Pack non essentials first', 'Books, decor and out of season clothes first.', false),
    T('demo-t5', 'Pack the Easy Stuff', 'Week 3 to 2 before', 'Prepare plants for travel', 'Repot into light pots and plan to carry plants in the car.', false),
    T('demo-t6', 'Room by Room', 'Week 2 to 1 before', 'Wrap fragile items individually', 'Paper wrap, no gaps, FRAGILE on all sides, glass upright.', false),
    T('demo-t7', 'Room by Room', 'Week 2 to 1 before', 'Plan heavy furniture', 'Measure doorways, dismantle, protect corners, book a dolly.', false),
    T('demo-t8', 'Final Week and Moving Day', 'Last 7 days', 'Pack an essentials box', 'Documents, chargers, medicines and first night basics.', false),
    T('demo-t9', 'Final Week and Moving Day', 'Last 7 days', 'Final walkthrough and meter photos', 'Photograph meters and condition at both homes.', false),
  ];
}
