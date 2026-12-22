/**
 * A MISS LANDS ON THE RING BELOW (4-9's piece 2, ENG-49B; World 4's mix "the foot, out of the mist: the turn taught on a wide ring; a miss
 * lands on the ring below", STAGE-RULES §2): a KIT CHECK, not a mechanic. On a spire stage (spire.ts) every ledge edge of every ring above
 * the foot is flown off in the real engine (realPlay.ts on the game's own InputEngine, the phone's controls): a DROP (he steps off the lip
 * and lets go of the stick) and a FULL-SPEED RUN-OFF (he runs off at his top speed and keeps the stick held the way he ran, the furthest a
 * miss carries him). Each must come down on a ledge no lower than the ring under that edge, never past the spire's foot.
 *
 * The WHOLE STRIP is read (ENG-SPIRECRUMBLE job 3): a real stage's rings do not repeat (4-9's moves, doors and her ledge each stand at
 * their own place), so every edge on every ring is flown. A toy whose rings repeat every turn may ask for its middle turn only
 * (`{ turn: 'middle' }`, its neighbours on both sides laid; spireCatchHarness.ts), the toy's own ends being no ring's.
 * A full-speed run-off that never leaves the ground is no miss: he ran into a wall he cannot run off (a door's buttress, the stage's
 * end, the exit's ledge past the exit) and stands at it; it is not counted. A DROP is flown off every end but one a wall closes: where
 * his body, just past the lip, would stand inside a platform (a pillar or a buttress standing over the floor's level), he cannot walk
 * off that end, so there is nothing to drop off (ENG-SPIRE2 job 2: 4-9's 30 "fell past the spire's foot" were each a drop placed inside
 * such a wall, falling down through its inside).
 * Run on Easy and Normal by its tests (spireCatch.test.ts, ringCatchStrip.test.ts); a spire stage's level is not done until it passes on both.
 */
import { RealPlay } from '../realPlay.ts';
import { circ, type SpireSpec } from './spire.ts';
import type { Platform } from '../types.ts';

/** a ledge's end he can fall off: its lip's x, its floor, the way off it (-1 off a left end, 1 off a right end) */
export interface RingEdge { x: number; y: number; side: -1 | 1 }

/** how far into his body a wall must stand to close an end (px; endClosed) */
const CLOSE_IN = 2;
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

/** how much of the strip is read: the whole of it (a stage), or the middle turn of a toy whose rings repeat every turn */
export interface RingRead { turn?: 'middle' }

/** the edges of the floors on the rings (the stage's platforms whose top is a ring's floor): on the whole strip, or `turn: 'middle'` */
export function ringEdges(s: SpireSpec, platforms: readonly Platform[], read: RingRead = {}): RingEdge[] {
  // (the turn's window starts a px early: a layout rounds its ledges' ends to whole px, so an end on the turn's own start may round under it)
  const c = circ(s), t = Math.floor(s.turns / 2);
  const [lo, hi] = read.turn === 'middle' ? [s.x0 + t * c - 1, s.x0 + t * c - 1 + c] : [-Infinity, Infinity];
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
export interface Flight { how: 'drop' | 'run'; edge: RingEdge; landedY: number | null; died: boolean; t: number; /** he left the ground (a run-off that never did ran into a wall) */ left: boolean;
  /** a drop not flown: the end is closed by a wall (his body just past the lip stands inside a platform: endClosed) */
  closed?: boolean }

/** an end a wall closes: his body (`half` either side of his middle, `height` tall), stood just past the lip on the floor's level as a drop
 *  puts it, overlaps a platform (a pillar, a buttress, the rock): he cannot walk off there. A floor at the lip's own level is not a wall
 *  (ledges that meet are joined, ringEdges) */
export function endClosed(platforms: readonly Platform[], edge: RingEdge, half: number, height: number): boolean {
  // (by more than a sliver: a wall his body only grazes, CLOSE_IN px or less, leaves the way off open; the run-off agreement found a
  //  0.5 px graze on the toy calling an open end closed)
  const cx = edge.x + edge.side * (half + 1), x0 = cx - half + CLOSE_IN, x1 = cx + half - CLOSE_IN, y0 = edge.y - height, y1 = edge.y;
  return platforms.some((q) => !q.broken && q.x < x1 && q.x + q.width > x0 && q.y < y1 && q.y + q.height > y0);
}

/** fly off one edge, both ways (drop and run-off), in a fresh run of the stage */
export function flyOff(make: () => RealPlay, edge: RingEdge): Flight[] {
  const out: Flight[] = [];
  for (const how of ['drop', 'run'] as const) {
    const r = make();
    r.useRealInput();
    const half = r.p.width / 2;
    if (how === 'drop' && endClosed(r.e.platforms as Platform[], edge, half, r.p.height)) {
      out.push({ how, edge, landedY: null, died: false, t: 0, left: false, closed: true });
      continue;
    }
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
    out.push({ how, edge, landedY, died: r.died, t: +t.toFixed(2), left });
  }
  return out;
}

/**
 * Every edge of every ring above the foot, flown off both ways: the faults, each naming the edge (empty: every miss lands on the ring
 * below or nearer). `make` builds a fresh run of the stage on the setting under test.
 */
export function ringCatchFaults(s: SpireSpec, make: () => RealPlay, read: RingRead = {}): string[] {
  const probe = make();
  const edges = ringEdges(s, probe.e.platforms as Platform[], read);
  if (!edges.length) return ['the spire has no ledge edge above its foot to fly off'];
  const out: string[] = [];
  for (const edge of edges) {
    const flights = flyOff(make, edge);
    // (an end called closed by its wall is proven by the engine: the full-speed run-off there never leaves the ground either. A wall he
    //  can pass through would hide a real drop: then the end is a fault; the lead's addition to job 2, 12-19)
    const closed = flights.some((f) => f.closed), ran = flights.find((f) => f.how === 'run');
    if (closed && ran && (ran.left || ran.died)) out.push(`the ${edge.side < 0 ? 'left' : 'right'} end at x ${Math.round(edge.x)} (ring ${ringOf(s, edge.y)}, y ${edge.y}): a wall closes it, yet a full-speed run-off leaves the ground there`);
    for (const f of flights) {
      // (a run-off that never left the ground ran into a wall he cannot run off: no miss. A drop off an end a wall closes is not flown)
      if (f.closed || (f.how === 'run' && !f.left && !f.died)) continue;
      const at = `the ${edge.side < 0 ? 'left' : 'right'} end at x ${Math.round(edge.x)} (ring ${ringOf(s, edge.y)}, y ${edge.y}), ${f.how === 'drop' ? 'a drop' : 'a full-speed run-off'}`;
      if (f.died) out.push(`${at}: fell past the spire's foot`);
      else if (f.landedY === null) out.push(`${at}: never landed in ${FLIGHT_MAX} s`);
      else if (f.landedY > edge.y + s.ringH + 1) out.push(`${at}: landed at y ${Math.round(f.landedY)}, past the ring below (y ${edge.y + s.ringH})`);
    }
  }
  return out;
}
