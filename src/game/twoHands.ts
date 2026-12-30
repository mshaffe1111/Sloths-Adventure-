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
import { comesHome, deadEnds, GONE, HAND, IN, placeOf, settled, wayOut, type HoardMap, type Move, type State } from './hoardWays.ts';

export type ThingKind = 'lid' | 'stick' | 'sock';
export interface HoardRow {
  /** what stands or hangs at the wall behind it all and tells of him, each once in the level (hoardPaint.ts); nothing to do with it */
  his?: ReadonlyArray<{ n: 'bed' | 'cooled' | 'drawing'; x: number; y: number }>;
  things: ReadonlyArray<{ kind: ThingKind; x: number; floor: number; /** it is in this shape as he comes (x and floor are the shape's); lost, it is there again */ in?: number }>;
  /** `catches`: its thing, let go over a shaft so near it (px), falls into it by itself */
  shapes: ReadonlyArray<{ kind: ThingKind; x: number; floor: number; catches?: number }>;
  /** a door, x its middle; `by` its shapes, by their place in the list */
  doors: ReadonlyArray<{ x: number; top: number; floor: number; by: readonly number[]; /** once open it stays so */ keeps?: true; /** it lets him by and then falls shut for good: nobody carries a thing back */ behind?: true }>;
  /** cracks he walks over and a thing does not */
  cracks?: ReadonlyArray<{ x0: number; x1: number; floor: number }>;
  /** a coal that rolls out of shape `from` (its thing lies on the hole: none comes) to `to`, along the floor there: `every` s, `v` px/s. It sweeps along what lies loose, and him, unless he holds the lid before him */
  coals?: ReadonlyArray<{ from: number; to: number; every: number; v: number; /** what he lets fall at this open hole, or up to so far before it on the coals' way (px), it spits out behind it: they do not take it along */ spits?: number }>;
  /** a floor so hot that only the sock gets over it: without it he is so far in, sits down, and trots back the way he came (hoardTools.ts). No heart */
  hot?: { x0: number; x1: number; floor: number };
  /** A PIPE a coal and a thing get through and he does not: the block over the slit is a floor of the level, `top` its top; who came down along its corner with a foot over it was in it, for good (pieces/twoHandsPiece.ts rock) */
  pipes?: ReadonlyArray<{ x0: number; x1: number; top: number; floor: number; /** nothing stays in it: what the coals left there (he covered their hole meanwhile) rolls on out, this way */ clears?: 1 | -1 }>;
  /** LOOSE BOARDS over a shaft (a floor no thicker than 16 px: it holds him, and nothing he lets go): drawn with gaps and light between them; they creak and give as he steps on them */
  loose?: ReadonlyArray<{ x0: number; x1: number; floor: number }>;
  /** ropes rolled up at the top of a ledge: who stands up there lets them down, for good */
  ropes?: ReadonlyArray<{ x: number; top: number; bottom: number }>;
  /** the rooms as places (hoardWays.ts): with it nobody is locked out, whatever he does */
  map?: HoardMap;
  /** the place he begins in (by its place in the map's list; 0) */
  starts?: number;
  /** WHAT DOT SAYS, each once: to who has been on this floor between x0 and x1 so long (s) while this shape still holds its thing; or while a hand of his is `free`; or both are `full` (`by`: and a third
   *  thing lies at his feet). It goes as soon as that is over */
  hints?: ReadonlyArray<{ x0: number; x1: number; floor: number; after: number; text: string; shape?: number; hands?: 'free' | 'full'; by?: true; /** while he has this in a hand */ holds?: ThingKind }>;
  /** ONE LOOK AHEAD, upright: as he first stands on this floor between x0 and x1 the picture goes to `to` and comes back (sideways he sees it from where he stands) */
  look?: { x0: number; x1: number; floor: number; to: readonly [number, number] };
  /** the one in the sock sits here in the wall, and looks out as he goes by, once */
  peeps?: { x: number; floor: number };
  /** HOOKS by the way out: who goes past `x` hangs up on them whatever he still has in his hands (their middles, on this floor), and goes on with both hands empty */
  hooks?: { x: number; at: readonly [number, number]; floor: number };
  /** the hoard that begins here (x): he is in the last one he has come to */
  from?: number;
  /** who is past here: this thing gets down from its shape by itself and is this rule's no more (visit.ts: it goes with him) */
  frees?: { thing: number; past: number };
  /** the rooms the view holds whole, however he goes about in them (world px) */
  sees?: { x0: number; y0: number; x1: number; y1: number };
}
export const HANDS2 = {
  /** he takes up what lies this near (px), and it is his again once he has been this far off */
  takes: 26, away: 54,
  /** a shape takes its thing this near (px); it is taken out from this near, on either side, whichever way he looks (the lead, 12-30: 45 px off with his back to it SCOUT-W7 tapped twice, got nothing, and thought the sock gone for good; and 12-29: within reach is what looks within reach; at 36 a stranger touched
   *  the box, got nothing, and thought she had spoilt the room); of two in reach the one he faces (`behind`: so much farther the other counts). One just filled holds its thing so long (s): a tap too many does not undo it */
  at: 84, out: 60, /** ... and who stands before it looks at it, whichever way he is turned (as wide as it is drawn) */ before: 34, behind: 60, keeps: 0.9, /** and one just taken out stays in his hand so long (s) */ outs: 0.5,
  /** he bends down to one so far under his feet (px): from the end of the pipe, 84 px over it, a child stood right above the lid, tapped it, and nothing happened, for good (ART-W6's play, 12-30) */
  stoops: 92,
  /** both hands full, a rope is taken only by a wish: his thumb held up at it so long (s), never by a hop, wherever he hops from. Who runs right ends pressed against the wall, 3 px from the rope: right under it is the ordinary
   *  place to hop from there, and no wish (SCOUT-W7: 5 of 5 threw a thing down; flicks of up to 0.37 s) */
  wish: 0.5,
  /** ... and who hops there so often in vain is told how */
  vain: 3,
  /** at a shut gate so long (s) and it is said what its holes want, once; and so much longer, which thing is missing, by name; and again each so many s, so often, as long as nothing goes in (a thing that goes in begins it anew) */
  gate: 4, name: 10, repeat: 25, times: 3,
  /** before the hot floor without the sock, sent back so often, or so long there (s): it is said what gets over */
  sentBack: 2, hotFor: 12,
  /** a rope is let down by who stands this near it at its top (px) */
  rope: 90,
  /** THE HOT FLOOR without the sock: so far in (px) he sits down with a yelp, so long (s), then he trots back, so fast, in hops so high (px/s) */
  deep: 230, yelps: 0.8, trots: 300, trotHop: 230, hopsOff: 340,
  /** how it leaves his hand (px, px/s) */
  ahead: 24, vx: 70, vy: -170, g: 1500,
  /** down a shaft: over its shape by more than this (px) it is drawn there, so fast (px/s) */
  high: 90, draws: 330,
  /** a hand opens once he has climbed this far (px), and has held on so long (s): a flick beside a vine's foot, and the thing was gone */
  climbs: 24, holds: 0.34,
  /** what is lost is home after this long (s); with no way left to the end, what he lacks after this long */
  home: 0.9, noWay: 1.2,
  /** THE SOCK, on hot ground: he is in it. How high it hops as he goes, and the most he jumps in it (px/s); so long on cool ground, and he is out (s) */
  sockHop: 300, sockJump: 470, sockOff: 0.12,
  /** THE STICK is 9-1's (stick.ts): one flick, and he comes down on it; it throws him over a ledge (px/s), and on, a little higher, as long as the thumb that flicked stays up */
  bounces: [980, 1010],
  /** A COAL: how big (px); it throws him back this fast, this long (px/s, s) */
  coal: 15, back: 430, backs: 0.42, /** ... and its light runs along the floor before it so far (px): upright he saw the coal itself only 0.53 s before it had him */ light: 260,
  /** a door is this thick; it goes up, and comes down, in so long (px, s); it stops over him this near its middle. HE NEVER SLIPS THROUGH AS IT SHUTS, or he stands behind it with its key in his hand:
   *  its shapes lie at least `off` from it (px), so it is a wall before he is there */
  door: 20, moves: 0.25, shuts: 0.14, under: 26, off: 90, /** two shapes stand so far from each other (px) */ between: 120, /** he is so far past a door that falls shut behind him (px) */ gone: 70, /** two things on the floor lie so far from each other (px) */ apart: 34,
} as const;
export interface Thing { kind: ThingKind; x: number; y: number; vx: number; vy: number; is: 'lies' | 'held' | 'falls' | 'in' | 'lost' | 'gone' | /** on its way here (pieces/twoHandsPiece.ts HoardsPiece) */ 'comes'; /** which shape it is in */ shape: number; /** a coal rolls it along, or it rolls out of a pipe: when it last touched the floor. Heard once, as it comes to lie (15 landings a second were a patter; the lead's play, 12-30) */ rolls?: number; /** he may take it up */ free: boolean; t: number; /** it falls down a shaft into this shape */ into?: number; /** it falls from his hand (no coal has it) */ mine?: boolean; /** on a hook */ hung?: boolean }
export interface HandsHim { x: number; y: number; facing: 1 | -1; climbing: boolean; /** where he was as his thumb came down for this tap: running by, he looked at the box then */ was?: number }
export type HandsEvent = { what: 'takes' | 'puts' | 'throws' | 'lands' | 'fits' | 'out' | 'lost' | 'home' | 'calls' | 'hangs' | 'goes'; thing: number } | { what: 'opens' | 'shuts'; door: number } | { what: 'rope'; rope: number };

export class TwoHands {
  t = 0;
  readonly things: Thing[];
  /** what he holds, in the order he took it */
  readonly held: number[] = [];
  private readonly was: boolean[];
  /** no way to the end is left: since when (s) */
  private took: number | null = null;
  private tookT = 0;
  private noWay = 0;
  private lastState = '';
  private closed = false;
  /** the doors that stay as they are now */
  private readonly kept: Array<'open' | 'shut' | undefined> = [];
  /** the ropes that hang, a bit each */
  made = 0;
  /** the side of the hot floor he would trot back to */
  hotSide: -1 | 1 = -1;
  readonly count = { taken: 0, put: 0, thrown: 0, fits: 0, out: 0, lost: 0 };
  /** `wall`: how far a thing gets that goes from x to `to` at height y (a tall solid or a shut door stops it). `floor`: the top of the first floor under (x, y) that a thing lies on, or Infinity */
  constructor(readonly row: HoardRow, private readonly floor: (x: number, y: number) => number, private readonly wall: (x: number, to: number, y: number) => number = (_x, to) => to) {
    this.things = row.things.map((q) => ({ kind: q.kind, x: q.x, y: q.floor, vx: 0, vy: 0, is: q.in === undefined ? 'lies' : 'in', shape: q.in ?? -1, free: q.in === undefined, t: 0 }));
    this.was = row.doors.map(() => false);
  }
  filled(shape: number) { return this.things.findIndex((q) => q.is === 'in' && q.shape === shape); }
  open(door: number) { return this.kept[door] ? this.kept[door] === 'open' : this.row.doors[door].behind ? true : this.row.doors[door].by.every((k) => this.filled(k) >= 0); }
  /** the filled shape he could take from here with a hand free, or -1: the one he faces first */
  near(him: HandsHim, within: number = HANDS2.out) { return this.reach(him, (k) => (this.filled(k) >= 0 ? within : 0)); }
  /** the shape in reach that counts for him, `far`: how near this one must be (0: it does not count) */
  private reach(him: HandsHim, far: (k: number, ahead: boolean) => number) {
    let best = -1, d = Infinity;
    this.row.shapes.forEach((s, k) => { const to = s.x - him.x, q = Math.abs(to), from = s.x - (him.was ?? him.x), ahead = q < HANDS2.before || to * him.facing > 0 || Math.abs(from) < HANDS2.before || from * him.facing > 0; if (him.y - s.floor >= 40 || s.floor - him.y >= HANDS2.stoops || q > far(k, ahead)) return; const c = q + (ahead ? 0 : HANDS2.behind); if (c < d) { d = c; best = k; } });
    return best;
  }
  /** where everything is, for hoardWays; null: somewhere between two places */
  state(him: HandsHim): State | null {
    const m = this.row.map;
    if (!m || him.climbing) return null;
    const at = this.things.map((q) => (q.is === 'held' ? HAND : q.is === 'in' ? IN + q.shape : q.is === 'gone' ? GONE : q.is === 'lies' ? placeOf(m, q.x, q.y) : NaN)), h = placeOf(m, him.x, him.y);
    return h < 0 || at.some((q) => q !== q || q === undefined) ? null : settled(m, { him: h, at: at.map((q, i) => (q === -1 && this.things[i].is !== 'held' ? -9 : q)), held: [...this.held], made: this.made });
  }
  /** the shortest way to the end from here, in moves (the hands that play it read it, tools/testlink/w99hand.mjs) */
  plan(him: HandsHim): Move[] | null { const s = this.state(him); return s && this.row.map ? wayOut(this.row, this.row.map, s) : null; }
  /** nobody is locked out: with no way left, what he lacks comes home */
  private rescue(dt: number, him: HandsHim, out: HandsEvent[]) {
    const s = this.state(him), m = this.row.map!;
    if (!s) return;
    const k = JSON.stringify(s);
    if (k !== this.lastState) { this.lastState = k; this.closed = !wayOut(this.row, m, s); if (!this.closed) this.noWay = 0; }
    if (!this.closed || (this.noWay += dt) < HANDS2.noWay) return;
    for (const i of comesHome(this.row, m, s, homes(this.row, m))) { Object.assign(this.things[i], { is: 'lost', shape: -1, t: 0.4 }); this.count.lost++; out.push({ what: 'calls', thing: i }); }
    this.noWay = 0;
  }
  /** how far it gets from x to `to`, its foot at y: with its middle and with its foot (thrown at a ledge's lip its middle was over the edge, its foot in the rock, and down it went inside) */
  private past(x: number, to: number, y: number) { return this.wall(x, this.wall(x, to, y - 14), y - 1); }
  private drop(i: number, him: HandsHim, ahead: number, vx: number, vy: number) {
    this.held.splice(this.held.indexOf(i), 1);
    Object.assign(this.things[i], { is: 'falls', x: this.past(him.x, him.x + him.facing * ahead, him.y - 26), y: him.y - 26, vx, vy, free: false, hung: false, into: undefined, mine: true, rolls: undefined });
  }
  /** a tap. Null: none of this rule's business */
  tap(him: HandsHim, /** this he does not put down here (the sock he is in) */ keeps?: ThingKind): HandsEvent[] | null {
    const has = (k: number) => this.held.find((i) => this.things[i].kind === this.row.shapes[k].kind);
    // (what a tap could do at each: in, if it is empty and he has its thing; out, if it is filled and he has a hand free; one just filled hears no second tap)
    const k = him.climbing ? -1 : this.reach(him, (n) => { const q = this.filled(n); return q < 0 ? (has(n) === undefined ? 0 : HANDS2.at) : this.t < this.things[q].t ? HANDS2.at : this.held.length < 2 ? HANDS2.out : 0; });
    if (k >= 0) {
      const inIt = this.filled(k), mine = has(k), s = this.row.shapes[k];
      // (and one just taken out does not go back in at the next tap: a thumb whose tap was felt late, tapped twice, put it back for ever)
      if (inIt < 0 && mine !== undefined && this.things[mine].shape === -2 - k && this.t < this.things[mine].t) return [];
      if (inIt < 0 && mine !== undefined) {
        this.held.splice(this.held.indexOf(mine), 1);
        Object.assign(this.things[mine], { is: 'in', shape: k, x: s.x, y: s.floor, vx: 0, vy: 0, free: false, t: this.t + HANDS2.keeps });
        this.count.fits++;
        return [{ what: 'fits', thing: mine }];
      }
      if (inIt >= 0 && this.t < this.things[inIt].t) return [];
      if (inIt >= 0) { Object.assign(this.things[inIt], { is: 'held', shape: -2 - k, t: this.t + HANDS2.outs }); this.held.push(inIt); this.count.out++; return [{ what: 'out', thing: inIt }]; }
    }
    const last = this.held.filter((i) => this.things[i].kind !== keeps).at(-1);
    if (last === undefined) return this.held.length ? [] : null;
    this.drop(last, him, HANDS2.ahead, him.facing * HANDS2.vx, HANDS2.vy);
    this.count.put++;
    return [{ what: 'puts', thing: last }];
  }
  step(dt: number, him: HandsHim): HandsEvent[] {
    const out: HandsEvent[] = [], H = HANDS2;
    this.t += dt;
    this.row.doors.forEach((d, k) => { if (d.keeps && !this.kept[k] && this.open(k)) this.kept[k] = 'open'; if (d.behind && !this.kept[k] && him.x > d.x + H.gone) this.kept[k] = 'shut'; });
    { const f = this.row.frees, q = f && this.things[f.thing]; if (f && q && q.is === 'in' && him.x > f.past) { Object.assign(q, { is: 'gone', shape: -1 }); out.push({ what: 'goes', thing: f.thing }); } }
    { const h = this.row.hooks; if (h && this.held.length && him.x > h.x) for (const i of [...this.held]) { const x = h.at.find((a) => !this.things.some((q) => q.hung && q.x === a)) ?? h.at[0]; this.held.splice(this.held.indexOf(i), 1); Object.assign(this.things[i], { is: 'lies', x, y: h.floor, vx: 0, vy: 0, free: false, hung: true }); out.push({ what: 'hangs', thing: i }); } }
    // both full, and he climbs: a hand opens (not as he only touches a vine: at its foot, his thumb still down, he dropped again what he had just picked up)
    if (!him.climbing) this.took = null; else if (this.took === null) { this.took = him.y; this.tookT = this.t; }
    if (him.climbing && this.held.length > 1 && Math.abs(him.y - this.took!) >= HANDS2.climbs && this.t - this.tookT >= HANDS2.holds) { const i = this.held[0]; this.drop(i, him, 0, 0, 0); this.things[i].y = him.y; this.count.thrown++; out.push({ what: 'throws', thing: i }); }
    this.things.forEach((q, i) => {
      if (q.is === 'falls') {
        q.vy += H.g * dt; q.x = this.past(q.x, q.x + q.vx * dt, q.y);
        const y = q.y + q.vy * dt, f = q.vy > 0 ? this.floor(q.x, q.y - 1) : Infinity;
        const crack = this.row.cracks?.some((c) => q.x > c.x0 && q.x < c.x1 && Math.abs(c.floor - f) < 2 && y >= f);
        if (crack || (f === Infinity && q.vy > 900)) { Object.assign(q, { is: 'lost', t: H.home }); this.count.lost++; out.push({ what: 'lost', thing: i }); return; }
        // DOWN THE SHAFT INTO ITS PLACE: a shape right under him takes its own thing as it falls (never one a coal rolls by: that one hardly leaves the floor)
        q.into ??= ((k) => (k < 0 ? undefined : k))(this.row.shapes.findIndex((s, k) => !!s.catches && s.kind === q.kind && s.floor === f && q.y < f - H.high && Math.abs(s.x - q.x) < s.catches && this.filled(k) < 0));
        if (q.into !== undefined) {
          const s = this.row.shapes[q.into];
          if (this.filled(q.into) >= 0) q.into = undefined;
          else { q.vx = 0; q.x = this.wall(q.x, q.x + Math.max(-H.draws * dt, Math.min(H.draws * dt, s.x - q.x)), q.y - 14); if (y >= f) { this.count.fits++; Object.assign(q, { is: 'in', shape: q.into, x: s.x, y: s.floor, vx: 0, vy: 0, free: false, t: this.t + H.keeps, into: undefined }); out.push({ what: 'fits', thing: i }); return; } }
        }
        q.y = y;
        // (the hot floor is too hot for a thing as well: it hops off, to the side he goes back to. A sock out there and he without it: nobody would ever fetch it)
        const h = this.row.hot;
        if (y >= f && h && Math.abs(f - h.floor) < 4 && q.x > h.x0 - 24 && q.x < h.x1 + 24) { Object.assign(q, { y: f, vx: this.hotSide * H.hopsOff, vy: -H.trotHop, free: false }); return; }
        const spit = y >= f && q.mine ? this.row.coals?.find((c) => { const s = this.row.shapes[c.from], way = Math.sign(c.to - s.x), on = (q.x - s.x) * way; return !!c.spits && this.filled(c.from) < 0 && Math.abs(f - s.floor) < 4 && on > -34 && on < c.spits; }) : undefined;
        if (spit) { Object.assign(q, { y: f, vx: -Math.sign(spit.to - this.row.shapes[spit.from].x) * H.hopsOff, vy: -H.trotHop, free: false }); return; }
        // (never one on top of the other: it rolls off to the side with room)
      if (y >= f) { const on = this.things.find((o) => o !== q && o.is === 'lies' && Math.abs(o.y - f) < 3 && Math.abs(o.x - q.x) < H.apart); if (on) { const to = on.x + (q.x >= on.x ? 1 : -1) * H.apart, a = this.wall(q.x, to, f - 14); q.x = Math.abs(a - on.x) >= H.apart - 1 && this.floor(a, f - 1) === f ? a : this.wall(q.x, 2 * on.x - to, f - 14); }
        Object.assign(q, { y: f, vx: 0, vy: 0, is: 'lies' }); if (q.rolls !== undefined) q.rolls = this.t; else out.push({ what: 'lands', thing: i }); }
      } else if (q.is === 'lost' && (q.t -= dt) <= 0) { const h = this.row.things[i]; const full = h.in !== undefined && this.filled(h.in) < 0; Object.assign(q, { is: full ? 'in' : 'lies', shape: full ? h.in : -1, x: h.x, y: h.floor, free: !full, into: undefined }); out.push({ what: 'home', thing: i }); }
      if (q.is === 'lies') { const s = this.row.pipes?.find((a) => a.clears && Math.abs(q.y - a.floor) < 4 && q.x > a.x0 - 8 && q.x < a.x1 + 8); if (s) Object.assign(q, { is: 'falls', vx: s.clears! * 210, vy: -60, free: true, rolls: this.t }); else if (q.rolls !== undefined && this.t - q.rolls > 0.12) { q.rolls = undefined; out.push({ what: 'lands', thing: i }); } }
      const d = Math.max(Math.abs(q.x - him.x), Math.abs(q.y - him.y));
      if (!q.free && q.is !== 'in' && q.is !== 'held' && d > H.away) q.free = true;
      if (q.is === 'lies' && q.free && this.held.length < 2 && !him.climbing && Math.abs(q.x - him.x) < H.takes && Math.abs(q.y - him.y) < 30) { q.is = 'held'; q.hung = false; this.held.push(i); this.count.taken++; out.push({ what: 'takes', thing: i }); }
    });
    this.row.ropes?.forEach((r, k) => { if (!(this.made & (1 << k)) && !him.climbing && Math.abs(him.y - r.top) < 4 && Math.abs(him.x - r.x) < H.rope) { this.made |= 1 << k; out.push({ what: 'rope', rope: k }); } });
    if (this.row.map) this.rescue(dt, him, out);
    this.row.doors.forEach((_d, k) => { const o = this.open(k); if (o !== this.was[k]) { this.was[k] = o; if (!o) for (const q of this.things) if ((q.is === 'lies' || q.is === 'falls') && Math.abs(q.x - this.row.doors[k].x) < H.door / 2 + 16 && q.y <= this.row.doors[k].floor + 2 && q.y > this.row.doors[k].top) q.x = this.row.doors[k].x + (him.x < this.row.doors[k].x ? -1 : 1) * (H.door / 2 + 18); out.push({ what: o ? 'opens' : 'shuts', door: k }); } });
    return out;
  }
}

/** where each thing is at first, on paper */
export const homes = (r: HoardRow, m: HoardMap): number[] => r.things.map((q) => (q.in === undefined ? placeOf(m, q.x, q.floor) : IN + q.in));
/** what is wrong with a row, in words */
export function hoardFaults(r: HoardRow): string[] {
  const bad: string[] = [];
  r.doors.forEach((d, k) => {
    if (d.floor - d.top < 60) bad.push(`door ${k} is ${d.floor - d.top} px tall, no wall`);
    if (!d.behind && (!d.by.length || d.by.some((n) => !r.shapes[n]))) bad.push(`door ${k}: no such shape (${d.by.join(', ')})`);
    for (const n of d.by) if (r.shapes[n] && Math.abs(r.shapes[n].x - d.x) < HANDS2.off) bad.push(`door ${k} is ${Math.abs(r.shapes[n].x - d.x)} px from shape ${n}, under ${HANDS2.off}: he slips through as it shuts`);
  });
  r.shapes.forEach((s, k) => { if (!r.things.some((q) => q.kind === s.kind)) bad.push(`shape ${k}: there is no ${s.kind}`); if (r.shapes.some((q, n) => n > k && q.floor === s.floor && Math.abs(q.x - s.x) < HANDS2.between)) bad.push(`shape ${k} stands too near another`); });
  r.things.forEach((q, i) => { const s = q.in === undefined ? undefined : r.shapes[q.in]; if (q.in !== undefined && (!s || s.kind !== q.kind || s.x !== q.x || s.floor !== q.floor)) bad.push(`thing ${i} is not in shape ${q.in}, where it says it is`); });
  // THE ROOMS ARE PLAYED BEFORE A THUMB PLAYS THEM: there is a way to the end, and with what comes home there is one from every state he can bring about
  if (!bad.length && r.map) {
    const m = r.map, home = homes(r, m), first = settled(m, { him: r.starts ?? 0, at: [...home], held: [] });
    if (home.some((q) => q < 0)) bad.push('a thing lies in no place of the map');
    else if (!wayOut(r, m, first)) bad.push('there is no way from its start to its end');
    else for (const s of deadEnds(r, m, first).dead) if (!wayOut(r, m, { ...s, at: s.at.map((q, i) => (comesHome(r, m, s, home).includes(i) ? home[i] : q)) })) { bad.push(`no way out, whatever comes home: he is in ${m.places[s.him].name}`); break; }
  }
  return bad;
}
