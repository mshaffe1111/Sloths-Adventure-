/**
 * twoHands — A THING IN EACH HAND (World 9; w9-picks.md, 9-9; ENG-W5D). He takes up what he walks over, one in each hand, and goes on as ever: he runs, hops and climbs with them.
 *   both full   he takes hold of a vine, and a hand opens: what he has held longest goes down the shaft, and he after it (what he took last is
 *               what he wants now: let go of that one, he took it up at the vine's foot and dropped it again for ever)
 *   a tap       at a shape in the dust that one of his things fits: it goes in. At one that is filled, with a hand free: it comes out again. Anywhere else: he puts down what he took last. On the
 *               loose boards over a shaft that means down the shaft. With empty hands a tap is no business of this rule (he knocks)
 *   a shape     is the lock: its door stands open as long as every shape of it is filled, and shuts when one is taken out. So every order can be undone, and nobody is locked in or out
 *   lost        what falls where he cannot go is back where it lay at first, a moment later
 * A thing goes through no wall and no shut door, and a door that shuts leaves none under it: it is put out on his side. Or a key would lie behind its own lock.
 * What he has put down he does not take up again till he has gone off it. Pure of drawing and of sound (pieces/twoHandsPiece.ts does both); names no level.
 */
export type ThingKind = 'lid' | 'stick' | 'sock';
export interface HoardRow {
  things: ReadonlyArray<{ kind: ThingKind; x: number; floor: number }>;
  shapes: ReadonlyArray<{ kind: ThingKind; x: number; floor: number }>;
  /** a door, x its middle; `by` its shapes, by their place in the list */
  doors: ReadonlyArray<{ x: number; top: number; floor: number; by: readonly number[] }>;
  /** cracks he walks over and a thing does not */
  cracks?: ReadonlyArray<{ x0: number; x1: number; floor: number }>;
  /** the rooms the view holds whole, however he goes about in them (world px) */
  sees?: { x0: number; y0: number; x1: number; y1: number };
}
export const HANDS2 = {
  /** he takes up what lies this near (px), and it is his again once he has been this far off */
  takes: 26, away: 54,
  /** a shape is worked this near (px) */
  at: 36,
  /** how it leaves his hand (px, px/s) */
  ahead: 24, vx: 70, vy: -170, g: 1500,
  /** what is lost is home after this long (s) */
  home: 0.9,
  /** a door is this thick, and moves this fast (px, s) */
  door: 20, moves: 0.25,
} as const;
export interface Thing { kind: ThingKind; x: number; y: number; vx: number; vy: number; is: 'lies' | 'held' | 'falls' | 'in' | 'lost'; /** which shape it is in */ shape: number; /** he may take it up */ free: boolean; t: number }
export interface HandsHim { x: number; y: number; facing: 1 | -1; climbing: boolean }
export type HandsEvent = { what: 'takes' | 'puts' | 'throws' | 'lands' | 'fits' | 'out' | 'lost' | 'home'; thing: number } | { what: 'opens' | 'shuts'; door: number };

export class TwoHands {
  t = 0;
  readonly things: Thing[];
  /** what he holds, in the order he took it */
  readonly held: number[] = [];
  private readonly was: boolean[];
  readonly count = { taken: 0, put: 0, thrown: 0, fits: 0, out: 0, lost: 0 };
  /** `wall`: how far a thing gets that goes from x to `to` at height y (a tall solid or a shut door stops it). `floor`: the top of the first floor under (x, y) that a thing lies on, or Infinity */
  constructor(readonly row: HoardRow, private readonly floor: (x: number, y: number) => number, private readonly wall: (x: number, to: number, y: number) => number = (_x, to) => to) {
    this.things = row.things.map((q) => ({ kind: q.kind, x: q.x, y: q.floor, vx: 0, vy: 0, is: 'lies', shape: -1, free: true, t: 0 }));
    this.was = row.doors.map(() => false);
  }
  filled(shape: number) { return this.things.findIndex((q) => q.is === 'in' && q.shape === shape); }
  open(door: number) { return this.row.doors[door].by.every((k) => this.filled(k) >= 0); }
  /** the shape he stands at, or -1 */
  near(him: HandsHim) { let best = -1, d: number = HANDS2.at; this.row.shapes.forEach((s, k) => { const q = Math.abs(s.x - him.x); if (q < d && Math.abs(s.floor - him.y) < 40) { d = q; best = k; } }); return best; }
  private drop(i: number, him: HandsHim, ahead: number, vx: number, vy: number) {
    this.held.splice(this.held.indexOf(i), 1);
    Object.assign(this.things[i], { is: 'falls', x: this.wall(him.x, him.x + him.facing * ahead, him.y - 26), y: him.y - 26, vx, vy, free: false });
  }
  /** a tap. Null: none of this rule's business */
  tap(him: HandsHim): HandsEvent[] | null {
    const k = him.climbing ? -1 : this.near(him);
    if (k >= 0) {
      const inIt = this.filled(k), mine = this.held.find((i) => this.things[i].kind === this.row.shapes[k].kind), s = this.row.shapes[k];
      if (inIt < 0 && mine !== undefined) {
        this.held.splice(this.held.indexOf(mine), 1);
        Object.assign(this.things[mine], { is: 'in', shape: k, x: s.x, y: s.floor, vx: 0, vy: 0, free: false });
        this.count.fits++;
        return [{ what: 'fits', thing: mine }];
      }
      if (inIt >= 0 && this.held.length < 2) { Object.assign(this.things[inIt], { is: 'held', shape: -1 }); this.held.push(inIt); this.count.out++; return [{ what: 'out', thing: inIt }]; }
    }
    const last = this.held.at(-1);
    if (last === undefined) return null;
    this.drop(last, him, HANDS2.ahead, him.facing * HANDS2.vx, HANDS2.vy);
    this.count.put++;
    return [{ what: 'puts', thing: last }];
  }
  step(dt: number, him: HandsHim): HandsEvent[] {
    const out: HandsEvent[] = [], H = HANDS2;
    this.t += dt;
    // both full, and he takes hold of a vine: a hand opens
    if (him.climbing && this.held.length > 1) { const i = this.held[0]; this.drop(i, him, 0, 0, 0); this.things[i].y = him.y; this.count.thrown++; out.push({ what: 'throws', thing: i }); }
    this.things.forEach((q, i) => {
      if (q.is === 'falls') {
        q.vy += H.g * dt; q.x = this.wall(q.x, q.x + q.vx * dt, q.y - 14);
        const y = q.y + q.vy * dt, f = q.vy > 0 ? this.floor(q.x, q.y - 1) : Infinity;
        const crack = this.row.cracks?.some((c) => q.x > c.x0 && q.x < c.x1 && Math.abs(c.floor - f) < 2 && y >= f);
        if (crack || (f === Infinity && q.vy > 900)) { Object.assign(q, { is: 'lost', t: H.home }); this.count.lost++; out.push({ what: 'lost', thing: i }); return; }
        q.y = y;
        if (y >= f) { Object.assign(q, { y: f, vx: 0, vy: 0, is: 'lies' }); out.push({ what: 'lands', thing: i }); }
      } else if (q.is === 'lost' && (q.t -= dt) <= 0) { const h = this.row.things[i]; Object.assign(q, { is: 'lies', x: h.x, y: h.floor, free: true }); out.push({ what: 'home', thing: i }); }
      const d = Math.max(Math.abs(q.x - him.x), Math.abs(q.y - him.y));
      if (!q.free && q.is !== 'in' && q.is !== 'held' && d > H.away) q.free = true;
      if (q.is === 'lies' && q.free && this.held.length < 2 && !him.climbing && Math.abs(q.x - him.x) < H.takes && Math.abs(q.y - him.y) < 30) { q.is = 'held'; this.held.push(i); this.count.taken++; out.push({ what: 'takes', thing: i }); }
    });
    this.row.doors.forEach((_d, k) => { const o = this.open(k); if (o !== this.was[k]) { this.was[k] = o; if (!o) for (const q of this.things) if ((q.is === 'lies' || q.is === 'falls') && Math.abs(q.x - this.row.doors[k].x) < H.door / 2 + 16 && q.y <= this.row.doors[k].floor + 2 && q.y > this.row.doors[k].top) q.x = this.row.doors[k].x + (him.x < this.row.doors[k].x ? -1 : 1) * (H.door / 2 + 18); out.push({ what: o ? 'opens' : 'shuts', door: k }); } });
    return out;
  }
}

/** what is wrong with a row, in words */
export function hoardFaults(r: HoardRow): string[] {
  const bad: string[] = [];
  r.doors.forEach((d, k) => {
    if (d.floor - d.top < 60) bad.push(`door ${k} is ${d.floor - d.top} px tall, no wall`);
    if (!d.by.length || d.by.some((n) => !r.shapes[n])) bad.push(`door ${k}: no such shape (${d.by.join(', ')})`);
    for (const n of d.by) if (r.shapes[n] && Math.abs(r.shapes[n].x - d.x) < HANDS2.door / 2 + 12) bad.push(`door ${k} stands in shape ${n}`);
  });
  r.shapes.forEach((s, k) => { if (!r.things.some((q) => q.kind === s.kind)) bad.push(`shape ${k}: there is no ${s.kind}`); if (r.shapes.some((q, n) => n > k && q.floor === s.floor && Math.abs(q.x - s.x) < HANDS2.at)) bad.push(`shape ${k} lies too near another`); });
  return bad;
}
