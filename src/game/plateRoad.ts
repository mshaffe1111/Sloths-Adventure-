/**
 * plateRoad — THE CRUST UNDER HIS ORDINARY FEET (World 9, 9-5; ENG-W5H): a road of plates over lava, each one FlipStep: red till something has landed on it, then black, and red again at the
 * next landing. He runs and jumps as ever. Red holds him FLIP.hold s and sinks; black holds. So the way he came is black behind him, and going home over it he turns it red again.
 *   THE LIZARD (`lizard`): it hops ahead of him from plate to plate, never far, and its landings count too: on a road that begins black it leaves red, and his own landing makes that hold him.
 *   THE LAVA (`lava`): who falls is back on the last plate or rock that held him, his plates as he left them, that one black under him. A heart on Normal, nothing on Easy.
 * Pure but for the platforms the engine gave it; run by pieces/flipPiece.ts, laid by direct/lay.ts Beat.flips (a wall's `road` is the way to it).
 */
import { FLIP, FlipStep, LIZARD, type FlipPlace, type LizardRun } from './flipStep.ts';
import type { Platform } from './types.ts';

export const PLATE = {
  /** off a plate for less than this he never left it (s) */ skip: 0.07,
  /** so far under the lava's top his feet are when it has him (px) */ under: 14,
  /** so far in from a rock's end he is put back (px) */ inside: 34,
  /** the lizard goes on when he is this near it (px), and has sat so long (s) */ near: 330, sits: 0.32,
} as const;
export interface PlateSpot extends FlipPlace { black?: true; /** it has a foot: red too it holds him */ holds?: true }
/** the way to a wall: he is set down on it at `from` by the wall before (unset: he walks into the level on it), and steps on the lift at `lift` (unset: the wall stands at its end, on the ground) */
export interface RoadRow { from?: { x: number; floor: number }; lift?: { x: number; floor: number }; lava: number; x0: number; x1: number; plates: PlateSpot[];
  /** where it waits, and the plates it takes, in order; last it goes home here */
  lizard?: { at: FlipPlace; takes: number[]; home: FlipPlace };
  /** the plates among the stage's platforms (direct/lay.ts) */
  ids?: number[] }
export type RoadSay = 'black' | 'red' | 'tick' | 'sink' | 'itBlack' | 'itRed' | 'hops' | 'fell';
interface Him { x: number; y: number; vy: number; grounded: boolean }

export class PlateRoad {
  steps: FlipStep[];
  readonly says: RoadSay[] = [];
  /** the plate he is on, or was last, and how long he has been off it (s) */
  on = -1;
  private off = 0;
  /** what held him last: a plate, or a place on rock */
  last: { plate: number } | FlipPlace | null = null;
  lizard: LizardRun | null = null;
  /** how many of its plates it has taken */
  went = 0;
  /** landings, and falls, for the tests */
  landed = 0; fell = 0;
  constructor(readonly row: RoadRow, readonly easy: boolean) { this.steps = this.fresh(); this.lizard = this.sits(); }
  private fresh() { return this.row.plates.map((q) => new FlipStep(!q.black, !!q.holds)); }
  private sits(): LizardRun | null { const l = this.row.lizard; this.went = 0; return l ? { phase: 'home', t: 0, x: l.at.x, y: l.at.y, x0: l.at.x, y0: l.at.y } : null; }
  /** the way the lizard hops now */
  get way(): 1 | -1 { const r = this.row.lizard!, k = r.takes[this.went], b = k === undefined ? r.home : this.row.plates[k]; return b.x < this.lizard!.x0 ? -1 : 1; }
  get hold(): number { return this.easy ? FLIP.hold.easy : FLIP.hold.normal; }
  /** a life lost: the road as it was */
  again(tiles: ReadonlyArray<Platform | undefined>) { this.steps = this.fresh(); this.lizard = this.sits(); this.on = -1; this.last = null; for (const q of tiles) if (q) q.broken = false; }
  /** one step; `standing`: the platform he stands on. True as the lava has him */
  step(dt: number, p: Him, standing: number, tiles: ReadonlyArray<Platform | undefined>, floors: readonly Platform[]): boolean {
    const i = p.grounded ? tiles.findIndex((q) => q && q.id === standing) : -1;
    if (i >= 0) {
      if (i !== this.on || this.off > PLATE.skip) { const s = this.steps[i]; s.land(); this.landed++; this.says.push(s.red ? 'red' : 'black'); }
      this.on = i; this.off = 0; this.last = { plate: i };
    } else {
      this.off += dt;
      const f = p.grounded ? floors.find((q) => q.id === standing) : undefined;
      if (f) { this.on = -1; this.last = { x: Math.max(f.x + Math.min(PLATE.inside, f.width / 2), Math.min(f.x + f.width - Math.min(PLATE.inside, f.width / 2), p.x)), y: f.y }; }
    }
    this.steps.forEach((s, k) => {
      const was = s.heat, q = tiles[k];
      if (s.step(dt, k === i, this.hold)) { this.says.push('sink'); if (q) q.broken = true; }
      else if (q && q.broken && s.there) q.broken = false;
      else if (s.heat > 0 && Math.floor((s.heat / this.hold) ** 1.5 * 6) !== Math.floor((was / this.hold) ** 1.5 * 6)) this.says.push('tick');
    });
    this.stepLizard(dt, p);
    if (p.grounded || p.y < this.row.lava + PLATE.under || p.x < this.row.x0 || p.x > this.row.x1 || !this.last) return false;
    this.fell++; this.says.push('fell');
    return true;
  }
  /** where he comes back to: the plate that held him last is there, and black */
  back(tiles: ReadonlyArray<Platform | undefined>): FlipPlace {
    const l = this.last!;
    if (!('plate' in l)) return l;
    const s = this.steps[l.plate], q = tiles[l.plate];
    s.gone = NaN; s.heat = 0; s.red = false; s.since = 0; if (q) q.broken = false;
    this.on = l.plate; this.off = 0;
    return this.row.plates[l.plate];
  }
  private stepLizard(dt: number, p: Him) {
    const l = this.lizard, r = this.row.lizard;
    if (!l || !r) return;
    l.t += dt;
    if (l.phase === 'home') {
      if (this.went > r.takes.length || l.t < PLATE.sits || Math.abs(p.x - l.x) > PLATE.near || Math.abs(p.y - l.y) > 260) return;
      Object.assign(l, { phase: 'over', t: 0, x0: l.x, y0: l.y }); this.says.push('hops');
    }
    if (l.phase !== 'over') return;
    const to = r.takes[this.went], b = to === undefined ? r.home : this.row.plates[to], u = Math.min(1, l.t / LIZARD.hop);
    l.x = l.x0 + (b.x - l.x0) * u; l.y = l.y0 + (b.y - l.y0) * u - LIZARD.over * 4 * u * (1 - u);
    if (u < 1) return;
    this.went++; Object.assign(l, { phase: 'home', t: 0 });
    if (to === undefined) return;
    const s = this.steps[to]; s.land(); this.says.push(s.red ? 'itRed' : 'itBlack');
  }
}

/** what is wrong with a road, in words */
export function roadFaults(r: RoadRow, floors: ReadonlyArray<{ x0: number; x1: number; y: number }>): string[] {
  const out: string[] = [], at = `the road of plates at x ${r.x0}..${r.x1}`, under = (q: { x: number; floor: number }) => floors.some((f) => Math.abs(f.y - q.floor) < 1 && f.x0 <= q.x - FLIP.w / 2 + 1 && f.x1 >= q.x + FLIP.w / 2 - 1);
  if (r.from && !under(r.from)) out.push(`${at}: no rock under the place he is set down (${r.from.x}, ${r.from.floor})`);
  if (r.lift && !under(r.lift)) out.push(`${at}: no rock under its lift (${r.lift.x}, ${r.lift.floor})`);
  for (const q of r.plates) {
    if (q.y > r.lava - FLIP.thin - 40) out.push(`${at}: the plate at ${q.x}, ${q.y} lies in the lava`);
    if (q.x < r.x0 || q.x > r.x1) out.push(`${at}: the plate at ${q.x} is off it`);
    if (r.plates.some((b) => b !== q && Math.abs(b.y - q.y) < 60 && Math.abs(b.x - q.x) < FLIP.w)) out.push(`${at}: two plates in one place at ${q.x}, ${q.y}`);
  }
  for (const k of r.lizard?.takes ?? []) if (!r.plates[k]) out.push(`${at}: the lizard takes plate ${k}, and there is none`);
  return out;
}
