/**
 * plateRoad — THE CRUST UNDER HIS ORDINARY FEET (World 9, 9-5; ENG-W5H): a road of plates over lava, each one FlipStep: red till something has landed on it, then black, and red again at the
 * next landing. He runs and jumps as ever. Red holds him FLIP.hold s and sinks; black holds. So the way he came is black behind him, and going home over it he turns it red again.
 *   THE LIZARD (`lizard`): it hops ahead of him from plate to plate, never far, and its landings count too: on a road that begins black it leaves red, and his own landing makes that hold him.
 *   THE LAVA (`lava`): who falls is back on the last plate or rock that held him, his plates as he left them, that one black under him. A heart on Normal, nothing on Easy.
 *   THE BOULDER (`chase`): the wall's own hunter on a road: from its end it comes at him, plate by plate, two beats a hop, and turns what it lands on. He may jump on it: it throws him up, and it is
 *   cold for three beats, from whatever side he comes at it. It has him when it lands on the plate he stands on, and only then: back to the rock at the road's turn, and it begins again; each time it is slower.
 *   THE NET (`net`): stones a step under the way back, one in each gap. They come up as he first stands on it, and red as any: who misses a hop there lands on one, turns it black, and is one hop from the way, not a road.
 *   Each miss counts as the boulder's own catch does for its HELP: slower beats, then it waits till he has stood, then it sleeps.
 * Pure but for the platforms the engine gave it; run by pieces/flipPiece.ts, laid by direct/lay.ts Beat.flips (a wall's `road` is the way to it).
 */
import { BOULDER, FLIP, FlipStep, LIZARD, slowed, WHY, type BoulderRun, type FlipPlace, type LizardRun } from './flipStep.ts';
import type { Platform } from './types.ts';

export const PLATE = {
  /** off a plate for less than this he never left it (s) */ skip: 0.07,
  /** so far under the lava's top his feet are when it has him (px) */ under: 14,
  /** so far in from a rock's end he is put back (px) */ inside: 34,
  /** the lizard goes on when he is this near it (px), and has sat so long (s) */ near: 330, sits: 0.32,
  /** the boulder comes when he is so near the first of its plates (px); it throws him up so fast (px/s) */ wakes: 620, throws: 760,
  /** HELP: when it has had him, or he has missed, so often, it is tired: it sleeps where it is. One time fewer: it leaps at him only when he has stood so long (s), and it waits so long for that at the most (s: who hops on the spot is not to wait for ever) */ tires: 3, stood: 1, waits: 3,
  /** the net's stones come up in so long, so long after one another (s) */ rises: 0.4, apart: 0.07,
} as const;
export interface PlateSpot extends FlipPlace { black?: true; /** it has a foot: red too it holds him */ holds?: true }
/** the way to a wall: he is set down on it at `from` by the wall before (unset: he walks into the level on it), and steps on the lift at `lift` (unset: the wall stands at its end, on the ground) */
export interface RoadRow { from?: { x: number; floor: number }; lift?: { x: number; floor: number }; lava: number; x0: number; x1: number; plates: PlateSpot[];
  /** where it waits, and the plates it takes, in order; last it goes home here */
  lizard?: { at: FlipPlace; takes: number[]; home: FlipPlace };
  /** the plates it goes by, from its end to where he comes from; and where he is set back */
  chase?: { by: number[]; home: FlipPlace };
  /** stones a step under the way back, in its gaps: not there till he has stood on one of `on` */
  net?: { plates: number[]; on: number[] };
  /** THE FIRST ROAD: its lava costs no heart on Normal either, he only stands again where he left: here he learns that red sinks */
  free?: true;
  /** the plates among the stage's platforms (direct/lay.ts) */
  ids?: number[] }
export type RoadSay = 'warns' | 'black' | 'red' | 'tick' | 'sink' | 'itBlack' | 'itRed' | 'hops' | 'fell' | 'leap' | 'comes' | 'cold' | 'wakes' | 'caught';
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
  /** the boulder, and which of its plates it is on */
  it: BoulderRun | null = null;
  private place = 0;
  /** he has just been thrown up off its back */
  thrown = false;
  /** how many of its plates it has taken */
  went = 0;
  /** how often it has had him */
  had = 0;
  /** how often he has missed a hop and come down on the net; how long it has been up (s; NaN: not yet); how long he has stood where he is (s) */
  missed = 0; netted = NaN; private stood = 0; private waited = 0;
  /** he has been at the road's turn: from then on a life lost begins there (its flag), and the way out stays as it is */
  turned = false;
  /** the boulder as it came down on him, till he is back: who took his heart is still there to be seen */
  took: BoulderRun | null = null;
  /** landings, and falls, for the tests */
  landed = 0; fell = 0;
  constructor(readonly row: RoadRow, readonly easy: boolean) { this.steps = this.fresh(); this.lizard = this.sits(); this.starts(); }
  private starts() { const c = this.row.chase, q = c && this.row.plates[c.by[0]]; this.place = 0; this.it = q ? { at: c.by[0], phase: 'away', t: 0, to: c.by[0], x: q.x, y: q.y - 900 } : null; }
  get beatS(): number { return (this.easy ? BOULDER.beat.easy : BOULDER.beat.normal) * slowed(this.lost); }
  /** how often this road has cost him something: the boulder, or a step down */
  get lost(): number { return this.had + this.missed; }
  /** a stone of the net that is not up yet */
  hidden(k: number): boolean { return Number.isNaN(this.netted) && !!this.row.net?.plates.includes(k); }
  /** how far up a plate is, 0..1, for the picture */
  risen(k: number): number { const i = this.row.net?.plates.indexOf(k) ?? -1; return i < 0 ? 1 : Number.isNaN(this.netted) ? 0 : Math.max(0, Math.min(1, (this.netted - i * PLATE.apart) / PLATE.rises)); }
  /** (as a wall's boulder is asked, for its picture) */
  every(): number { return BOULDER.every; }
  till(it: BoulderRun): number { return it.nap ?? BOULDER.cold * this.beatS; }
  /** the plate it goes to next: one nearer to him along the road; while he is on none of them, back to its end */
  aimOf(_it: BoulderRun): number { const by = this.row.chase!.by, him = !by.includes(this.on) ? 0 : by.reduce((b, k, i) => (Math.abs(this.row.plates[k].x - this.himX) < Math.abs(this.row.plates[by[b]].x - this.himX) ? i : b), 0); return by[Math.max(0, Math.min(by.length - 1, this.place + Math.sign(him - this.place)))]; }
  eyesOf(it: BoulderRun): number { return it.phase === 'leap' ? it.to : this.aimOf(it); }
  private himX = 0;
  private fresh() { return this.row.plates.map((q) => new FlipStep(!q.black, !!q.holds)); }
  private sits(): LizardRun | null { const l = this.row.lizard; this.went = 0; return l ? { phase: 'home', t: 0, x: l.at.x, y: l.at.y, x0: l.at.x, y0: l.at.y } : null; }
  /** the way the lizard hops now */
  get way(): 1 | -1 { const r = this.row.lizard!, k = r.takes[this.went], b = k === undefined ? r.home : this.row.plates[k]; return b.x < this.lizard!.x0 ? -1 : 1; }
  get hold(): number { return this.easy ? FLIP.hold.easy : FLIP.hold.normal; }
  /** the plate of its road he comes to next on his way home (null: he is past the last) */
  ahead(x: number): FlipPlace | null { const by = this.row.chase?.by; if (!by) return null; const P = this.row.plates, way = Math.sign(P[by[0]].x - P[by[by.length - 1]].x); const q = by.map((k) => P[k]).filter((a) => (a.x - x) * way > FLIP.w / 2); return q.length ? q.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a)) : null; }
  /** a life lost: the road as it was; once he has been at the turn, only the way back: the plates of the way out as he left them, all there, and the lizard at home, for nobody waits for him back there (ENG-W9FIRE's thumb stood 200 s) */
  again(tiles: ReadonlyArray<Platform | undefined>) {
    const l = this.row.lizard, old = this.steps; this.steps = this.fresh(); this.lizard = this.sits(); this.starts();
    if (this.turned && l) {
      const back = new Set([...(this.row.chase?.by ?? []), ...(this.row.net?.plates ?? []), ...(this.row.net?.on ?? [])]); old.forEach((s, k) => { if (!back.has(k)) this.steps[k].red = s.red; });
      this.went = l.takes.length + 1; this.lizard = { phase: 'home', t: 0, x: l.home.x, y: l.home.y, x0: l.home.x, y0: l.home.y };
    }
    this.netted = NaN; this.on = -1; this.last = this.took = null; for (const q of tiles) if (q) q.broken = false; }
  /** one step; `standing`: the platform he stands on. True as the lava has him */
  step(dt: number, p: Him, standing: number, tiles: ReadonlyArray<Platform | undefined>, floors: readonly Platform[]): boolean {
    const i = p.grounded ? tiles.findIndex((q) => q && q.id === standing) : -1;
    const net = this.row.net;
    if (net) { if (Number.isNaN(this.netted)) { if (net.on.includes(i)) this.netted = 0; } else this.netted += dt; for (const k of net.plates) if (tiles[k] && this.steps[k].there) tiles[k]!.broken = this.hidden(k); }
    this.stood = i >= 0 && i === this.on && this.off === 0 ? this.stood + dt : 0;
    if (i >= 0) {
      if (net?.plates.includes(i) && i !== this.on && !net.plates.includes(this.on)) this.missed++;
      if (i !== this.on || this.off > PLATE.skip) { const s = this.steps[i]; s.land(); this.landed++; this.says.push(s.red ? 'red' : 'black'); }
      this.on = i; this.off = 0; this.last = { plate: i };
    } else {
      this.off += dt;
      const f = p.grounded ? floors.find((q) => q.id === standing && q.y < this.row.lava) : undefined;
      if (f && this.row.chase && p.x > this.row.chase.home.x - 60 && Math.abs(f.y - this.row.chase.home.y) < 200) this.turned = true;
      if (f) { this.on = -1; this.last = { x: Math.max(f.x + Math.min(PLATE.inside, f.width / 2), Math.min(f.x + f.width - Math.min(PLATE.inside, f.width / 2), p.x)), y: f.y }; }
    }
    this.steps.forEach((s, k) => {
      const was = s.heat, q = tiles[k];
      if (s.step(dt, k === i, this.hold)) { this.says.push('sink'); if (q) q.broken = true; }
      else if (q && q.broken && s.there && !this.hidden(k)) q.broken = false;
      else if (s.heat >= this.hold - FLIP.warns && was < this.hold - FLIP.warns) this.says.push('warns');
      else if (s.heat > 0 && Math.floor((s.heat / this.hold) ** 1.5 * 6) !== Math.floor((was / this.hold) ** 1.5 * 6)) this.says.push('tick');
    });
    this.stepLizard(dt, p);
    if (this.stepIt(dt, p, tiles)) { this.last = this.row.chase!.home; this.fell++; this.had++; this.says.push('caught'); this.took = this.it && { ...this.it, y: this.it.y - WHY.on, look: { x: p.x, y: p.y - 40 } }; this.starts(); return true; }
    // (wherever he goes in, beyond the road's ends too, and though there is ground under the lava: READ-2 leapt off its far end and walked on along the bottom)
    if (p.y < this.row.lava + PLATE.under || !this.last) return false;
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
  /** the boulder. True: it has him */
  private stepIt(dt: number, p: Him, tiles: ReadonlyArray<Platform | undefined>): boolean {
    const it = this.it, c = this.row.chase, B = this.beatS; this.thrown = false; this.himX = p.x;
    if (!it || !c) return false;
    const P = this.row.plates, first = P[c.by[0]], home = c.home;
    if (it.phase === 'away') {
      // (he is on its road, up from its turn)
      if (Math.abs(p.x - home.x) > PLATE.wakes || p.y > home.y + 60 || !p.grounded || this.on < 0 || !c.by.includes(this.on) || this.on === c.by[0]) return false;
      it.phase = 'drop'; it.t = 0; this.says.push('comes');
    }
    it.t += dt;
    const lands = (k: number) => { it.at = k; it.phase = 'sits'; it.t = 0; it.x = P[k].x; it.y = P[k].y; const s = this.steps[k], q = tiles[k]; s.gone = NaN; if (q) q.broken = false; s.land(); this.says.push(s.red ? 'itRed' : 'itBlack'); };
    if (it.phase === 'drop') { const u = Math.min(1, it.t / BOULDER.drop); it.y = first.y - 620 * (1 - u * u); if (u >= 1) { lands(c.by[0]); this.tired(it); } }
    else if (it.phase === 'sits') {
      const every = BOULDER.every * B - BOULDER.leap, to = this.aimOf(it);
      if (this.tired(it)) return false;
      // (it has cost him twice: it lets him stand first)
      if (it.t >= every && this.lost >= PLATE.tires - 1 && this.stood < PLATE.stood && (this.waited += dt) < PLATE.waits) { it.t = every; return false; }
      if (it.t >= every) { if (to === it.at) it.t = every - 0.2; else { it.to = to; it.phase = 'leap'; it.t -= every; this.waited = 0; this.says.push('leap'); } }
    } else if (it.phase === 'cold') { if (it.t >= this.till(it)) { it.phase = 'sits'; it.t = 0; this.says.push('wakes'); } }
    // (THE ONE WAY IT HAS HIM: it comes down on the plate he stands on. What he leaps at is its back, from whatever side, as on the walls)
    else { const u = Math.min(1, it.t / BOULDER.leap), a = P[it.at], b = P[it.to]; it.x = a.x + (b.x - a.x) * u; it.y = a.y + (b.y - a.y) * u - 2 * BOULDER.over * 4 * u * (1 - u); if (u >= 1) { this.place = c.by.indexOf(it.to); lands(it.to); if (p.grounded && this.off === 0 && this.on === it.at) return true; } }
    if (it.phase !== 'sits' && it.phase !== 'cold') return false;
    // (on its back: up he goes, and it is cold)
    const over = Math.abs(p.x - it.x) <= BOULDER.r + 20 && p.y >= it.y - 2 * BOULDER.r - 6 && p.y - 66 <= it.y;
    if (p.grounded ? this.off === 0 && this.on === it.at : over && p.vy > 0) { it.phase = 'cold'; it.t = 0; const s = this.steps[it.at]; if (s.red) s.land(); this.thrown = true; this.says.push('cold'); }
    return false;
  }
  private tired(it: BoulderRun): boolean { if (this.lost < PLATE.tires) return false; it.phase = 'cold'; it.nap = Infinity; const s = this.steps[it.at]; if (s.red) s.land(); this.says.push('cold'); return true; }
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
