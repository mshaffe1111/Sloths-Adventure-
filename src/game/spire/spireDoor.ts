/**
 * DOORS THROUGH TO THE FAR FACE (4-9's piece 3, ENG-49B; World 4's mix: "Doors through to the far face, where the falls pour past ... On
 * the grown-up's ring one door is a dead end: back out and go round"; Matt's "go into doors"). Pure numbers and rules: the engine's hooks
 * are engine.ts stepSpireDoor (the hold and the camera) and renderSpire (the mouths and him).
 *
 * A door is a mouth on a ring (its middle `x`, its floor `y`). Standing in it, Up (a slide up on the glass, Up on the keys, the stick's up:
 * the vine rule, engine.ts sets the input's onVine in a mouth, so Up there is no jump) takes him in. A door that goes through (`to`: the
 * far mouth's middle, half a turn round on the same ring) holds him inside while the spire turns half round (the camera eases from the
 * near mouth to the far one: in the flat strip that IS the turn), and he steps out of the far mouth facing on. A dead end (`to` null: its
 * mouth is blocked by a rock fall) holds him a moment in the alcove and puts him back out where he went in.
 * Checked (spireDoorFaults): every door stands on a ring floor, its far mouth half a turn round on the same ring, on a floor.
 */
import { circ, type SpireSpec } from './spire.ts';

/** a door on a spire (world px): its mouth's middle and floor, and where it comes out (the far mouth's middle), or null: a dead end */
export interface SpireDoor { x: number; y: number; to: number | null }

/** the doors' numbers: the mouth's half width he must stand in (px), the drawn mouth (px: 160 x 250 painted at 2x), and the transit's
 *  beats (s): stepping in, the half turn, stepping out, and the alcove's hold at a dead end */
export const DOOR = { half: 24, w: 80, h: 125, inT: 0.25, turnT: 0.6, outT: 0.25, alcoveT: 0.9 } as const;

/** a door transit under way */
export interface DoorRun { door: SpireDoor; t: number }

/** the door whose mouth he stands in (feet on its floor, his middle within its half width), or null */
export function doorAt(doors: readonly SpireDoor[], x: number, y: number): SpireDoor | null {
  for (const d of doors) if (Math.abs(x - d.x) <= DOOR.half && Math.abs(y - d.y) < 2) return d;
  return null;
}

/** where a transit is at time t: his x, the camera's middle, how much of him shows (0..1), and whether it is over */
export interface DoorFrame { x: number; centre: number; show: number; done: boolean; phase: 'in' | 'turn' | 'alcove' | 'out' }
export function doorFrame(run: DoorRun): DoorFrame {
  const d = run.door, t = run.t, through = d.to !== null;
  const mid = through ? DOOR.turnT : DOOR.alcoveT, total = DOOR.inT + mid + DOOR.outT;
  const out = through ? d.to! : d.x;
  if (t < DOOR.inT) return { x: d.x, centre: d.x, show: 1 - t / DOOR.inT, done: false, phase: 'in' };
  if (t < DOOR.inT + mid) {
    const u = (t - DOOR.inT) / mid, e = u * u * (3 - 2 * u);
    return { x: d.x, centre: through ? d.x + (out - d.x) * e : d.x, show: 0, done: false, phase: through ? 'turn' : 'alcove' };
  }
  if (t < total) return { x: out, centre: out, show: (t - DOOR.inT - mid) / DOOR.outT, done: false, phase: 'out' };
  return { x: out, centre: out, show: 1, done: true, phase: 'out' };
}

/** the kit's check on a spire's doors: each stands on a floor of a ring; a door through comes out half a turn round (within a mouth's half
 *  width), on the same ring, on a floor; named by the door's x (empty: none) */
export function spireDoorFaults(s: SpireSpec, floors: ReadonlyArray<{ x: number; y: number; width: number; type?: string }>): string[] {
  const out: string[] = [];
  const c = circ(s), on = (x: number, y: number) => floors.some((p) => p.y === y && p.x <= x - DOOR.half && p.x + p.width >= x + DOOR.half);
  for (const d of s.doors ?? []) {
    const at = `the door at x ${Math.round(d.x)} (floor ${d.y})`;
    if (Math.abs(((s.ringY - d.y) / s.ringH) - Math.round((s.ringY - d.y) / s.ringH)) > 1e-6) out.push(`${at} is not on a ring's floor`);
    if (!on(d.x, d.y)) out.push(`${at} stands on no floor the width of its mouth`);
    if (d.to === null) continue;
    if (Math.abs(Math.abs(d.to - d.x) - c / 2) > DOOR.half) out.push(`${at} comes out at x ${Math.round(d.to)}, not half a turn round (${Math.round(c / 2)} px)`);
    if (!on(d.to, d.y)) out.push(`${at}: its far mouth at x ${Math.round(d.to)} stands on no floor`);
  }
  return out;
}
