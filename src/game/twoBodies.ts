/**
 * twoBodies — TWO FRIENDS THAT HAVE BEEN WAITING FOR THEIR HEADS (7-4 "Two heads, one sloth", Matt's pick of 12-23; SCOUT-W7's page w7-4-two-heads; ENG-STEPFOOT). Two great stone bodies sit
 * side by side, headless, one hand in the lap and one held out open on the floor. A head comes to rest in its own hand (whoever rolls it: HeadGiver), rolls up the arm and sits down on its neck
 * (the three-cornered one must turn once more); a breath goes by (faceStone.ts), it opens its eyes. The only one looks at the empty shoulders beside it and pats them: go and get the other. When
 * both are whole they look at each other, and the three-cornered one stands up. TWO PALMS: the round one's lies on the floor; he treads on it, and a breath later its friend is standing too and
 * the palm is up; from there he is on to the other's; a breath, and up. THE VINE: as that palm goes up the round one's free hand is held out under a green vine curled up high; it comes down into
 * the hand, which draws it taut, and once he is on it the other takes hold of it too. He climbs it himself, to the edge. Nobody lifts him out. Nothing hurts; off a palm or the vine he lands on
 * the floor, and a breath later they let go, the round one sits down again, and its palm lies there. Once he is out they sit down close together, their heads leaning, asleep.
 * Pure; run by pieces/twoBodiesPiece.ts, laid by direct/lay.ts Beat.twoBodies. It names no stage.
 */
import type { Platform, Vine } from './types.ts';

/** who brings the heads (0 the round one, 1 the three-cornered): null until head n lies still in its hand, then once where its middle is and how far round it has gone. From then on it is the body's */
export interface HeadGiver { takeHead(n: 0 | 1): { x: number; y: number; turn: number } | null }

export const TWO = {
  /** a head is so high and wide (px); it goes down into its collar so far */
  head: 128, sinks: 8,
  /** each neck this far from the middle, and over the floor as it sits, and as it stands (ART-W6's KEEPER); asleep they have moved in to here */
  neck: 170, sits: 228, stands: 328, close: 80,
  /** a shoulder: this far from its neck, and under it; how far its wrist can be from there (ART-W6's keeperAt) */
  shoulder: 100, under: 14, reach: 204,
  /** the open hand on the floor, where a head comes to rest: this far from the middle */
  home: 330,
  /** their knees, over the floor, and half as wide (a floor while both sit there whole: till then a head may still roll past) */
  lap: 112, lapHalf: 84,
  /** the two palms, the round one's and the three-cornered one's: how high each lies over the floor, and how much it goes up. The second's low place is out of reach from the first while that is
   *  low, by any jump (his highest on Easy 214), and one plain hop over it once it is up; this far from the middle; half as wide */
  low: [16, 266], rise: 160, col: 58, half: 42,
  /** two petals in bloom on the vine, one on each side of it, and over the floor (px): he passes both as he climbs, wherever he stood before; over the palms he missed them from half of the first and either end of the second */
  petals: [[-20, 760], [20, 900]],
  /** the vine: this far from the middle toward the second palm; taken from so much further beside it, so that straight up takes it from either end of that palm; its end over the floor while it is curled up, and drawn down: out of reach but from the second palm, up, and then one hop */
  vine: 26, wide: 32, curled: 680, drawn: 500,
  /** the fists on it, over the floor: the round one's, and the other's under it; the round one's open hand waits for it here */
  fist: [502, 474], beckons: 508,
  /** the edge he climbs out by, over the floor; it begins so far to one side of the vine (px), as every climb's bough does (vineTop.ts CLIMB_CLEAR, VAULT_GAP) */
  sky: [1010, 1070], lip: [20, 40],
  /** no floor of the level's within this of their middle (px) between their floor and that edge: it would be a step past them */
  clear: 590,
  /** a head rolls up the arm; settles; the three-cornered one sits crooked for so long, and turns; an eye opens; a look at each other; one stands up, or sits down; a palm goes up, or down; a hand
   *  goes to the vine; the vine comes down, or goes up (s) */
  rolls: 0.9, settle: 0.45, crooked: 0.55, turns: 0.8, opens: 0.35, looks: 1.1, stand: 1.0, moves: 0.5, grips: 0.45, draws: 0.8,
  /** he stands on the edge so long, and they sit down (s). The last look down at them, from his first step up there: at most so long (s), while he is no further from the vine than this
   *  (px: upright, sideways), the view at most so many times as wide as it is */
  leaves: 0.3, last: 6.5, far: [300, 500], wideLast: 3.2,
  /** asleep they snore, the low one and then the high one: the first so long after they sleep, so long between one's two, the other so long after it (s); heard this far (px) */
  snores: [0.5, 3.4, 1.6], heard: 2200,
  /** alone: so often it pats the empty shoulders (twice), and looks round at him for so long (s) */
  pats: 3.4, glance: 1.1,
} as const;
/** how long head n takes from its hand till it sits right (s) */
export const seated = (n: 0 | 1): number => TWO.rolls + TWO.settle + (n ? TWO.crooked + TWO.turns : 0);
/** which side of the middle palm k is on: the round one's left, the other's right */
export const side = (k: number): -1 | 1 => (k ? 1 : -1);

/** `x`: the middle between them; `floor`: what they sit on; `sky`: the edge he climbs out by (the beat's own floor) */
export interface TwoBodiesRow { x: number; floor: number; sky: number }
/** the ids of their platforms: knees (while both sit there whole), and the two palms (there while they are held out); the vine's id; and on which side of it the edge begins */
export interface TwoBodiesLaid extends TwoBodiesRow { laps: readonly number[]; palms: readonly number[]; vine: number; lip: -1 | 1 }

type Span = { x0: number; x1: number; y: number };
/** the side of the vine on which the edge begins, near enough to it and long enough to land on; 0: neither */
function lipSide(r: TwoBodiesRow, floors: ReadonlyArray<Span>): -1 | 0 | 1 {
  const v = r.x + TWO.vine, ok = (gap: number, long: number) => gap >= TWO.lip[0] && gap <= TWO.lip[1] && long >= 120, up = floors.filter((q) => Math.abs(q.y - r.sky) < 1);
  return up.some((q) => ok(q.x0 - v, q.x1 - q.x0)) ? 1 : up.some((q) => ok(v - q.x1, q.x1 - q.x0)) ? -1 : 0;
}
export function twoBodiesFaults(r: TwoBodiesRow, floors: ReadonlyArray<Span>): string[] {
  const out: string[] = [], at = `the two bodies at x ${r.x}`, sky = r.floor - r.sky, a = r.x - TWO.home - TWO.head / 2, b = r.x + TWO.home + TWO.head / 2, v = r.x + TWO.vine;
  let x = a;
  for (const q of floors.filter((k) => Math.abs(k.y - r.floor) < 1).sort((p, k) => p.x0 - k.x0)) if (q.x0 <= x + 1) x = Math.max(x, q.x1);
  if (x < b) out.push(`${at}: no floor laid at y ${r.floor} from hand to hand, x ${a} to ${b}`);
  if (!(sky >= TWO.sky[0] && sky <= TWO.sky[1])) out.push(`${at}: the edge he climbs out by is ${sky} px over their floor: ${TWO.sky[0]} to ${TWO.sky[1]}`);
  if (!lipSide(r, floors)) out.push(`${at}: no edge at y ${r.sky} that begins ${TWO.lip[0]} to ${TWO.lip[1]} px beside their vine (x ${v}), so x0 ${v + TWO.lip[0]} to ${v + TWO.lip[1]}, or x1 ${v - TWO.lip[1]} to ${v - TWO.lip[0]}, and 120 long`);
  if (floors.some((q) => Math.abs(q.y - r.sky) < 1 && q.x0 < v + TWO.lip[0] && q.x1 > v - TWO.lip[0])) out.push(`${at}: the edge at y ${r.sky} lies over their vine (x ${v})`);
  const step = floors.find((q) => q.y < r.floor - 1 && q.y > r.sky + 1 && q.x1 > r.x - TWO.clear && q.x0 < r.x + TWO.clear);
  if (step) out.push(`${at}: a floor at y ${step.y}, x ${step.x0} to ${step.x1}, is a step past them: none within ${TWO.clear} px between their floor and the edge`);
  return out;
}

export function layTwoBodies(r: TwoBodiesRow, floors: ReadonlyArray<Span>, put: (p: Omit<Platform, 'id'>) => Platform, hang: (v: Omit<Vine, 'id'>) => Vine): TwoBodiesLaid {
  const top = (x: number, y: number, half: number, more: object) => put({ x: x - half, y, width: half * 2, height: 18, type: 'solid', art: 'kit', ...more } as Omit<Platform, 'id'>).id;
  return { ...r, laps: [-1, 1].map((d) => top(r.x + d * TWO.neck, r.floor - TWO.lap, TWO.lapHalf, { broken: true, rises: true })), palms: TWO.low.map((y, k) => top(r.x + side(k) * TWO.col, r.floor - y, TWO.half, { broken: true, rises: true })),
    // (a climb like any other; its piece draws it: Vine.rope)
    vine: hang({ x: r.x + TWO.vine, topY: r.sky, bottomY: r.floor - TWO.curled, swaySpeed: 0, swayPhase: 0, vineType: 'tree_climb', rope: true, wide: TWO.wide }).id, lip: lipSide(r, floors) || 1 };
}

/** one palm: it lies low; trodden on, it goes up a breath later, on it or not; it stays while he is on it and a breath longer. Then it goes down; or, while its hand is wanted for the vine, away */
export class Palm {
  phase: 'low' | 'trod' | 'rises' | 'up' | 'falls' | 'away' = 'low';
  t = 0;
  /** 0 low .. 1 up */
  u = 0;
  constructor(readonly breath: number, /** how long it takes to go down (s) */ readonly down: number = TWO.moves) {}
  /** `on`: he stands on it; `wanted`: its hand is wanted elsewhere */
  step(dt: number, on: boolean, wanted = false): Palm['phase'] | null {
    const eps = dt * 0.01, go = (p: Palm['phase']) => { this.phase = p; this.t = 0; return p; };
    this.t += dt;
    if (this.phase === 'low') return on ? go('trod') : wanted ? go('away') : null;
    if (this.phase === 'trod') return this.t >= this.breath - eps ? go('rises') : null;
    if (this.phase === 'rises') { this.u = Math.min(1, this.u + dt / TWO.moves); return this.u >= 1 - 1e-6 ? ((this.u = 1), go('up')) : null; }
    if (this.phase === 'up') { if (on) this.t = 0; return this.t >= this.breath - eps ? go(wanted ? 'away' : 'falls') : null; }
    if (this.phase === 'away') return wanted ? null : ((this.u = 1), go('falls'));
    this.u = Math.max(0, this.u - dt / this.down);
    return this.u <= 1e-6 ? ((this.u = 0), go('low')) : null;
  }
}

export type PairPhase = 'waits' | 'looks' | 'stands' | 'holds' | 'sits' | 'sleeps';
export type PairEvent = { what: 'home' | 'click' | 'wakes'; n: 0 | 1 } | { what: 'looks' | 'stands' | 'holds' | 'sits' | 'sleeps' | 'again' | 'draws' | 'drawn' | 'lets' } | { what: Palm['phase']; palm: number };
export class Pair {
  /** seconds since each one's head came into its hand; NaN: it has none */
  since: [number, number] = [NaN, NaN];
  phase: PairPhase = 'waits';
  /** seconds in this phase */
  t = 0;
  /** how far each stands (0..1), how far both hold out their hands (0..1), how close together they have sat down (0..1) */
  up: [number, number] = [0, 0]; out = 0; close = 0;
  palms: [Palm, Palm];
  /** the vine: how far down it is (0 curled up .. 1 drawn down); whether they are at it; how far each one's hand is on its way to it (0..1) */
  vine = 0; at = false; grip: [number, number] = [0, 0];
  /** seconds he has been off the second palm, the vine and the edge; out of here; or back in it */
  private off = 0; private gone = 0; private back = 0;
  constructor(readonly breath: number) { this.palms = this.fresh(); }
  private fresh(): [Palm, Palm] { return [new Palm(this.breath, TWO.stand), new Palm(this.breath)]; }
  home(n: 0 | 1): boolean { return !Number.isNaN(this.since[n]); }
  /** its breath is out and it has its eyes open */
  awake(n: 0 | 1): boolean { return this.home(n) && this.since[n] >= seated(n) + this.breath; }
  private go(phase: PairPhase, out: PairEvent[], what: 'looks' | 'stands' | 'holds' | 'sits' | 'sleeps' | 'again') { this.phase = phase; this.t = 0; out.push({ what }); }
  /** `got`: head n has come into its hand this step; `on`: the palm he stands on, or -1; `climbs`: he is on the vine; `away`: he stands on the edge up there */
  step(dt: number, got: readonly [boolean, boolean], on: number, climbs: boolean, away: boolean): PairEvent[] {
    const out: PairEvent[] = [], eps = dt * 0.01, to = (v: number, goal: number, s: number) => (Math.abs(goal - v) <= dt / s + 1e-9 ? goal : v < goal ? v + dt / s : v - dt / s);
    for (const n of [0, 1] as const) {
      const was = this.awake(n), s = this.since[n];
      if (got[n] && !this.home(n)) { this.since[n] = 0; out.push({ what: 'home', n }); } else if (this.home(n)) this.since[n] += dt;
      if (s < seated(n) && this.since[n] >= seated(n)) out.push({ what: 'click', n });
      if (!was && this.awake(n)) out.push({ what: 'wakes', n });
    }
    this.t += dt;
    this.gone = away ? this.gone + dt : 0;
    this.back = away ? 0 : this.back + dt;
    this.off = on === 1 || climbs || away ? 0 : this.off + dt;
    const p = this.phase, [a, b] = this.palms;
    if (p === 'waits') { if (this.awake(0) && this.awake(1) && Math.min(this.since[0] - seated(0), this.since[1] - seated(1)) >= this.breath + TWO.opens) this.go('looks', out, 'looks'); }
    else if (p === 'looks') { if (this.t >= TWO.looks - eps) this.go('stands', out, 'stands'); }
    else if (p === 'stands') { this.out = to(this.out, 1, TWO.stand); if (this.out === 1) this.go('holds', out, 'holds'); }
    else if (p === 'holds') {
      // (the round one's hand is wanted for the vine from his first foot on the other's palm till they let go; the other's, once he climbs)
      const e = [a.step(dt, on === 0, on === 1 || (b.phase !== 'low' && b.phase !== 'falls')), b.step(dt, on === 1, climbs || (b.phase === 'away' && this.off < this.breath - eps))];
      e.forEach((what, palm) => { if (what) out.push({ what, palm }); });
      const held = a.phase === 'away' && (b.phase === 'rises' || b.phase === 'up' || b.phase === 'away');
      if (held !== this.at) { this.at = held; out.push({ what: held ? 'draws' : 'lets' }); }
      if (this.gone >= TWO.leaves - eps) { this.palms = this.fresh(); this.at = false; this.go('sits', out, 'sits'); }
    } else if (p === 'sits') { this.out = to(this.out, 0, TWO.stand); if (!this.out && this.close === 1) this.go('sleeps', out, 'sleeps'); }
    // (he has come down to them again: a breath, and they are there for him again)
    if ((this.phase === 'sits' || this.phase === 'sleeps') && this.back >= this.breath - eps) this.go('stands', out, 'again');
    const held = this.phase === 'holds', tall = [held && (this.palms[0].phase === 'rises' || this.palms[0].phase === 'up' || this.palms[0].phase === 'away'), held || this.phase === 'stands'], was = this.vine;
    for (const n of [0, 1] as const) { this.up[n] = to(this.up[n], tall[n] ? 1 : 0, TWO.stand); this.grip[n] = to(this.grip[n], held && this.palms[n].phase === 'away' ? 1 : 0, TWO.grips); }
    this.close = to(this.close, this.phase === 'sits' || this.phase === 'sleeps' ? 1 : 0, TWO.stand);
    this.vine = to(this.vine, this.at ? 1 : 0, TWO.draws);
    if (this.vine === 1 && was < 1) out.push({ what: 'drawn' });
    return out;
  }
}

export const ease = (u: number) => { const v = Math.max(0, Math.min(1, u)); return v * v * (3 - 2 * v); };
/** how high palm k is over their floor (px) */
export const palmUp = (p: Pair, k: number): number => TWO.low[k] + TWO.rise * ease(p.palms[k].u);
/** how high the vine's end is over their floor (px) */
export const vineEnd = (p: Pair): number => TWO.curled + (TWO.drawn - TWO.curled) * ease(p.vine);
/** friend n's fist on the vine, over their floor (px): the round one's waits open where it can reach, till the vine has come down to it */
export const fistUp = (p: Pair, n: 0 | 1): number => TWO.fist[n] + (n ? 0 : Math.max(0, Math.min(TWO.beckons - TWO.fist[0], vineEnd(p) - TWO.drawn)));
/** friend n's shoulder on its side `d` of its neck: from the middle, and over the floor (px) */
export const shoulderAt = (p: Pair, n: 0 | 1, d: -1 | 1): { x: number; up: number } => ({ x: (n ? 1 : -1) * (TWO.neck + (TWO.close - TWO.neck) * ease(p.close)) + d * TWO.shoulder, up: TWO.sits + (TWO.stands - TWO.sits) * ease(p.up[n]) - TWO.under });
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
  else if (p.phase === 'sits') { o.at = 'him'; o.open *= 0.35 + 0.65 * p.out; }
  else if (p.phase === 'sleeps') o.open = 0.35 * (1 - ease(p.t / 0.8));
  return o;
}
