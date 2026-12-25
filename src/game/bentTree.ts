/**
 * bentTree — A TREE HE BENDS AND IS THROWN BY (ENG-STEPFOOT): a thumb pulls anywhere on the glass and the tree's tip, he on it, goes with the pull; it lifts, the
 * tree whips up straight and he flies the other way. Its one rule: TWICE AS FAR BENT IS TWICE AS FAR THROWN, always from the same place (the tip as the tree stands
 * straight), so all there is to say about a throw is how far it was bent, and to which side. No line of flight is drawn, ever. Pure numbers; pieces/bentTreePiece.ts runs it.
 */
import { PHYS } from './physics.ts';
import type { ThumbReader } from './thumbs.ts';

export interface BentTreeRow {
  /** its foot */
  x: number; floor: number;
  /** a throw from the full bend lands this far off on its own level (px) */
  far: number;
  /** 'far': the pull says how far and to which side, and the throw's slope is the tree's own; 'aim': its direction is the throw's, too */
  way?: 'far' | 'aim';
  /** the place he let go stays marked: a leaf off the tip lies under it */
  leaf?: true;
  /** thrown onto here (px off its foot), the level is done (a stage that ends by itself) */
  goal?: { x0: number; x1: number };
}
export const BENT = {
  /** its height, tip to foot */ tall: 150,
  /** css px of pull for the full bend; under `dead` the tree only sways, and nobody is thrown */ pull: 150, dead: 20,
  /** the tip at the full bend: this far out and this far down, evenly all the way, so a little further bent is seen (px) */ out: 128, dip: 122,
  /** the throw's slope over level ground (rad) */ slope: 1.0,
  /** from let go to thrown (s) */ whip: 0.1,
  /** a finger down and up this soon that went nowhere is a tap (ms): nobody is thrown by it */ tap: 280,
} as const;

export interface Pull { /** 0..1 of the full bend */ k: number; /** the side the tip goes to */ side: -1 | 1; /** the pull's own direction, the throw's reversed (rad, 0 to the right, down is up) */ turn: number }
/** what a pull of (dx, dy) css px says; null under the dead zone. Straight down bends it back from where he looks */
export function pullOf(dx: number, dy: number, facing: 1 | -1): Pull | null {
  const len = Math.hypot(dx, dy);
  if (len < BENT.dead) return null;
  const side = Math.abs(dx) < 6 ? (-facing as -1 | 1) : dx < 0 ? -1 : 1;
  return { k: Math.min(1, (len - BENT.dead) / (BENT.pull - BENT.dead)), side, turn: Math.atan2(dy, -dx) };
}
/** the tip, bent `k` to `side` (from the foot) */
export function tipAt(k: number, side: -1 | 1): { x: number; y: number } {
  return { x: side * BENT.out * k, y: -BENT.tall + BENT.dip * k };
}
/** how far off a throw at (vx, vy up) comes down to a floor `down` px under where it began */
export function landsAt(vx: number, up: number, down: number, dt = 1 / 120): number {
  let x = 0, y = 0, vy = -up;
  for (let i = 0; i < 1200; i++) { vy = Math.min(PHYS.maxFall, vy + (vy < 0 ? PHYS.gravUp : PHYS.gravDown) * dt); x += vx * dt; y += vy * dt; if (vy > 0 && y >= down) return x; }
  return x;
}
/** the speed that throws him `far` px at this slope, from the straight tip to the tree's own level */
export function speedFor(far: number, slope: number): number {
  let lo = 0, hi = 4000;
  for (let i = 0; i < 40; i++) { const v = (lo + hi) / 2; if (landsAt(v * Math.cos(slope), v * Math.sin(slope), BENT.tall) < far) lo = v; else hi = v; }
  return hi;
}
/** the throw a pull ends in */
export function throwOf(row: BentTreeRow, p: Pull): { vx: number; up: number } {
  if (row.way === 'aim') { const v = speedFor(row.far, BENT.slope) * Math.sqrt(p.k), a = Math.min(Math.PI - 0.05, Math.max(0.05, p.turn)); return { vx: Math.cos(a) * v, up: Math.sin(a) * v }; }
  const v = speedFor(row.far * p.k, BENT.slope);
  return { vx: -p.side * Math.cos(BENT.slope) * v, up: Math.sin(BENT.slope) * v };
}

/** ONE THUMB PULLS, from wherever it lies; a second finger is not looked at */
export class PullThumb implements ThumbReader {
  private id: number | null = null;
  private x0 = 0; private y0 = 0; private t0 = 0; private wide = 0;
  dx = 0; dy = 0;
  /** let go with this pull, or tapped, and nobody has looked yet */
  let: { dx: number; dy: number } | null = null;
  tapped = false;
  down(id: number, x: number, y: number, t: number) { if (this.id !== null) return; this.id = id; this.x0 = x; this.y0 = y; this.t0 = t; this.dx = this.dy = this.wide = 0; }
  move(id: number, x: number, y: number) { if (id !== this.id) return; this.dx = x - this.x0; this.dy = y - this.y0; this.wide = Math.max(this.wide, Math.hypot(this.dx, this.dy)); }
  up(id: number, t: number) { if (id !== this.id) return; this.id = null; if (this.wide < 12 && t - this.t0 <= BENT.tap) this.tapped = true; else this.let = { dx: this.dx, dy: this.dy }; this.dx = this.dy = 0; }
  reset() { this.id = null; this.let = null; this.tapped = false; this.dx = this.dy = 0; }
}
