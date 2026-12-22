/**
 * WHICH WAY IS ON, for the skills that wait at a piece (rudeBot.ts, dareBot.ts): 1 right, -1 left. In one of World 5's one-screen rooms it is
 * from the room's door in to its door out (w5Rooms.ts), for a level of rooms turns back on itself. Read from the
 * room, never from where he stands: the door out is 40 px inside the room's side, and past it, still in the room, he turned back in (DIRECT-59); everywhere else, towards the shrine. ENG-BOTS2, for DIRECT-59's 5-9
 */
interface Sim { p: { x: number; y: number }; stage: unknown; e: unknown }
export function wayOn(sim: Sim): -1 | 1 {
  const rooms = (sim.e as { w5?: { rooms?: { at: number; row: { rooms: ReadonlyArray<{ door: { x: number }; out: { x: number } }> } } | null } | null }).w5?.rooms;
  const r = rooms && rooms.at >= 0 ? rooms.row.rooms[rooms.at] : null;
  if (r && r.out.x !== r.door.x) return r.out.x < r.door.x ? -1 : 1;
  return (r ? r.out.x : (sim.stage as { exitTotemX?: number }).exitTotemX ?? sim.p.x) < sim.p.x ? -1 : 1;
}
