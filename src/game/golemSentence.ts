/**
 * golemSentence — LET HIM FINISH (7-10, the Golem's third ring; the idea SCOUT-W7's, the rule, its stairs and its numbers DIRECT-54's: qa-reports/DIRECT-710/round3; one, two, three: DIRECT-65).
 * He has never finished a sentence in his life, because nobody ever waited. Pokey knocks on all the places that are lit, in his own time, and nothing comes of it. He takes the thumb off, and after one breath the
 * giant does all of it, in order, by the road Pokey took. First one place, then two, then all three. So: not on your own road, and don't move while he speaks. Moving loses him his place and
 * nothing that was laid; in the way of his walk the sentence is lost; where a knock lands a heart goes (Easy: none). Pure of drawing and of the engine. `x` from the room's left, `up` from its floor.
 */
export const SAID = {
  breath: 2, says: 1.9, knock: 0.28, scratches: 1.6, /** so long after its last knock a sentence is over (s) */ last: 0.15, /** his eyes set off along the road so long after Pokey stands, and take so long (s) */ eyes: { from: 0.25, takes: 1.1 },
  /** the plain stone in the middle, low, walked up on: it has no face, and never moves */
  stone: { x0: 168, x1: 272, h: 24 },
  /** they rise toward the middle: off the ledge with the thumb down he lands at a low place, never on the stone, where his own road would lie. (Each goes in under the next, further than DIRECT-54's:
   *  our Pokey keeps his run in the air, and a plain hop up from one is on the next) */
  steps: [[50, 122, 86], [84, 192, 172], [132, 308, 258], [248, 356, 172], [318, 390, 86]] as ReadonlyArray<readonly [x0: number, x1: number, up: number]>,
  /** low left, high in the middle, low right */
  places: [[24, 62], [220, 326], [416, 62]] as ReadonlyArray<readonly [x: number, up: number]>,
  /** where he sits low, his head stands so much higher (its picture only): his mouth between the top ledge and the high place, his eyes over it (px) */
  high: 78,
  sets: [[0], [1, 2], [0, 1, 2]] as ReadonlyArray<readonly number[]>,
  /** where a knock takes him in, and where the walk does: either side, up or down (px) */
  hit: [60, 70], walk: [46, 70],
  /** he is back where he was: as near as that, after a way of at least so far (px) */
  slip: { near: 12, far: 30 },
  /** so many hits running by one place, and the next is free */
  mercy: 2,
  /** so many of the places he can stand on stay free of any sentence, however long he wandered (READ-1 and the lead, 12-23) */
  free: 2,
} as const;
/** where he can stand: the plain stone, the floor to each side of it, the stairs, the ledge (x from the room's left, up from its floor) */
export const STANDS: ReadonlyArray<readonly [x: number, up: number]> = [[220, 24], [130, 0], [310, 0], [100, 86], [340, 86], [130, 172], [310, 172], [220, 258]];
type Way = ReadonlyArray<readonly [number, number]>;
/** which stairs a way takes up to the high place, and which down from it (0 left, 2 right); null: neither, it stays below */
export interface Sides { up: 0 | 2 | null; down: 0 | 2 | null }
/** THE SHORT WAY from one place to the next, as one who knows the stairs goes: along the floor to those stairs, close by the wall, and up; or down them; or, from low to low, along the floor only */
export function shortWay(from: number, to: number, by: Sides): Array<[number, number]> {
  const m = (q: number, x: number) => (q === 0 ? x : 440 - x), up = (s: number): Array<[number, number]> => [[m(s, 60), 0], [m(s, 60), 86], [m(s, 90), 86], [m(s, 90), 172], [m(s, 142), 172], [m(s, 142), 258], [220, 258]];
  // (from a low place to the foot of either stairs, or to the other low place: over the plain stone, if it lies between)
  const floor = (q: number, x: number): Array<[number, number]> => [[m(q, 30), 0], ...((x - 220) * (m(q, 30) - 220) < 0 ? [[m(q, 160), 0], [220, SAID.stone.h], [m(q, 280), 0]] as Array<[number, number]> : []), [x, 0]];
  const rises = (q: number, s: number) => [...floor(q, m(s, 60)), ...up(s).slice(1)], falls = (q: number, s: number) => rises(q, s).reverse();
  const P = from === 1 ? falls(to, by.down ?? to) : to === 1 ? rises(from, by.up ?? from) : by.up === null ? floor(from, m(to, 30)) : [...rises(from, by.up), ...falls(to, by.down ?? to).slice(1)];
  const out: Array<[number, number]> = [P[0]];
  for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], n = Math.max(1, Math.ceil(Math.hypot(c - a, d - b) / 7)); for (let k = 1; k <= n; k++) out.push([a + ((c - a) * k) / n, b + ((d - b) * k) / n]); }
  return out;
}
/** which stairs he took, the last time he was up there: the side he came up by, and the one he went down by */
export function sidesOf(way: Way, from: number, to: number): Sides {
  const low = 200, side = (q: readonly [number, number] | undefined): 0 | 2 | null => (q ? (q[0] < 220 ? 0 : 2) : null);
  let top = -1;
  for (let i = 0; i < way.length; i++) if (way[i][1] > 240) top = i;
  if (from === 1) top = Math.max(top, 0);
  if (to === 1) top = way.length - 1;
  if (top < 0) return { up: null, down: null };
  let first = top;
  while (first > 0 && way[first - 1][1] > low) first--;
  const down = to === 1 ? null : side(way.slice(top).find((q) => q[1] <= low));
  // (up there and down on the side he came from: he has only looked, and his way is the floor)
  const up = from === 1 ? null : side(way[first - 1]);
  if (from !== 1 && to !== 1 && up === down) return { up: null, down: null };
  return { up, down };
}
/** where nothing of a sentence comes: no step of its road, no knock of it */
export function freeStands(road: Way, knocks: ReadonlyArray<{ q: number; up: number }>): Array<readonly [x: number, up: number]> {
  return STANDS.filter(([x, up]) => !road.some(([a, b]) => Math.abs(a - x) < SAID.walk[0] && Math.abs(b - up) < SAID.walk[1]) && !knocks.some((k) => Math.abs(SAID.places[k.q][0] - x) < SAID.hit[0] && Math.abs(k.up - up) < SAID.hit[1]));
}
export interface SaidHim { x: number; up: number; f: 1 | -1; /** he stands, and his thumb is off */ calm: boolean; /** he has moved of himself, hopped or swung this step */ moved: boolean; swung: boolean; /** he is on his back */ rolled: boolean }
export type SaidEvent = { what: 'knock' | 'knocks'; q: number } | { what: 'dark' | 'speaks' | 'moved' | 'walked' | 'sentence' | 'and' | 'scratches' | 'done' } | { what: 'hit'; x: number; free: boolean };
interface Knock { q: number; i: number; x: number; up: number }
interface Plan { road: Array<[number, number]>; along: number[]; all: number; walk: number; t: number; done: number; ev: Array<{ k: Knock; at: number }> }

export class GolemSentence {
  set = 0;
  knocks: Knock[] = [];
  /** the giant's road: from the first of them to the last, and after that where Pokey has been since */
  road: Array<[number, number]> = [];
  /** the way to each knock from the one before, as he went (the first has none) */
  private ways: Array<Array<[number, number]>> = [];
  /** how many of his ways go by other stairs than Pokey took: only where nothing else leaves room to stand */
  corners = 0;
  /** he stood wrong: here he may stand, and it is lit softly, till this sentence is said */
  stand: readonly [x: number, up: number] | null = null;
  mode: 'ear' | 'says' | 'back' = 'ear';
  still = 0;
  /** what the giant has knocked on in this sentence */
  lit = [false, false, false];
  plan: Plan | null = null;
  /** where he is, in the sentence: x, up, which way, and how far through a knock (0: walking) */
  hand = { x: 220, up: 0, f: 1 as 1 | -1, knock: 0 };
  /** where it went wrong last: a red ring there */
  bad: { x: number; up: number } | null = null;
  /** the giant scratches, for so long yet (s) */
  itch = 0;
  /** as he knocks his fist goes to the place itself, however far off Pokey stood (x; null: he walks) */
  at2: number | null = null;
  private back = 0;
  /** which place has hit him, how many times running */
  private same = { q: -1, n: 0 };
  readonly count = { hearts: 0, free: 0, said: 0, moved: 0, walked: 0 };
  readonly tries = [0, 0, 0];
  constructor(readonly easy: boolean) {}
  get done() { return this.set >= SAID.sets.length; }
  get asks(): readonly number[] { return SAID.sets[this.set] ?? []; }
  /** HE WAITS TILL ALL OF IT IS LAID: as many knocks as places are lit. He took the first one for the whole sentence as soon as Pokey had stood for a breath, so whoever thinks 2.5 s between two
   *  knocks never got past the second (ENG-BOTS2, 0 of 12 on both settings; the lead, 12-24) */
  get laid() { return this.knocks.length > 0 && this.knocks.length >= this.asks.length; }
  /** the place he can knock on from here, or -1 */
  at(x: number, up: number) { return up < 40 && x < 98 ? 0 : up < 40 && x > 342 ? 2 : up > 240 && x > 140 && x < 300 ? 1 : -1; }

  step(dt: number, him: SaidHim): SaidEvent[] {
    const out: SaidEvent[] = [];
    this.itch = Math.max(0, this.itch - dt);
    if (this.done) return out;
    if (him.moved || him.swung) { this.still = 0; if (this.mode === 'says') this.stops('moved', out); }
    else if (him.swung === false && him.rolled) this.still = 0;
    if (him.swung && !him.rolled) {
      const q = him.up >= 0 ? this.at(him.x, him.up) : -1;
      if (q >= 0 && this.asks.includes(q)) { this.lays(q, him); out.push({ what: 'knock', q }); } else if (q >= 0) out.push({ what: 'dark' });
    }
    if (this.knocks.length && !him.rolled) { const q = this.road[this.road.length - 1]; if (!q || Math.hypot(him.x - q[0], him.up - q[1]) > 7) { this.road.push([him.x, him.up]); this.straighten(); } }
    if (this.mode === 'says') this.says(dt, him, out);
    else {
      if (this.mode === 'back' && (this.back -= dt) <= 0) this.mode = 'ear';
      if (him.calm && this.mode === 'ear') this.still += dt; else if (!him.calm) this.still = 0;
      if (this.still >= SAID.breath && this.laid && this.mode === 'ear' && this.itch <= 0) { this.plan = this.plans(); this.mode = 'says'; this.bad = null; this.lit = [false, false, false]; this.tries[this.set]++; out.push({ what: 'speaks' }); }
    }
    return out;
  }
  /** A STUMBLE IS NO PART OF THE ROAD (DIRECT-54): is he back within a step of where he has been since his last knock, what lay between is dropped; or one slip off the stairs leads the giant past
   *  the plain stone, and a right sentence is lost */
  private straighten() {
    const P = this.road, n = P.length - 1, from = this.knocks[this.knocks.length - 1].i;
    let far = 0, cut = -1;
    for (let j = n - 1; j >= from; j--) { far += Math.hypot(P[j + 1][0] - P[j][0], P[j + 1][1] - P[j][1]); if (far > SAID.slip.far && Math.hypot(P[j][0] - P[n][0], P[j][1] - P[n][1]) < SAID.slip.near) cut = j; }
    if (cut >= 0) P.splice(cut + 1, n - cut - 1);
  }
  /** each place counts once: knocked on again, the old knock goes, with all that came before it. So whatever went wrong before, his knocks in a new order are exactly the new sentence */
  private lays(q: number, him: SaidHim) {
    // (TWICE ON THE SAME PLACE IS ONCE: a quick second tap on the last one threw away all that came before it, and a finger that taps twice never got there; 12-23)
    // (and where he has wandered since is forgotten: he is back where he knocked)
    const last = this.knocks[this.knocks.length - 1];
    if (last?.q === q) { this.road.length = last.i + 1; this.bad = null; return; }
    const old = this.knocks.findIndex((k) => k.q === q);
    const way = this.knocks.length ? [...this.road.slice(last!.i), [him.x, him.up] as [number, number]] : [];
    if (old >= 0) { this.knocks = this.knocks.slice(old + 1); this.ways = this.ways.slice(old + 1); }
    this.knocks.push({ q, i: 0, x: him.x, up: him.up });
    this.ways.push(way);
    this.ways[0] = [];
    this.lines();
    if (this.stand) this.stand = this.where1(him);
    this.bad = null;
  }
  /** HIS LINE, from the knocks: each way as Pokey went it. But a long clumsy one lay over the floor and both stairs, and there was nowhere to stand (READ-1: 13 hits in 48 s). So as long as fewer than two
   *  places are free the longest way is made short: BY THE STAIRS POKEY TOOK, for he does what Pokey did (READ-1, 12-23: up on the right, and the gold went up on the left). Only if that still leaves
   *  nowhere to stand does he cut a corner, and go by the stairs of the low place's own side */
  private lines() {
    const K = this.knocks, ways = this.ways.map((w) => w), by = K.map((q, k): Sides => (k ? sidesOf(ways[k], K[k - 1].q, q.q) : { up: null, down: null })), done = new Set<number>([0]);
    const own = (k: number): Sides => { const a = K[k - 1].q, b = K[k].q; return a === 1 ? { up: null, down: b as 0 | 2 } : b === 1 ? { up: a as 0 | 2, down: null } : by[k].up === null ? by[k] : { up: a as 0 | 2, down: b as 0 | 2 }; };
    const cuts = K.map((_, k) => k > 0 && (by[k].up !== own(k).up || by[k].down !== own(k).down));
    this.corners = 0;
    const lay = () => { const road: Array<[number, number]> = [[K[0].x, K[0].up]]; K[0].i = 0; for (let k = 1; k < K.length; k++) { road.push(...ways[k]); K[k].i = road.length - 1; } return road; };
    this.road = lay();
    while (freeStands(this.road, K).length < SAID.free && done.size < K.length) {
      let far = -1, at = 0;
      for (let k = 1; k < K.length; k++) if (!done.has(k) && ways[k].length > far) { far = ways[k].length; at = k; }
      done.add(at);
      ways[at] = [...shortWay(K[at - 1].q, K[at].q, by[at]), [K[at].x, K[at].up]];
      this.road = lay();
    }
    // (as few corners as will do, and the one that leaves him the most room)
    while (freeStands(this.road, K).length < SAID.free && cuts.some(Boolean)) {
      const short = (k: number) => [...shortWay(K[k - 1].q, K[k].q, own(k)), [K[k].x, K[k].up]] as Array<[number, number]>;
      let best = -1, most = -1;
      for (let k = 1; k < K.length; k++) if (cuts[k]) { const was = ways[k]; ways[k] = short(k); const n = freeStands(lay(), K).length; ways[k] = was; if (n > most) { most = n; best = k; } }
      cuts[best] = false;
      this.corners++;
      ways[best] = short(best);
      this.road = lay();
    }
  }
  /** a place to stand: the plain stone, if it is free, else the nearest */
  private where1(him: { x: number; up: number }) { const F = freeStands(this.road.slice(0, this.knocks[this.knocks.length - 1].i + 1), this.knocks); return F.find((q) => q === STANDS[0]) ?? [...F].sort((a, b) => Math.hypot(a[0] - him.x, a[1] - him.up) - Math.hypot(b[0] - him.x, b[1] - him.up))[0] ?? null; }
  /** the time goes to the knocks first, the rest by how long the road is: however long he took to lay it */
  private plans(): Plan {
    const n = this.knocks.length, road = this.road.slice(0, this.knocks[n - 1].i + 1), along = [0];
    for (let i = 1; i < road.length; i++) along.push(along[i - 1] + Math.hypot(road[i][0] - road[i - 1][0], road[i][1] - road[i - 1][1]));
    const walk = SAID.says - n * SAID.knock - 0.1, all = along[along.length - 1] || 1;
    return { road, along, all, walk, t: 0, done: 0, ev: this.knocks.map((k, i) => ({ k, at: 0.1 + walk * (n > 1 ? along[k.i] / all : 0) + i * SAID.knock + SAID.knock * 0.62 })) };
  }
  /** `t` into the sentence: how far along the road, and through which knock */
  private where(r: Plan): [number, Plan['ev'][0] | null, number] {
    const s = r.t - 0.1;
    let i = 0;
    for (const e of r.ev) { const there = r.walk * (r.along[e.k.i] / r.all) + i * SAID.knock; if (s < there) break; if (s < there + SAID.knock) return [r.along[e.k.i], e, (s - there) / SAID.knock]; i++; }
    return [Math.max(0, Math.min(r.all, ((s - i * SAID.knock) / r.walk) * r.all)), null, 0];
  }
  private on(r: Plan, v: number): [number, number] {
    if (r.road.length < 2) return r.road[0];
    let i = 1;
    while (i < r.along.length - 1 && r.along[i] < v) i++;
    const k = (v - r.along[i - 1]) / (r.along[i] - r.along[i - 1] || 1), a = r.road[i - 1], b = r.road[i];
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  }
  private says(dt: number, him: SaidHim, out: SaidEvent[]) {
    const r = this.plan!, H = this.hand;
    r.t += dt;
    this.still += dt;
    const [v, e, k] = this.where(r), [x, up] = this.on(r, v);
    if (Math.abs(x - H.x) > 1) H.f = x > H.x ? 1 : -1;
    H.x = x; H.up = up; H.knock = e ? Math.min(1, k / 0.62) : 0;
    this.at2 = e ? SAID.places[e.k.q][0] : null;
    if (e) H.f = e.k.q === 0 ? -1 : 1;
    const n = r.ev[r.done];
    if (n && r.t >= n.at) {
      r.done++;
      this.lit[n.k.q] = true;
      out.push({ what: 'knocks', q: n.k.q });
      // (from where his fist is seen to land: the place itself)
      if (Math.abs(SAID.places[n.k.q][0] - him.x) < SAID.hit[0] && Math.abs(n.k.up - him.up) < SAID.hit[1]) {
        // (hit twice running by one place, the third time costs nothing, as at the first ring)
        this.same = this.same.q === n.k.q ? { q: n.k.q, n: this.same.n + 1 } : { q: n.k.q, n: 1 };
        const spare = this.same.n > SAID.mercy, free = this.easy || spare;
        if (spare) this.same = { q: -1, n: 0 };
        if (free) this.count.free++; else this.count.hearts++;
        this.bad = { x: him.x, up: him.up };
        this.stand = this.where1(him);
        out.push({ what: 'hit', x: SAID.places[n.k.q][0], free });
        this.stops(null, out);
        return;
      }
    }
    if (!e && r.t > 0.3 && Math.abs(H.x - him.x) < SAID.walk[0] && Math.abs(up - him.up) < SAID.walk[1]) { this.bad = { x: him.x, up: him.up }; this.stand = this.where1(him); this.stops('walked', out); return; }
    // (over with its last knock: he may move as soon as that has fallen)
    if (r.done < r.ev.length || r.t < r.ev[r.ev.length - 1].at + SAID.last) return;
    this.count.said++;
    this.same = { q: -1, n: 0 };
    const whole = this.asks.every((q) => this.lit[q]);
    this.stops(null, out);
    if (whole) { this.knocks = []; this.ways = []; this.road = []; this.stand = null; this.set++; out.push({ what: 'sentence' }); if (this.done) { out.push({ what: 'done' }); return; } } else out.push({ what: 'and' });
    // (the last word of it: Pokey scratched his belly while he waited, and so does he)
    this.itch = SAID.scratches;
    out.push({ what: 'scratches' });
  }
  private stops(why: 'moved' | 'walked' | null, out: SaidEvent[]) { this.at2 = null; this.mode = 'back'; this.back = 0.6; this.plan = null; this.still = 0; if (!this.done) this.lit = [false, false, false]; if (why) { this.count[why]++; out.push({ what: why }); } }
  /** THE GIANT'S EYES (the lead's wish; DIRECT-54): while Pokey stands for the breath they run along the road he has laid, as the hand will. Is he on it, they stop at him, wide: so he is told
   *  before anything goes wrong. `x` from the room's left; null: they look where they like */
  eyes(him: { x: number; up: number }): { x: number; on: boolean } | null {
    const n = this.knocks.length, E = SAID.eyes;
    if (this.mode !== 'ear' || this.still < E.from || !n) return null;
    // (one is missing yet: he looks over to it, and waits)
    if (!this.laid) return { x: SAID.places[this.asks.find((q) => !this.knocks.some((k) => k.q === q))!][0], on: false };
    const P = this.road.slice(0, this.knocks[n - 1].i + 1), near = (a: number, b: number, q: readonly [number, number]) => Math.abs(a - him.x) < q[0] && Math.abs(b - him.up) < q[1];
    let k = P.findIndex(([a, b], i) => i >= (P.length > 1 ? 1 : 0) && near(a, b, SAID.walk));
    const hit = this.knocks.find((q) => near(q.x, q.up, SAID.hit));
    if (hit && (k < 0 || hit.i < k)) k = hit.i;
    const u = Math.min(1, (this.still - E.from) / E.takes) * (P.length - 1), on = k >= 0 && u >= k;
    return { x: P[Math.round(on ? k : u)][0], on };
  }
  /** back at the flag: what he has said stays said, what was laid is gone */
  again() { this.knocks = []; this.ways = []; this.stand = null; this.road = []; this.mode = 'ear'; this.plan = null; this.still = 0; this.bad = null; this.itch = 0; this.lit = [false, false, false]; }
}
