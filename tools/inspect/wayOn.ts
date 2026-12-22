/**
 * WHICH WAY IS ON, for the skills that wait at a piece (rudeBot.ts, dareBot.ts): 1 right, -1 left. In one of World 5's one-screen rooms it is
 * the room's own door out (w5Rooms.ts), for a level of rooms turns back on itself; everywhere else, towards the shrine. ENG-BOTS2, for DIRECT-59's 5-9
 */
interface Sim { p: { x: number; y: number }; stage: unknown; e: unknown }
export function wayOn(sim: Sim): -1 | 1 {
  const rooms = (sim.e as { w5?: { rooms?: { at: number; row: { rooms: ReadonlyArray<{ out: { x: number } }> } } | null } | null }).w5?.rooms;
  const out = rooms && rooms.at >= 0 ? rooms.row.rooms[rooms.at].out.x : (sim.stage as { exitTotemX?: number }).exitTotemX ?? sim.p.x;
  return out < sim.p.x ? -1 : 1;
}
