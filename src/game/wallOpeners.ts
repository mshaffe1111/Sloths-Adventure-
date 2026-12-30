/**
 * wallOpeners — WHAT OPENS A WALL in a level (ENG-W6HERD, for levelCheck.ts CheckOptions `parts`). A wall he can't get over parts the floor it stands on; if somebody in the level takes it
 * down, the check has to know who, and that he can get to them while it still stands. So nothing is opened here: this names the wall and the place, and the check opens it once its walk has
 * been there, and walks again. A kind of opener not named here leaves its wall standing, and the check says so: name it, never wave it through.
 */
import type { Platform, Rope } from './types.ts';

/** `wall`: a platform's id. `places`: every one of them he has to come to with it still standing: the floor he is on there; `to`: and that floor goes on in one piece all the way to here */
export interface Place { x: number; y: number; to?: number }
export interface Opener { wall: number; places: readonly Place[] }
interface Row { id: string; wall?: number; x: number; floor: number; hook?: { x0: number; x1: number; up: number }; seat?: { x0: number; x1: number; y: number } }
interface Lead { id: string; x: number; floor: number; home: number }
interface Trade { rooms: ReadonlyArray<{ pieces: ReadonlyArray<{ kind: string; id: string; variant?: string; wants?: string; at?: { on: number; at: number } }> }> }
interface Stage { platforms: readonly Platform[]; guardian?: { rounds: ReadonlyArray<{ start: number; floor: number }> }; ropes?: readonly Rope[]; gaits?: ReadonlyArray<{ y: number; from: number; closing?: { wall: number } }>; kit?: unknown; proto?: unknown;
  faces?: ReadonlyArray<{ ask: number; stone: number; gate?: unknown }>; greatDoors?: ReadonlyArray<{ x: number; floor: number; toe: number }>; heavy?: ReadonlyArray<{ plate?: { x0: number; x1: number; floor: number }; doorId?: number }>;
  dug?: ReadonlyArray<{ x0: number; y: number; shut?: readonly number[] }>; fight?: unknown; room?: unknown;
  rollers?: ReadonlyArray<{ edges?: unknown; gateId?: number; stones: ReadonlyArray<{ x: number; floor: number }> }> }

export function wallOpeners(stage: Stage): Opener[] {
  const out: Opener[] = [], P = stage.platforms, proto = stage.proto as { wants?: readonly Row[]; leads?: readonly Lead[]; ring?: { x0: number; x1: number; wallId: number } } | undefined;
  // (3-3: the giant's last stamp. It comes to him from where he passes `from`, along the floor, to the wall)
  for (const g of stage.gaits ?? []) { const w = g.closing && P.find((p) => p.id === g.closing!.wall); if (w) out.push({ wall: w.id, places: [{ x: g.from, y: g.y, to: g.from < w.x ? w.x : w.x + w.width }] }); }
  // (3-9, one who wants something and lifts it when it is calmed. That each can be done where it stands is wants/check.ts's and puzzleCheck.ts's word; that he gets there, this one's)
  const pieces = ((stage.kit as Trade | undefined)?.rooms ?? []).flatMap((r) => r.pieces), on = (at?: { on: number; at: number }): Place | undefined => { const p = at && P.find((q) => q.id === at.on); return p ? { x: p.x + p.width * at!.at, y: p.y } : undefined; };
  for (const q of proto?.wants ?? []) {
    if (q.wall === undefined) continue;
    const root = q.hook && stage.ropes?.some((r) => Math.abs(r.x0 - q.hook!.x0) < 1 && Math.abs(r.x1 - q.hook!.x1) < 1 && Math.abs(r.y - q.floor + q.hook!.up) < 1);
    const goes = (proto!.leads ?? []).find((f) => f.id === q.id), trader = pieces.find((k) => k.kind === 'trader' && k.id === q.id), thing = trader && pieces.find((k) => k.kind === 'item' && k.variant === trader.wants), a = on(thing?.at), b = on(trader?.at);
    // (hang on the root beside it; sit by it; lead it home, to where it waits and to its home; bring it what it wants)
    const places: Place[] | undefined = root ? [{ x: (q.hook!.x0 + q.hook!.x1) / 2, y: q.floor }] : q.seat ? [{ x: (q.seat.x0 + q.seat.x1) / 2, y: q.seat.y }] : goes ? [{ x: goes.x, y: goes.floor }, { x: goes.home, y: q.floor }] : a && b ? [a, b] : undefined;
    if (places) out.push({ wall: q.wall, places });
  }
  const mid = (id: number): Place | undefined => { const p = P.find((q) => q.id === id); return p && { x: p.x + p.width / 2, y: p.y }; };
  // (the old ambush ring, 1-9's and the rolled 3-9's: its wall gives way as the last animal in it is down)
  const ring = proto?.ring, end = ring && P.find((p) => p.id === ring.wallId); if (ring && end) out.push({ wall: end.id, places: [{ x: (ring.x0 + ring.x1) / 2, y: end.y + end.height }] });
  // (World 7. A stone face he stands before: its gate. Whether he is through before it sags is the level's own test's word)
  for (const f of stage.faces ?? []) { const at = f.gate ? mid(f.ask) : undefined; if (at) out.push({ wall: f.stone, places: [at] }); }
  // (7-1's great door: its toe. What shuts its mouth is the piece that stands on the floor there)
  for (const d of stage.greatDoors ?? []) { const w = P.find((p) => (p as { shuts?: boolean }).shuts && Math.abs(p.x + p.width / 2 - d.x) < 2 && Math.abs(p.y + p.height - d.floor) < 2); if (w) out.push({ wall: w.id, places: [{ x: d.toe, y: d.floor }] }); }
  // (a plate it takes two of them for; and the hall that is shut behind its carving until he has dug it down)
  for (const h of stage.heavy ?? []) if (h.plate && h.doorId !== undefined) out.push({ wall: h.doorId, places: [{ x: (h.plate.x0 + h.plate.x1) / 2, y: h.plate.floor }] });
  // (its second wall, at the far side, never goes: dugHall.ts SHUT)
  for (const h of stage.dug ?? []) if (h.shut?.length) out.push({ wall: h.shut[0], places: [{ x: h.x0 + 60, y: h.y }] });
  // (7-10: won, the giant lifts him out over the wall of the room)
  const room = stage.room as { x0: number; x1: number } | undefined;
  if (stage.fight && room) for (const w of P) if (w.type === 'solid' && w.height >= 400 && (Math.abs(w.x - room.x1) < 2 || Math.abs(w.x + w.width - room.x0) < 2)) { const f = P.filter((p) => p.x <= room.x0 + 40 && p.x + p.width >= room.x1 - 40 && p !== w).sort((a, b) => a.y - b.y)[0]; if (f) out.push({ wall: w.id, places: [{ x: (room.x0 + room.x1) / 2, y: f.y }] }); }
  // (a guardian met, not fought, guardian.ts: his level ends by itself, and no wall behind his last round is ever walked past: S-1's)
  const G = stage.guardian?.rounds.at(-1); if (G) for (const w of P) if (w.type === 'solid' && w.height >= 400 && w.x >= G.start && w.y < G.floor - 200 && w.y + w.height >= G.floor - 4) out.push({ wall: w.id, places: [{ x: G.start, y: G.floor }] });
  // (the first lean toys, one long floor and no edges: each of its stones)
  for (const l of stage.rollers ?? []) if (!l.edges && l.gateId !== undefined) out.push({ wall: l.gateId, places: l.stones.map((s) => ({ x: s.x - 21, y: s.floor })) });
  return out;
}
