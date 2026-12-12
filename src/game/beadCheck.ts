/**
 * beadCheck — the builder's check on a level's glow-bead rooms (ENG-38A; puzzleKit.ts ITEM.bead, direct/lay.ts Beat.beads): every
 * light-only ledge in a bead room is one the bead can be SENT to and SHOW. For each ledge there is a spot on the room's ground (its floors
 * and its other ledges, where he can stand once they are lit) from which a toss up or a throw forward, either way, flown by the game's own
 * flight (flyAll from throwStart, the step the game flies it at), comes down ON that ledge (made solid, as the bead's own light makes it
 * as it comes), and lying there its light shows it (ledgeLit at the bead's light, the light the game gives it, puzzlePlay.ts lights()).
 * A ledge no throw reaches is a ledge only a set-down beside it could ever show: the level is refused, naming it.
 * Pure. Run by layDirect on every setting's layout as it is laid, so a level that breaks it never builds.
 */
import { flyAll, ITEM, kitPlatId, ledgeLit, roomBox, throwStart, type FlightWorld, type RoomSpec, type ThrowKind } from './puzzleKit.ts';
import type { Platform } from './types.ts';

/** between the spots tried along a standing place (px) */
export const BEAD_CHECK_STEP = 8;

/** one way the bead reaches a ledge: from where, which throw, facing which way, where it lands */
export interface BeadThrow { ledge: string; from: number; x: number; kind: ThrowKind; facing: 1 | -1; land: number }

/** the first throw found for each ledge of a bead room (`ri`: its index in the stage's kit rooms), and the ledges none reaches */
export function beadThrows(room: RoomSpec, ri: number, platforms: readonly Platform[]): { found: BeadThrow[]; none: string[] } {
  const bead = room.pieces.find((q) => q.kind === 'item' && q.variant === 'bead');
  const found: BeadThrow[] = [], none: string[] = [];
  if (!bead) return { found, none };
  const r = ITEM.bead.r, light = ITEM.bead.light ?? 0;
  const box = roomBox(room, platforms);
  const ledges = room.pieces.filter((q) => q.kind === 'ledge').map((q) => ({ id: q.id, plat: platforms.find((p) => p.id === kitPlatId(ri, q.id))! }));
  const stands = [...room.ground.map((id) => platforms.find((p) => p.id === id)).filter((p): p is Platform => !!p), ...ledges.map((l) => l.plat)];
  for (const L of ledges) {
    const world: FlightWorld = { platforms: platforms.map((p) => (p.id === L.plat.id ? { ...p, broken: false } : p)), box, baskets: [], levers: [] };
    let hit: BeadThrow | null = null;
    for (const S of stands) {
      if (S.id === L.plat.id) continue;
      for (let x = S.x + BEAD_CHECK_STEP; x <= S.x + S.width - BEAD_CHECK_STEP && !hit; x += BEAD_CHECK_STEP) {
        for (const kind of ['up', 'fwd'] as const) for (const facing of [1, -1] as const) {
          if (hit) break;
          const { end } = flyAll(throwStart(kind, x, S.y, facing), world, r);
          if (end.kind !== 'ground' || end.plat !== L.plat.id) continue;
          if (!ledgeLit(L.plat.x, L.plat.x + L.plat.width, L.plat.y, [{ x: end.x, y: L.plat.y - r, r: light }])) continue;
          hit = { ledge: L.id, from: S.id, x, kind, facing, land: end.x };
        }
      }
      if (hit) break;
    }
    if (hit) found.push(hit);
    else none.push(L.id);
  }
  return { found, none };
}

/** what is wrong with a stage's bead rooms (none: it may be laid): each ledge no toss or throw can send the bead to */
export function beadFaults(rooms: readonly RoomSpec[], platforms: readonly Platform[]): string[] {
  const out: string[] = [];
  rooms.forEach((room, ri) => {
    const { none } = beadThrows(room, ri, platforms);
    for (const id of none) {
      const p = platforms.find((q) => q.id === kitPlatId(ri, id));
      out.push(`bead room ${room.id}: no toss or throw from its ground lands the bead on the light-only ledge at x ${p ? Math.round(p.x + p.width / 2) : '?'} y ${p?.y ?? '?'} (it could never show it)`);
    }
  });
  return out;
}

/**
 * where a bead room's bead can lie and light (ENG-38C; levelCheck's dark-zone gap rule reads it): landed on each light-only ledge where
 * beadThrows lands it, or set down anywhere on the room's ground (lying on it, its middle `r` over it). The bead's light is the game's
 * own (ITEM.bead.light). `null` for a room with no bead.
 */
export function beadLight(room: RoomSpec, ri: number, platforms: readonly Platform[]): { box: ReturnType<typeof roomBox>; lights: (x: number, y: number) => boolean } | null {
  if (!room.pieces.some((q) => q.kind === 'item' && q.variant === 'bead')) return null;
  const r = ITEM.bead.r, light = ITEM.bead.light ?? 0;
  const landed = beadThrows(room, ri, platforms).found.map((t) => ({ x: t.land, y: platforms.find((p) => p.id === kitPlatId(ri, t.ledge))!.y - r }));
  const ground = room.ground.map((id) => platforms.find((p) => p.id === id)).filter((p): p is Platform => !!p && p.width > 2 * r);
  const lights = (x: number, y: number): boolean =>
    landed.some((b) => Math.hypot(b.x - x, b.y - y) <= light) ||
    ground.some((g) => Math.hypot(Math.max(g.x + r, Math.min(g.x + g.width - r, x)) - x, g.y - r - y) <= light);
  return { box: roomBox(room, platforms), lights };
}
