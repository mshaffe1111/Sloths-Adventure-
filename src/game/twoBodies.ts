/**
 * twoBodies — TWO FRIENDS THAT HAVE BEEN WAITING FOR THEIR HEADS (7-4 "Two heads, one sloth", Matt's pick of 12-23; SCOUT-W7's page w7-4-two-heads; ENG-STEPFOOT). Two great stone bodies sit
 * side by side, headless, one hand in the lap and one held out open on the floor. A head comes to rest in its own hand (whoever rolls it: HeadGiver), rolls up the arm and sits down on its neck
 * (the three-cornered one must turn once more); a breath goes by (faceStone.ts), it opens its eyes. The only one looks at the empty shoulders beside it and pats them: go and get the other. When
 * both are whole they look at each other, stand up, and hold FOUR PALMS between them, one over the other, left friend, right friend, left, right. He treads on one, and a breath later it goes up:
 * from there he is on to the other friend's. So he climbs between two, and nobody lifts him out. Nothing hurts; off a palm he lands on the floor, and each goes down a breath after he has left it.
 * Once he is out they sit down close together, their heads leaning, asleep.
 * Pure; run by pieces/twoBodiesPiece.ts, laid by direct/lay.ts Beat.twoBodies. It names no stage.
 */
import type { Platform } from './types.ts';

/** who brings the heads (0 the round one, 1 the three-cornered): null until head n lies still in its hand, then once where its middle is and how far round it has gone. From then on it is the body's */
export interface HeadGiver { takeHead(n: 0 | 1): { x: number; y: number; turn: number } | null }

export const TWO = {
  /** a head is so high and wide (px); it goes down into its collar so far */
  head: 128, sinks: 8,
  /** each neck this far from the middle, and over the floor as it sits, and as it stands; asleep they have moved in to here */
  neck: 170, sits: 230, stands: 360, close: 80,
  /** the open hand on the floor, where a head comes to rest: this far from the middle */
  home: 330,
  /** their laps, over the floor, and half as wide (floors till they stand) */
  lap: 72, lapHalf: 60,
  /** the palms: how high each lies over the floor, and how much it goes up. The next one's low place is out of reach from a low one by any jump (his highest on Easy 214, and 26 more by a lip), and
   *  one plain hop over it once that is up; in two columns this far from the middle; half as wide */
  low: [16, 266, 516, 766], rise: 160, col: 58, half: 40,
  /** a petal over each low palm (px) */
  petal: 100,
  /** the edge he climbs out by, over the floor: out of reach from the last palm while it is low, and one easy double jump over it when it is up */
  sky: [1010, 1070],
  /** no floor of the level's within this of their middle (px) between their floor and that edge: it would be a step past them */
  clear: 590,
  /** a head rolls up the arm; settles; the three-cornered one sits crooked for so long, and turns; an eye opens; a look at each other; they stand, or sit down; a palm goes up, or down (s) */
  rolls: 0.9, settle: 0.45, crooked: 0.55, turns: 0.35, opens: 0.35, looks: 1.1, stand: 1.1, moves: 0.5,
  /** alone: so often it pats the empty shoulders (twice), and looks round at him for so long (s) */
  pats: 3.4, glance: 1.1,
} as const;
/** how long head n takes from its hand till it sits right (s) */
export const seated = (n: 0 | 1): number => TWO.rolls + TWO.settle + (n ? TWO.crooked + TWO.turns : 0);
/** which column palm k stands in: the left friend's, or the right one's */
export const side = (k: number): -1 | 1 => (k % 2 ? 1 : -1);

/** `x`: the middle between them; `floor`: what they sit on; `sky`: the edge he climbs out by (the beat's own floor) */
export interface TwoBodiesRow { x: number; floor: number; sky: number }
/** the ids of their platforms: laps (till they stand), and the four palms (gone till they are held out) */
export interface TwoBodiesLaid extends TwoBodiesRow { laps: readonly number[]; palms: readonly number[] }

export function twoBodiesFaults(r: TwoBodiesRow, floors: ReadonlyArray<{ x0: number; x1: number; y: number }>): string[] {
  const out: string[] = [], at = `the two bodies at x ${r.x}`, sky = r.floor - r.sky, a = r.x - TWO.home - TWO.head / 2, b = r.x + TWO.home + TWO.head / 2;
  let x = a;
  for (const q of floors.filter((k) => Math.abs(k.y - r.floor) < 1).sort((p, k) => p.x0 - k.x0)) if (q.x0 <= x + 1) x = Math.max(x, q.x1);
  if (x < b) out.push(`${at}: no floor laid at y ${r.floor} from hand to hand, x ${a} to ${b}`);
  if (!(sky >= TWO.sky[0] && sky <= TWO.sky[1])) out.push(`${at}: the edge he climbs out by is ${sky} px over their floor: ${TWO.sky[0]} to ${TWO.sky[1]}, out of reach from the last palm while it is low and within it when it is up`);
  if (!floors.some((q) => Math.abs(q.y - r.sky) < 1 && Math.max(q.x0 - (r.x + TWO.col + TWO.half), r.x + TWO.col - TWO.half - q.x1) < 110)) out.push(`${at}: no edge laid at y ${r.sky} within 110 px of the last palm`);
  const step = floors.find((q) => q.y < r.floor - 1 && q.y > r.sky + 1 && q.x1 > r.x - TWO.clear && q.x0 < r.x + TWO.clear);
  if (step) out.push(`${at}: a floor at y ${step.y}, x ${step.x0} to ${step.x1}, is a step past them: none within ${TWO.clear} px between their floor and the edge`);
  return out;
}

export function layTwoBodies(r: TwoBodiesRow, put: (p: Omit<Platform, 'id'>) => Platform): TwoBodiesLaid {
  const top = (x: number, y: number, half: number, more: object) => put({ x: x - half, y, width: half * 2, height: 18, type: 'solid', art: 'kit', ...more } as Omit<Platform, 'id'>).id;
  return { ...r, laps: [-1, 1].map((d) => top(r.x + d * TWO.neck, r.floor - TWO.lap, TWO.lapHalf, {})), palms: TWO.low.map((y, k) => top(r.x + side(k) * TWO.col, r.floor - y, TWO.half, { broken: true, rises: true })) };
}

/** one palm: it lies low; trodden on, it goes up a breath later, on it or not; it stays while he is on it and a breath longer, and goes down */
export class Palm {
  phase: 'low' | 'trod' | 'rises' | 'up' | 'falls' = 'low';
  t = 0;
  /** 0 low .. 1 up */
  u = 0;
  constructor(readonly breath: number) {}
  step(dt: number, on: boolean): 'trod' | 'rises' | 'up' | 'falls' | 'low' | null {
    const eps = dt * 0.01, go = <T extends Palm['phase']>(p: T): T => { this.phase = p; this.t = 0; return p; };
    this.t += dt;
    if (this.phase === 'low') return on ? go('trod') : null;
    if (this.phase === 'trod') return this.t >= this.breath - eps ? go('rises') : null;
    if (this.phase === 'rises') { this.u = Math.min(1, this.u + dt / TWO.moves); return this.u >= 1 - 1e-6 ? ((this.u = 1), go('up')) : null; }
    if (this.phase === 'up') { if (on) this.t = 0; return this.t >= this.breath - eps ? go('falls') : null; }
    this.u = Math.max(0, this.u - dt / TWO.moves);
    return this.u <= 1e-6 ? ((this.u = 0), go('low')) : null;
  }
}

export type PairPhase = 'waits' | 'looks' | 'stands' | 'holds' | 'sits' | 'sleeps';
export type PairEvent = { what: 'home' | 'click' | 'wakes'; n: 0 | 1 } | { what: 'looks' | 'stands' | 'holds' | 'sits' | 'sleeps' | 'again' } | { what: 'trod' | 'rises' | 'up' | 'falls' | 'low'; palm: number };
export class Pair {
  /** seconds since each one's head came into its hand; NaN: it has none */
  since: [number, number] = [NaN, NaN];
  phase: PairPhase = 'waits';
  /** seconds in this phase; how far they stand (0..1), and how close together they have sat down (0..1) */
  t = 0; up = 0; close = 0;
  palms: Palm[];
  /** seconds he has been out of here, or back in it */
  private gone = 0; private back = 0;
  constructor(readonly breath: number) { this.palms = TWO.low.map(() => new Palm(breath)); }
  home(n: 0 | 1): boolean { return !Number.isNaN(this.since[n]); }
  /** its breath is out and it has its eyes open */
  awake(n: 0 | 1): boolean { return this.home(n) && this.since[n] >= seated(n) + this.breath; }
  private go(phase: PairPhase, out: PairEvent[], what: 'looks' | 'stands' | 'holds' | 'sits' | 'sleeps' | 'again') { this.phase = phase; this.t = 0; out.push({ what }); }
  /** `got`: head n has come into its hand this step; `on`: the palm he stands on, or -1; `away`: he stands on the edge up there */
  step(dt: number, got: readonly [boolean, boolean], on: number, away: boolean): PairEvent[] {
    const out: PairEvent[] = [], eps = dt * 0.01;
    for (const n of [0, 1] as const) {
      const was = this.awake(n), s = this.since[n];
      if (got[n] && !this.home(n)) { this.since[n] = 0; out.push({ what: 'home', n }); } else if (this.home(n)) this.since[n] += dt;
      if (s < seated(n) && this.since[n] >= seated(n)) out.push({ what: 'click', n });
      if (!was && this.awake(n)) out.push({ what: 'wakes', n });
    }
    this.t += dt;
    this.gone = away ? this.gone + dt : 0;
    this.back = away ? 0 : this.back + dt;
    const p = this.phase;
    if (p === 'waits') { if (this.awake(0) && this.awake(1) && Math.min(this.since[0] - seated(0), this.since[1] - seated(1)) >= this.breath + TWO.opens) this.go('looks', out, 'looks'); }
    else if (p === 'looks') { if (this.t >= TWO.looks - eps) this.go('stands', out, 'stands'); }
    else if (p === 'stands') { this.up = Math.min(1, this.up + dt / TWO.stand); this.close = Math.max(0, this.close - dt / TWO.stand); if (this.up >= 1 - 1e-6) { this.up = 1; this.close = 0; this.go('holds', out, 'holds'); } }
    else if (p === 'holds') {
      this.palms.forEach((q, k) => { const e = q.step(dt, on === k); if (e) out.push({ what: e, palm: k }); });
      if (this.gone >= this.breath - eps) { this.palms = TWO.low.map(() => new Palm(this.breath)); this.go('sits', out, 'sits'); }
    } else if (p === 'sits') { this.up = Math.max(0, this.up - dt / TWO.stand); this.close = 1 - this.up; if (this.up <= 1e-6) { this.up = 0; this.close = 1; this.go('sleeps', out, 'sleeps'); } }
    // (he has come down to them again: a breath, and they are there for him again)
    if ((this.phase === 'sits' || this.phase === 'sleeps') && this.back >= this.breath - eps) this.go('stands', out, 'again');
    return out;
  }
}

export const ease = (u: number) => { const v = Math.max(0, Math.min(1, u)); return v * v * (3 - 2 * v); };
/** how high palm k is over their floor (px) */
export const palmUp = (p: Pair, k: number): number => TWO.low[k] + TWO.rise * ease(p.palms[k].u);
/** what head n does: how far up its arm it has rolled (0..1); how deep it sits in its collar (0..1); how far round it is off (rad); how hard it has come down (0..1); its eyes open (0..1), and at whom;
 *  how far it leans on its friend (0..1); how far its friend's empty shoulders are patted (0..1) */
export interface HeadLook { climb: number; sunk: number; off: number; press: number; open: number; at: 'friend' | 'him'; lean: number; pat: number }
export function headLook(p: Pair, n: 0 | 1): HeadLook {
  const s = p.since[n], down = s - TWO.rolls, crook = n ? 1.05 * (1 - ease((down - TWO.settle - TWO.crooked) / TWO.turns)) : 0;
  const o: HeadLook = { climb: ease(s / TWO.rolls), sunk: n ? 0.35 * ease(down / TWO.settle) + 0.65 * ease((down - TWO.settle - TWO.crooked - TWO.turns + 0.1) / 0.12) : ease(down / TWO.settle), off: crook, press: 0, open: 0, at: 'friend', lean: p.close, pat: 0 };
  const hit = s - seated(n) + (n ? 0.05 : TWO.settle);
  if (hit > 0 && hit < 0.4) o.press = Math.sin((hit / 0.4) * Math.PI);
  if (!p.awake(n)) return o;
  const w = s - seated(n) - p.breath, f = (1 - n) as 0 | 1;
  o.open = ease(w / TWO.opens);
  if (p.phase === 'waits' && !p.home(f)) {
    // (at the empty shoulders beside it, and a pat on them, twice; then round at him; and again)
    const k = w % TWO.pats, on = w > 0.8 ? k - 0.8 : -1;
    o.at = k > TWO.pats - TWO.glance ? 'him' : 'friend';
    o.pat = on > 0 && on < 1.2 ? Math.min(1, on / 0.2, (1.2 - on) / 0.2) * (0.75 + 0.25 * Math.abs(Math.cos((on / 0.6) * Math.PI))) : 0;
  } else if (p.phase === 'holds' || (p.phase === 'stands' && p.t > 0.5)) o.at = 'him';
  else if (p.phase === 'sits') { o.at = 'him'; o.open *= 0.35 + 0.65 * p.up; }
  else if (p.phase === 'sleeps') o.open = 0.35 * (1 - ease(p.t / 0.8));
  return o;
}
