/**
 * homeWords — WHAT DOT SAYS ON THE ROAD HOME BY THE FLOWERS, AND WHEN (homeFlowers.ts; 8-4; DIRECT-68; the lead's words, 12-25). Pure: the piece asks, and hands the line to the house's own Dot.
 *   COMES TO IT   the first time he stands where a stranger stood still, one line (READ-2's cold plays): `comes`
 *   IS LOST       he gets nowhere for so long: the next place in one line, and once more with her flying a little way there: `Lost`, on lostWatch.ts's clocks. That watch itself does not fit a road that is
 *                 gone twice: its door is its end, so every place would count as reached in the first step, and the whole way home is old ground. Here it is his deeds that count, and how far he has
 *                 come on this leg; and WHILE HE FLIES NOBODY SPEAKS OF BEING LOST
 */
import { coldBy, dirOf, headOf, type Hero, type HomeRow, type HomeRun, type Place } from './homeFlowers.ts';
import { LOST } from './lostWatch.ts';

export const HOME_SAYS = {
  hop: 'Hop into a flower.', in: 'Follow Flicker, up the steps.', on: 'Take the lights home to bed.', trunk: 'Home again! The flowers will carry you.', gate: 'Not yet! On past the gate.',
  cold: "This one's cold. Give it a light.", sit: "It's cold. Sit with it.", tree: 'Up the tree!', back: 'Stand in a flower. Then tap.', next: 'On to the next flower!', last: 'On to the gate!', oneLeft: 'One light left! Find a flower.',
} as const;
export type HomeSay = keyof typeof HOME_SAYS;
/** what is taught where he comes to it, once (the piece's `tells`): each a first time in dotTips.ts, or Normal never hears it. The others are for him who is lost */
export const HOME_TEACHES = ['hop', 'trunk', 'gate', 'cold', 'tree', 'sit'] as const satisfies readonly HomeSay[];
export type HomeTeach = (typeof HOME_TEACHES)[number];
type Where = { rows: readonly HomeRow[]; runs: readonly HomeRun[]; at: number };
const near = (h: Hero, q: Place, d: number): boolean => Math.abs(h.x - q.x) < d;
/** he has drunk from a flower */
const drank = (r: HomeRow, s: HomeRun): boolean => r.flowers.some((f, i) => !f.cold && s.taken[i]);
/** at the great tree's foot, or anywhere up it, his lights still with him */
const byTree = (r: HomeRow, h: Hero): boolean => !!r.foot && near(h, r.foot, 330);

/** the line for where he has just come to, or none (each is said once: the piece remembers) */
export function comes({ rows, runs, at }: Where, h: Hero): HomeTeach | null {
  const r = rows[at], s = runs[at], stands = h.grounded && s.lift < 0;
  if (!at && r.turns) {
    if (s.phase === 'home') return !stands || !Number.isNaN(s.firstT) ? null : near(h, r.door, 330) ? 'gate' : near(h, r.bed, 420) ? 'trunk' : null;
    // (not before the open one itself is over him: a shut gray one was, and he tried it)
    return s.phase !== 'done' && !drank(r, s) && near(h, r.flowers[0], 130) ? 'hop' : null;
  }
  if (s.phase === 'before' || (s.phase === 'out' && near(h, r.door, 420))) return 'gate';
  if (s.phase !== 'out') return null;
  if (coldBy(r, s, h) >= 0) return 'cold';
  return byTree(r, h) && h.y > r.foot!.floor - 60 ? 'tree' : null;
}
/** the cold one in the dark, still shut, and he near it (its number, -1 none) */
export const coldNear = (r: HomeRow, s: HomeRun, h: Hero): number => (s.phase !== 'home' || s.lift >= 0 ? -1 : r.flowers.findIndex((f, i) => !!f.sits && s.taken[i] && near(h, f, 260) && Math.abs(h.y - f.floor) < 200));
/** a flower is at hand so near him, on the same bough (px) */
const REACH = { x: 370, y: 60 } as const;
/** the next place, for him who gets nowhere: its line, and where it is */
export function nextPlace({ rows, runs, at }: Where, h: Hero): { say: HomeSay; to: Place } | null {
  const r = rows[at], s = runs[at], way = dirOf(r);
  if (s.phase === 'bed' || s.phase === 'done') return null;
  if (s.phase === 'home') {
    const c = coldNear(r, s, h); if (c >= 0) return { say: 'sit', to: headOf(r.flowers[c]) };
    const f = r.flowers.filter((q, i) => q.road && !s.taken[i] && (h.x - q.x) * way > -60).sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0], to = f ?? r.door;
    // (FALSE WORDS ARE WORSE THAN NONE, READ-2, 12-26: "Stand in a flower" only where he has one on his own bough; else on to the next, and past the last of them to the gate)
    return { say: r.turns ? (near(h, r.door, 330) ? 'gate' : 'trunk') : !f ? 'last' : near(h, f, REACH.x) && Math.abs(h.y - f.floor) < REACH.y ? 'back' : 'next', to };
  }
  if (r.turns) return drank(r, s) ? { say: 'on', to: r.bed } : { say: 'in', to: r.flowers[0] };
  const i = coldBy(r, s, h);
  if (i >= 0) return { say: 'cold', to: headOf(r.flowers[i]) };
  if (byTree(r, h)) return { say: 'tree', to: r.bed };
  return near(h, r.door, 700) ? { say: 'gate', to: { x: r.door.x + way * 900, floor: r.door.floor } } : { say: 'on', to: r.bed };
}

/** so much further on along his leg is getting somewhere (px); up the tree, so much higher */
const ON = { along: 60, up: 60 } as const;
export class Lost {
  private t = 0;
  private said = 0;
  private place = '';
  private far = -Infinity;
  private high = Infinity;
  private deeds = 0;
  /** `deeds`: how many things he has done so far (a flower drunk from, a light given, a ride begun or ended); `flies`: something carries him, or the picture is away. A line to say now, or none */
  step(dt: number, w: Where, h: Hero, easy: boolean, deeds: number, flies: boolean): { text: string; key: string; at?: { x: number; y: number } } | null {
    const r = w.rows[w.at], s = w.runs[w.at], leg = `${w.at}:${s.phase === 'before' ? 'out' : s.phase}`, along = (h.x - r.door.x) * dirOf(r) * (s.phase === 'home' ? -1 : 1), next = nextPlace(w, h);
    if (leg !== this.place) { this.place = leg; this.said = 0; this.far = -Infinity; this.high = Infinity; this.t = 0; }
    if (deeds !== this.deeds) { this.deeds = deeds; this.said = 0; this.t = 0; }
    if (along > this.far + ON.along) { this.far = along; this.said = 0; this.t = 0; }
    if (h.y < this.high - ON.up) { this.high = h.y; this.t = 0; }
    if (flies || !next) { this.t = 0; return null; }
    this.t += dt;
    const c = easy ? LOST.easy : LOST.normal, due = this.said === 0 ? c.rung1 : this.said === 1 ? c.rung1 + c.rung2 : Infinity;
    if (this.t < due) return null;
    const rung = ++this.said, text = HOME_SAYS[next.say], key = `struggle:lost:${next.say}:${rung}`;
    if (rung === 1) return { text, key };
    const dx = next.to.x - h.x, dy = next.to.floor - h.y, d = Math.hypot(dx, dy) || 1, f = Math.min(LOST.fly, d) / d;
    return { text, key, at: { x: Math.round(h.x + dx * f), y: Math.round(h.y - 50 + dy * f) } };
  }
}
