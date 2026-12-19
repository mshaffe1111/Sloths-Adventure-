/**
 * A MISS LANDS ON THE RING BELOW (4-9's piece 2, ENG-49B; World 4's mix "the foot, out of the mist: the turn taught on a wide ring; a miss
 * lands on the ring below", STAGE-RULES §2): a KIT CHECK, not a mechanic. On a spire stage (spire.ts) every ledge edge of every ring above
 * the foot is flown off in the real engine (realPlay.ts on the game's own InputEngine, the phone's controls): a DROP (he steps off the lip
 * and lets go of the stick) and a FULL-SPEED RUN-OFF (he runs off at his top speed and keeps the stick held the way he ran, the furthest a
 * miss carries him). Each must come down on a ledge no lower than the ring under that edge, never past the spire's foot.
 *
 * The rings repeat every turn (spire.ts unroll), so one turn is flown: the middle one, its neighbours on both sides laid. Run on Easy and
 * Normal by its test (spire.test.ts); a spire stage's level is not done until it passes on both.
 */
import { RealPlay } from '../realPlay.ts';
import { circ, type SpireSpec } from './spire.ts';
import type { Platform } from '../types.ts';

/** a ledge's end he can fall off: its lip's x, its floor, the way off it (-1 off a left end, 1 off a right end) */
export interface RingEdge { x: number; y: number; side: -1 | 1 }

/** how far a ledge must reach under an edge for the two to count as one walk (px): ledges that meet are one floor, no edge between */
const JOIN = 2;
/** how long a flight may take before it is called stuck (s) */
const FLIGHT_MAX = 4;
/** where the run-off starts, back from the lip (px): enough to be at his top speed when he leaves it */
const RUN_BACK = 90;

/** the ring a floor is on: 0 the foot's floor, 1 the ring over it, ... (or null: off the rings' grid) */
export function ringOf(s: SpireSpec, y: number): number | null {
  const k = (s.ringY - y) / s.ringH;
  return Math.abs(k - Math.round(k)) < 1e-6 ? Math.round(k) : null;
}

/** the floors on the rings (the stage's solid platforms whose top is a ring's floor), in one turn: the middle one */
export function ringEdges(s: SpireSpec, platforms: readonly Platform[]): RingEdge[] {
  // (the turn's window starts a px early: a layout rounds its ledges' ends to whole px, so an end on the turn's own start may round under it)
  const c = circ(s), t = Math.floor(s.turns / 2), lo = s.x0 + t * c - 1, hi = lo + c;
  const onRing = platforms.filter((p) => ringOf(s, p.y) !== null);
  const out: RingEdge[] = [];
  for (const p of onRing) {
    const ring = ringOf(s, p.y)!;
    if (ring <= 0) continue;
    const ends: Array<[number, -1 | 1]> = [[p.x, -1], [p.x + p.width, 1]];
    for (const [x, side] of ends) {
      if (x < lo || x >= hi) continue;
      // (a ledge that meets another at the same floor is one walk: no edge there)
      const joined = onRing.some((q) => q !== p && q.y === p.y && (side > 0 ? Math.abs(q.x - x) <= JOIN || (q.x < x && q.x + q.width > x + JOIN) : Math.abs(q.x + q.width - x) <= JOIN || (q.x < x - JOIN && q.x + q.width > x)));
      if (!joined) out.push({ x, y: p.y, side });
    }
  }
  return out.sort((a, b) => a.y - b.y || a.x - b.x);
}

/** one flight off an edge: where he came down (his feet's y), or why he did not */
export interface Flight { how: 'drop' | 'run'; edge: RingEdge; landedY: number | null; died: boolean; t: number }

/** fly off one edge, both ways (drop and run-off), in a fresh run of the stage */
export function flyOff(make: () => RealPlay, edge: RingEdge): Flight[] {
  const out: Flight[] = [];
  for (const how of ['drop', 'run'] as const) {
    const r = make();
    r.useRealInput();
    const half = r.p.width / 2;
    const steer = edge.side > 0 ? { right: true } : { left: true };
    if (how === 'drop') {
      // (his body just past the lip, still: he steps off and lets go)
      r.fly(edge.x + edge.side * (half + 1), edge.y, 0, 0, 0);
    } else {
      r.stand(edge.x - edge.side * RUN_BACK, edge.y);
      Object.assign(r.p, { vx: edge.side * 285, facing: edge.side });
    }
    let t = 0, left = how === 'drop', landedY: number | null = null;
    while (t < FLIGHT_MAX && !r.died) {
      r.frame(how === 'run' ? steer : {});
      t += 1 / 30;
      if (!r.p.grounded) left = true;
      else if (left) { landedY = r.p.y; break; }
    }
    out.push({ how, edge, landedY, died: r.died, t: +t.toFixed(2) });
  }
  return out;
}

/**
 * Every edge of every ring above the foot, flown off both ways: the faults, each naming the edge (empty: every miss lands on the ring
 * below or nearer). `make` builds a fresh run of the stage on the setting under test.
 */
export function ringCatchFaults(s: SpireSpec, make: () => RealPlay): string[] {
  const probe = make();
  const edges = ringEdges(s, probe.e.platforms as Platform[]);
  if (!edges.length) return ['the spire has no ledge edge above its foot to fly off'];
  const out: string[] = [];
  for (const edge of edges) {
    for (const f of flyOff(make, edge)) {
      const at = `the ${edge.side < 0 ? 'left' : 'right'} end at x ${Math.round(edge.x)} (ring ${ringOf(s, edge.y)}, y ${edge.y}), ${f.how === 'drop' ? 'a drop' : 'a full-speed run-off'}`;
      if (f.died) out.push(`${at}: fell past the spire's foot`);
      else if (f.landedY === null) out.push(`${at}: never landed in ${FLIGHT_MAX} s`);
      else if (f.landedY > edge.y + s.ringH + 1) out.push(`${at}: landed at y ${Math.round(f.landedY)}, past the ring below (y ${edge.y + s.ringH})`);
    }
  }
  return out;
}
