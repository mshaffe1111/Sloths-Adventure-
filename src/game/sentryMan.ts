/**
 * sentryMan — THE STONE SENTRY, what he does in 7-5, 7-8 and 7-9 alike (ENG-W7SENTRY; SCOUT-W7's list, ruled by the lead 12-23). Small, cross, and polite. He never speaks
 * and never hurts. He sleeps standing; DUST on his feet says how fast. A knock, and a breath later: the dusty one shivers, and a present drops out of the crook of his arm; the
 * clean one opens his eyes and lifts his MOSS, politely, bald under it. Who comes along then goes where Pokey WAS, a moment late and at a proper walk, stops at an edge,
 * never hops, never falls. The rule alone, plain and pure: pieces/sentryPiece.ts runs it on a stage, and draws it. It names no stage and no x.
 */
import { breathNow } from './faceStone.ts';
import type { Platform } from './types.ts';

export const SENTRY = {
  /** his walk (px/s, ruled); how late he sees where Pokey is (s: SCOUT-W7's page); one behind the other this far apart (px), shoved up to `tight` when the last lacks a little */
  walk: 190, late: 0.5, gap: 32, tight: 22, room: [66, 96],
  /** a knock is for the nearest this near, on the side Pokey faces (px) */
  knock: 95,
  /** (ENG-W6LEAF) one whose feet the wind has blown clean snores while Pokey is this near him (px): then feet say nothing, and three of them were taken for awake (READ-1). Not from further off: who
   *  walks at night the prints on the floor say, and nothing else */
  naps: 240,
  /** a knock into the air this near before a sleeper: he stirs, so a child knows he is close (px; s). One without dust half opens an eye: he is the one to knock on. A z over a head is only for one who was knocked on, shivered, and sleeps on (READ-2, the lead) */
  close: 190, stirs: 0.7,
  /** the moss goes up and down (s); it goes up this long after the eyes open (s, ruled); a dusty one shivers (s); he nods off (s) */
  moss: 1.1, eyes: 0.8, shiver: 0.7, nods: 0.8,
  /** Pokey still this near as the moss goes up: he is thanked (px) */
  thanks: 130,
  /** a present: out of his arm, and away along the floor (px), so quickly (px/s) */
  gift: { from: 34, far: 140, v: 190 },
  /** soft sand under a floor that has gone: he sits in it (s), walks out so fast (px/s), up a ramp so long from its left end (px) */
  sand: { sits: 0.9, walk: 120, ramp: 82, /** the same when he is waited for at the door; and out of it he shakes the sand out of his ears (s) */ quick: 0.25, ears: 0.9 },
  /** waited for at the door he hurries (px/s) */
  hurry: 300,
  /** on the plate he sneezes, if he was in the sand (s) */
  sneeze: 0.8,
  /** so far over their heads at the last sill he sees them all under him, whichever way he looks (px) */
  above: 120,
  /** those who say goodbye on sight set out for the sill so soon after he is through (s; else a breath) */
  heels: 0.25,
  /** nobody woke him, and he came by himself: he yawns as he comes, and once more on the plate: his mouth opens once, as the gates' in 7-1 (s) */
  yawn: 0.9,
  /** has Pokey stood still so long right behind a cracked tile, they come over it all the same, and past him if there is no room behind him (s) */
  patient: 1,
  /** before a cracked tile he stops and looks down at it (s) */
  peer: 0.45,
  /** they lift their mosses to him who has left them, up to this high over them (px: the stairs of 7-5's end) */
  over: 300,
  /** the first of them stands so near before the sill; a ledge over a hole is this much over their way at the most (px) */
  sill: 20, ledge: 420,
  /** before the sill, saying goodbye, they stand so far apart (px), the one with the flower the nearest */ apart: 80,
  /** seen in the wall, they trot along under him, the first so far ahead of him, one behind the other so far, and so fast at the most (px; px/s) */
  under: { ahead: 44, gap: 50, v: 340, /** they never stop behind a pillar, but so far inside the next arch, so far apart */ in: 26, by: 34, /** and come out once they are behind the last bit of wall before the doorway */ wall: 62 },
  /** he stands on what is this near under or over his feet, a step no higher (px); an edge is this near his middle (px) */
  step: 14, edge: 10,
} as const;

export interface SentryRow {
  x: number; floor: number;
  /** the dust on his feet: 1, 2, or 3 deep; unset, none: this one wakes */
  dust?: 1 | 2 | 3;
  /** (ENG-W6BASKET, ENG-W6LEAF) the wind has blown his feet clean: he sleeps as fast as his `dust` says, and it does not show */
  swept?: true;
  /** which way he looks (unset: right) */
  looks?: 1 | -1;
  /** the first one: a small white flower in his moss */
  flower?: true;
  /** a dusty one's present rolls off this way; so far (px; unset SENTRY.gift.far, one step is 50) */
  gift?: 1 | -1; rolls?: number;
  /** awake, he comes along behind Pokey */
  comes?: true;
  /** that he thanked Pokey is kept in the save (friendThanked.ts): 7-8's friend is awake for him then */
  keeps?: true;
  /** he sleeps, and wakes by the foot of a friend's spear too, as the friend walks past him */
  byFriend?: true;
  /** awake from the start */
  awake?: true;
  /** his name, for the moments a line or a piece may wait on: 'sentry:awake:<id>', 'sentry:thanked:<id>', 'sentry:gift:<id>' */
  id?: string;
}
export type SentryPhase = 'asleep' | 'hears' | 'shivers' | 'opens' | 'moss' | 'awake' | 'nods' | 'sinks' | 'climbs' | 'inside';
export type SentryEvent = { who: number; what: 'heard' | 'shivers' | 'gift' | 'opens' | 'moss' | 'thanked' | 'sets off' | 'stops' | 'nods off' | 'taps' | 'sinks' | 'is out' | 'stirs' | 'petal' | 'sneezes' | 'goes in' | 'comes out' | 'late' };
/** THEIR OWN WAY ROUND: a small doorway in the wall, too low for Pokey: they go in at the one end and come out at the other, on the same floor (px) */
export interface SentryWay { x0: number; x1: number; floor: number }
export interface Gift { x: number; y: number; v: number; to: number; t: number; got: boolean }
export interface Man {
  row: SentryRow; x: number; y: number; face: 1 | -1; phase: SentryPhase; t: number;
  /** eyes and rune, 0 shut and dark, 1 open and lit; the moss, 0 on his head, 1 all the way up; how far he looks down (0..1) */
  eyes: number; moss: number; down: number; looksDown: boolean;
  /** he walks now; how far he has walked (px), for his gait */
  goes: boolean; gone: number;
  dust: number; gift: Gift | null; given: boolean;
  /** the soft sand he is down in, and where he comes out of it; his place on a plate that wants two of them (0 the left dent, 1 the right); he stands in it */
  pit?: { x0: number; floor: number; deep: number; out: number }; post?: number; stands: boolean;
  /** he holds a door Pokey is through, until then (the sentries' own clock), and comes along again */
  holds?: number;
  /** in the wall: which way, and in which direction */
  way?: { i: number; dir: 1 | -1; /** where he is seen in there (px), which way he looks, and whether he trots: a picture, no rule */ at?: number; face?: 1 | -1; trots?: boolean };
  /** he stands at an edge he cannot follow over */
  blocked: boolean;
  /** a friend walked past him: he shivers a little dust off, no present, and it was that friend who woke him (his x) */
  brushed: boolean; by?: number;
  /** he shakes the sand out of his ears: left of it (s) */
  ears: number;
  /** he has been down in the sand; and on the plate he sneezes: left of it (s) */
  sandy: boolean; sneeze: number; paid?: true;
  /** FORGOTTEN, he woke by himself and comes along late (READ-1, the lead 12-23): he lifts no moss, thanks nobody, and has no petal; he yawns: left of it (s) */
  late?: true; yawn?: number;
  /** the tile he looks down at before he steps on it, and since when (by the sentries' own clock) */
  peer?: { x0: number; at: number };
  /** he stirs in his sleep: left of it (s) */
  stir: number;
  /** no dust on him, and stirred: one eye comes half open (0..1) */
  peeks: number; snores: boolean;
  /** he snores as he sleeps, seen from near (0..1: `swept`, SENTRY.naps) */
  naps?: number;
  /** he is this far off the floor (px): his shadow stays down */
  up?: number;
}

/** the top he stands on at x, as he stands at y: within a step of it, the highest */
export function floorAt(platforms: readonly Platform[], x: number, y: number): Platform | undefined {
  let best: Platform | undefined;
  for (const p of platforms) if (!p.broken && p.type !== 'bouncy' && x >= p.x && x <= p.x + p.width && Math.abs(p.y - y) <= SENTRY.step && (!best || p.y < best.y)) best = p;
  return best;
}

/** one stage's sentries: they follow one behind the other, so they are run together */
export class Sentries {
  readonly men: Man[];
  private readonly seen: Array<{ x: number; y: number; t: number }> = [];
  private readonly on: Array<Platform | undefined>;
  private t = 0; private stood?: number; private hisX = NaN; /** Pokey stands, now; his feet are on something */ private still = false; /** and for so long (s) */ private rests = 0; /** the side they have come over a tile from to him who stands there (0: no such thing) */ private lined: -1 | 0 | 1 = 0; private down = true; /** the tile one of them has just stepped on, and when */ private went = { x0: NaN, at: -9 };
  constructor(rows: readonly SentryRow[], readonly easy: boolean) {
    this.men = rows.map((row) => ({ row, x: row.x, y: row.floor, face: row.looks ?? 1, phase: row.awake ? 'awake' : 'asleep', t: 0, eyes: row.awake ? 1 : 0, moss: 0, down: 0, looksDown: false, goes: false, gone: 0, dust: row.dust ?? 0, gift: null, given: false, stands: false, blocked: false, brushed: false, ears: 0, sandy: false, sneeze: 0, stir: 0, peeks: 0, snores: false }));
    this.on = rows.map(() => undefined);
  }
  /** a plate that wants two of them: they stop on it and stay; its dents (px). They say goodbye only to him who is past `byeFrom` */
  plate?: { x0: number; x1: number; floor: number; dents: readonly number[] }; byeFrom?: number;
  ways?: readonly SentryWay[]; /** the arches over each way's hole, in which they are seen (sentryHall.ts) */ arches: ReadonlyArray<ReadonlyArray<{ x: number; w: number }>> = []; private readonly lastOut: number[] = [];
  /** cracked tiles in their way (heavyHall.ts): each bears one of them, not two. He waits for them: they have manners, and come one by one. He runs: they all run after him.
   *  `haste`: they are waited for at the door: no manners, and out of the sand at once */
  /** he is through their last door: they walk on to here by themselves, wherever he is, and stand there side by side (px); and when all of them do, they say goodbye */
  sill?: number;
  tiles?: ReadonlyArray<{ x0: number; x1: number; floor: number; gone: boolean }>; haste = false;
  get breath(): number { return breathNow(this.easy); }
  /** whom a knock from (x, y), facing `face`, is for, or -1: the nearest who SLEEPS (his friend 32 px behind him took it: 4 knocks of 7, READ-1); with no sleeper in reach, whoever is there */
  near(x: number, y: number, face: number, far: number = SENTRY.knock): number {
    const of = (asleep: boolean) => { let best = -1, d = far; this.men.forEach((m, i) => { const q = (m.x - x) * face; if ((m.phase === 'asleep') === asleep && Math.abs(m.y - y) < 40 && q > -20 && Math.abs(q) <= d) { d = Math.abs(q); best = i; } }); return best; };
    const i = of(true); return i >= 0 ? i : of(false);
  }
  /** a knock that is a step too far off */
  stirs(i: number) { const m = this.men[i]; if (m.phase === 'asleep') { m.stir = SENTRY.stirs; m.snores = false; } }
  /** nobody has woken him, and he is wanted at the door: he wakes by himself */
  rouse(i: number) { const m = this.men[i]; if (this.knock(i)) m.late = true; }
  knock(i: number): boolean { const m = this.men[i]; if (m.phase !== 'asleep') return false; m.phase = 'hears'; m.t = 0; return true; }
  /** through the last door, and all of them stand before the sill */
  atSill(): boolean { const all = this.men.filter((m) => m.row.comes && m.phase !== 'asleep'); return this.sill !== undefined && all.length > 0 && all.every((m) => !m.goes && Math.abs(m.y - all[0].y) < 5 && m.x > this.sill! - SENTRY.sill - all.length * SENTRY.apart && m.blocked); }
  /** he stands over them (DIRECT-63's cure, 12-24: on the slab right over the three he looked left, and no goodbye ever came): well above their heads, and no further than a step to the side of the first or the last */
  overThem(him: { x: number; y: number }, left: readonly Man[]): boolean { return this.atSill() && left.length > 0 && left.every((m) => m.y - him.y > SENTRY.above) && him.x > Math.min(...left.map((m) => m.x)) - 130 && him.x < Math.max(...left.map((m) => m.x)) + 130; }
  /** those who come along and stand at an edge he has crossed */
  left(him: { x: number; y: number }): Man[] {
    if (this.byeFrom !== undefined ? him.x < this.byeFrom : (this.tiles || this.ways) && !this.men.some((m) => m.blocked && m.phase !== 'asleep')) return [];
    const sill = this.atSill();
    return this.men.filter((m) => (m.phase === 'awake' || m.phase === 'moss') && m.row.comes && !m.goes && (Math.abs(m.x - him.x) > 90 || (sill && m.y - him.y > SENTRY.above)) && Math.abs(m.x - him.x) < 460 && m.y - him.y > -120 && m.y - him.y < SENTRY.over);
  }
  /** everybody awake lifts his moss, the one with the flower first (a piece that found no hand; the goodbye); looks down; nods off, standing */
  hats() { let k = 0; for (const m of [...this.men].sort((a, b) => Number(!!b.row.flower) - Number(!!a.row.flower))) if (m.phase === 'awake') { m.phase = 'moss'; m.t = -0.22 * k++; m.goes = false; } }
  lookDown(on: boolean) { for (const m of this.men) m.looksDown = on; }
  nodOff(i: number) { const m = this.men[i]; if (m.phase === 'awake') { m.phase = 'nods'; m.t = 0; m.goes = false; } }

  /** his floor has gone from under him: down into soft sand, and out by its ramp on the left, beside whoever stands there */
  sink(i: number, pit: { x0: number; floor: number; deep: number }) {
    const m = this.men[i]; let out = pit.x0 - 22; for (const q of [...this.men].sort((a, b) => b.x - a.x)) if (q !== m && (q.pit ? Math.abs(q.pit.out - out) < 24 : q.phase === 'awake' && Math.abs(q.x - out) < 24)) out -= SENTRY.gap;
    m.phase = 'sinks'; m.t = 0; m.goes = false; m.sandy = true; m.pit = { ...pit, out }; this.on[i] = undefined;
  }
  /** one step; `him`: Pokey; `still`: he stands still, and [a, b] is the piece he stands on, if the last of them should be shoved up on to it */
  step(dt: number, him: { x: number; y: number; /** false: he is in the air (his floor is the last one he stood on) */ grounded?: boolean }, platforms: readonly Platform[], piece?: readonly [number, number]): SentryEvent[] {
    const out: SentryEvent[] = [], say = (who: number, what: SentryEvent['what']) => out.push({ who, what });
    this.t += dt;
    if (him.grounded !== false || this.stood === undefined) this.stood = him.y;
    this.seen.push({ x: him.x, y: this.stood, t: this.t }); this.down = him.grounded !== false; this.still = him.grounded !== false && Math.abs(him.x - this.hisX) < 20 * dt; this.rests = this.still ? this.rests + dt : 0; this.hisX = him.x;
    while (this.seen.length > 1 && this.seen[1].t <= this.t - SENTRY.late) this.seen.shift();
    // (each stands on his floor, and goes with it: down with a piece, and up)
    this.men.forEach((m, i) => { if (m.pit) return; const p = this.on[i]; if (p && !p.broken && m.x >= p.x - 1 && m.x <= p.x + p.width + 1 && Math.abs(p.y - m.y) < 60) m.y = p.y; const f = floorAt(platforms, m.x, m.y); this.on[i] = f; if (f) m.y = f.y; });
    this.men.forEach((m, i) => this.one(m, i, dt, him, say));
    this.follow(dt, platforms, say, piece);
    return out;
  }
  private one(m: Man, i: number, dt: number, him: { x: number; y: number }, say: (w: number, e: SentryEvent['what']) => void) {
    const go = (p: SentryPhase) => { m.phase = p; m.t = 0; }, was = m.t;
    m.t += dt; m.stir = Math.max(0, m.stir - dt); m.ears = Math.max(0, m.ears - dt); m.sneeze = Math.max(0, m.sneeze - dt); if (m.yawn && m.phase !== 'inside') m.yawn = Math.max(0, m.yawn - dt);
    m.naps = Math.max(0, Math.min(1, (m.naps ?? 0) + (m.row.swept && m.phase === 'asleep' && Math.abs(him.x - m.x) < SENTRY.naps && Math.abs(him.y - m.y) < SENTRY.naps / 2 ? dt : -dt) * 4)); // (ENG-W6LEAF)
    const eyes = m.phase === 'opens' ? Math.min(1, m.t / 0.35) : m.phase === 'moss' || m.phase === 'awake' || m.phase === 'inside' || m.pit ? 1 : m.phase === 'nods' ? 1 - Math.min(1, m.t / SENTRY.nods) : 0;
    m.eyes = eyes; m.peeks = m.stir > 0 && !m.dust && m.phase === 'asleep' ? Math.sin((1 - m.stir / SENTRY.stirs) * Math.PI) : 0; m.down += (((m.looksDown || (!!m.peer && !m.goes)) && m.eyes > 0.5 ? 1 : 0) - m.down) * Math.min(1, dt * 9);
    m.moss = m.phase === 'moss' ? Math.sin(Math.max(0, Math.min(1, m.t / SENTRY.moss)) * Math.PI) ** 0.6 : 0;
    if (m.phase === 'hears') { if (was === 0 && !m.late) say(i, 'heard'); if (m.t >= this.breath) { if (m.dust) { go('shivers'); say(i, 'shivers'); } else { go('opens'); if (!m.late) say(i, 'opens'); m.face = (m.by ?? him.x) < m.x ? -1 : 1; } } }
    else if (m.phase === 'shivers') { if (!m.given && !m.brushed && m.row.gift && m.t > SENTRY.shiver * 0.5) { m.given = true; m.gift = { x: m.x + m.row.gift * 16, y: m.y - SENTRY.gift.from, v: 0, to: m.x + m.row.gift * (m.row.rolls ?? SENTRY.gift.far), t: 0, got: false }; say(i, 'gift'); } if (m.t >= SENTRY.shiver) { m.brushed = false; m.stir = SENTRY.stirs; m.snores = true; go('asleep'); } }
    else if (m.phase === 'opens') { if (m.t >= SENTRY.eyes) { if (m.late) { go('awake'); m.yawn = SENTRY.yawn; say(i, 'late'); return; } go('moss'); say(i, 'moss'); if (Math.abs(him.x - m.x) < SENTRY.thanks && Math.abs(him.y - m.y) < 60) say(i, 'thanked'); } }
    else if (m.phase === 'moss') { if (m.t >= SENTRY.moss) go('awake'); }
    else if (m.phase === 'nods' && m.t >= SENTRY.nods) { go('asleep'); say(i, 'nods off'); }
    else if (m.pit) {
      const q = m.pit, low = q.floor + q.deep;
      if (m.phase === 'sinks') { if (was === 0) say(i, 'sinks'); m.y = Math.min(low, m.y + (60 + 900 * m.t) * dt); if (m.t >= (this.haste ? SENTRY.sand.quick : SENTRY.sand.sits)) { go('climbs'); m.face = -1; } }
      else { const v = this.haste ? SENTRY.hurry : SENTRY.sand.walk; m.x = Math.max(q.out, m.x - v * dt); m.gone += v * dt; m.y = q.floor + q.deep * Math.max(0, Math.min(1, (m.x - q.x0) / SENTRY.sand.ramp)); if (m.x <= q.out) { m.y = q.floor; m.pit = undefined; m.ears = SENTRY.sand.ears; go('awake'); say(i, 'is out'); } }
    }
    const g = m.gift;
    if (g && !g.got) { g.t += dt; if (g.y < m.y - 9) { g.v += 1500 * dt; g.y = Math.min(m.y - 9, g.y + g.v * dt); } const d = g.to - g.x; g.x += Math.sign(d) * Math.min(Math.abs(d), Math.min(SENTRY.gift.v, 40 + Math.abs(d) * 3) * dt); if (Math.abs(him.x - g.x) < 28 && him.y > m.y - 50 && him.y < m.y + 10 && g.t > 0.35) g.got = true; }
  }
  /** those who come: where he WAS, one behind the other on his either side */
  private follow(dt: number, platforms: readonly Platform[], say: (w: number, e: SentryEvent['what']) => void, piece?: readonly [number, number]) {
    const over = this.over(), was = over ? { x: this.hisX, y: over.floor } : this.seen[0], go = new Set<Man>();
    // (HE STANDS AT THE DOOR AND WAITS: they come on to its plate, wherever on it, or short of it, he has stopped. 32 px behind him was short of the plate too, and the door stayed shut for good: DIRECT-63, 12-23)
    const seen = this.haste && this.plate && !over ? { x: Math.max(was.x, this.plate.x0 + 2 * SENTRY.gap), y: was.y } : was; for (const m of this.men) m.blocked = false;
    const theirs = this.sill !== undefined ? [] : this.men.filter((m) => m.phase === 'awake' && m.row.comes && m.post === undefined && m.holds === undefined && Math.abs(m.y - seen.y) < 40), tight = over ? null : this.overTile(theirs, platforms), mid = tight ? tight.from : seen.x;
    this.inWays(say); this.under(dt);
    for (const side of [-1, 1] as const) {
      const line = theirs.filter((m) => m.phase === 'awake' && (m.x < mid ? -1 : 1) === side).sort((a, b) => side * (a.x - b.x));
      const room = piece ? (side < 0 ? seen.x - piece[0] : piece[1] - seen.x) - 13 : 0, gap = tight?.side === side ? tight.gap : piece && room >= SENTRY.room[0] && room < SENTRY.room[1] ? room / 3 : SENTRY.gap;
      let edge = mid;
      for (const m of line) {
        const to = this.byWay(m, this.tiles ? this.firm(m, edge + side * gap, -side as 1 | -1, seen.x) : edge + side * gap, -side as 1 | -1, say), d = to - m.x;
        if (m.phase !== 'awake') continue;
        if (Math.sign(d) === -side && Math.abs(d) > (gap < SENTRY.gap ? 1 : 4)) {
          const n = m.x - side * Math.min((this.haste || over ? SENTRY.hurry : SENTRY.walk) * dt, Math.abs(d)), i = this.men.indexOf(m);
          m.face = -side as 1 | -1;
          if (floorAt(platforms, n - side * SENTRY.edge, m.y)) { m.gone += Math.abs(n - m.x); m.x = n; go.add(m); const f = floorAt(platforms, n, m.y); if (f) { this.on[i] = f; m.y = f.y; } } else m.blocked = !this.tiles?.some((c) => Math.abs(m.x - c.x0) < 40 || Math.abs(m.x - c.x1) < 40);
        }
        edge = side < 0 ? Math.min(edge, m.x) : Math.max(edge, m.x);
      }
    }
    if (this.sill !== undefined) this.toSill(dt, platforms, go, say);
    this.onPlate(dt, go, say);
    // (as one walks past a sleeper the foot of his spear touches him: a clean one it wakes, a breath later, like any knock; a dusty one shivers, once, and sleeps on)
    for (const m of go) this.men.forEach((q, k) => {
      if (!q.row.byFriend || q.phase !== 'asleep' || q.by !== undefined || Math.abs(q.x - m.x) > 26 || Math.abs(q.y - m.y) > 20) return;
      q.by = m.x + m.face * 60; say(this.men.indexOf(m), 'taps'); if (q.dust) { q.phase = 'shivers'; q.t = 0; q.brushed = true; } else this.knock(k);
    });
    this.men.forEach((m, i) => { const g = go.has(m); if (g !== m.goes) { m.goes = g; say(i, g ? 'sets off' : 'stops'); } });
  }
  /** HE STANDS RIGHT BEHIND A TILE AND WAITS FOR THEM: there is no room for them between it and him, and they stood before it for good (DIRECT-63, 12-24). After a second of it they come over, one by one
   *  as ever, and line up beyond the tile, the first of them past him if need be, as close as the floor there wants. Null: there is room, or he has only just stopped */
  private overTile(men: readonly Man[], platforms: readonly Platform[]): { from: number; gap: number; side: -1 | 1 } | null {
    if (!this.tiles || !men.length || this.haste || this.rests < SENTRY.patient) { this.lined = 0; return null; }
    const y = this.stood ?? NaN, E = 18, n = men.length, found: Array<{ from: number; gap: number; side: -1 | 1; wait: number }> = [];
    for (const side of [-1, 1] as const) {
      const dir = -side, behind = (q: { x0: number; x1: number }) => (dir > 0 ? q.x1 + E : q.x0 - E);
      const c = this.tiles.filter((q) => Math.abs(q.floor - y) < 40 && (this.hisX - (dir > 0 ? q.x1 : q.x0)) * dir >= 0 && (this.hisX - behind(q)) * dir < n * SENTRY.gap).sort((a, b) => (behind(b) - behind(a)) * dir)[0]; if (!c) continue;
      // (so much sound floor is there beyond it: to the next tile, a doorway of theirs, or its end)
      const far = behind(c), mouths = (this.ways ?? []).filter((w) => Math.abs(w.floor - c.floor) < 12).map((w) => (dir > 0 ? w.x0 : w.x1)).filter((x) => (x - far) * dir > 0), bad = (at: number) => !floorAt(platforms, at + dir * SENTRY.edge, c.floor) || this.tiles!.some((q) => q !== c && Math.abs(q.floor - c.floor) < 40 && at > q.x0 - E && at < q.x1 + E) || mouths.some((x) => (at - x) * dir > 0);
      let long = 0; while (long < (n - 1) * SENTRY.gap && !bad(far + dir * (long + 2))) long += 2;
      const gap = n > 1 ? Math.min(SENTRY.gap, long / (n - 1)) : SENTRY.gap; found.push({ from: far + dir * n * gap, gap, side, wait: men.filter((m) => (m.x - far) * dir < 0).length });
    }
    // (from the side somebody waits on; and once they are over they stay lined up as long as he stands. A tile he has not come over yet is none of theirs)
    const f = found.sort((a, b) => b.wait - a.wait)[0]; if (f?.wait) this.lined = f.side; return found.find((q) => q.side === this.lined) ?? null;
  }
  private toSill(dt: number, platforms: readonly Platform[], go: Set<Man>, say: (w: number, e: SentryEvent['what']) => void) {
    const all = this.men.filter((m) => m.row.comes && m.phase !== 'asleep' && m.phase !== 'hears' && m.phase !== 'nods').sort((a, b) => Number(!!b.row.flower) - Number(!!a.row.flower) || b.x - a.x); let there = 0;
    all.forEach((m, i) => {
      if (m.phase !== 'awake' && m.phase !== 'moss') return; const place = this.sill! - SENTRY.sill - i * SENTRY.apart; if (Math.abs(m.x - place) < 1) { m.face = 1; there++; return; } if (m.phase !== 'awake' || m.post !== undefined || m.holds !== undefined) return;
      const dir = place > m.x ? 1 : -1, to = this.byWay(m, this.tiles ? this.firm(m, place, dir, place) : place, dir, say), n = m.x + Math.sign(to - m.x) * Math.min(SENTRY.hurry * dt, Math.abs(to - m.x)); if ((m.phase as SentryPhase) !== 'awake' || n === m.x) return;
      const f = floorAt(platforms, n, m.y); if (!f) return; m.face = dir; m.gone += Math.abs(n - m.x); m.x = n; m.y = f.y; this.on[this.men.indexOf(m)] = f; go.add(m);
    });
    if (all.length && there === all.length) for (const m of all) m.blocked = true;
  }
  /** where he is bound, with cracked tiles in his way (`dir`: the way he walks): he looks down at one before he steps on it, and never stands on one. Waited for, he does not step on one that is gone, that another is on, or
   *  that he would have to stop on, but stays before it (till Pokey has waited for him a second: overTile); ran after, he just goes */
  private firm(m: Man, to: number, dir: 1 | -1, hisX: number): number {
    const E = 18; // (his toes off it)
    for (const c of dir > 0 ? this.tiles! : [...this.tiles!].reverse()) {
      const near = dir > 0 ? c.x0 - E : c.x1 + E, far = dir > 0 ? c.x1 + E : c.x0 - E, on = (m.x - near) * dir > 0.5 && (far - m.x) * dir > 0;
      if (Math.abs(m.y - c.floor) > 40 || (far - m.x) * dir <= 0 || (to - near) * dir <= 0) continue;
      const ends = (far - to) * dir > 0;
      if (on) { if (m.peer) this.went = { x0: c.x0, at: this.t }; m.peer = undefined; if (ends) return far; continue; }
      if (this.haste) continue;
      // (at its edge: a look down first)
      if ((near - m.x) * dir >= 6) return near;
      if (m.peer?.x0 !== c.x0) m.peer = { x0: c.x0, at: this.t };
      // (one look does for whoever is right behind him: ran after, they are on it together)
      const goes = this.went.x0 === c.x0 && this.t - this.went.at < 0.8; if (!goes && this.t - m.peer.at < SENTRY.peer) return near;
      if (!this.still) continue;
      if (c.gone || this.men.some((q) => q !== m && !q.pit && q.x > c.x0 - 14 && q.x < c.x1 + 14 && Math.abs(q.y - c.floor) < 5)) return near;
      if (ends) return (hisX - far) * dir >= SENTRY.tight || this.rests >= SENTRY.patient ? far : near;
    }
    return to;
  }
  /** the end of a way he comes to first is where he goes in */
  private byWay(m: Man, to: number, dir: 1 | -1, say: (w: number, e: SentryEvent['what']) => void): number {
    for (const [i, w] of (this.ways ?? []).entries()) {
      const mouth = dir > 0 ? w.x0 : w.x1, out = dir > 0 ? w.x1 : w.x0; if (Math.abs(m.y - w.floor) > 12 || (m.x - mouth) * dir > 4 || (out - m.x) * dir <= 0 || (to - mouth) * dir <= 0) continue;
      // (only after him who IS over there: where he was half a second ago, a friend just come out would turn round and go in again)
      if (Math.abs(m.x - mouth) < 6 && (this.hisX - mouth) * dir > 0) { m.phase = 'inside'; m.t = 0; m.way = { i, dir }; m.x = mouth; say(this.men.indexOf(m), 'goes in'); } return mouth;
    }
    return to;
  }
  /** the way whose hole he is over now, on a ledge over it, a post down in it, or in the air: they know where he is bound, and hurry in after him */
  private over(): SentryWay | undefined { const y = this.stood ?? NaN; return (this.ways ?? []).find((w) => this.hisX > w.x0 + 60 && this.hisX < w.x1 - 60 && Math.abs(w.floor - y) < SENTRY.ledge); }
  /** he is over a hole, going right, and whoever comes along is still behind, out of the picture (`from`: its left edge): he has come nearer meanwhile, to that edge, or into the wall if the doorway is
   *  behind it too. Never in the picture, never out of the sand, nor from a door he holds */
  trail(from: number) {
    const w = this.over(); if (!w || this.sill !== undefined) return; const i = this.ways!.indexOf(w); let k = 0;
    for (const m of this.men) {
      const was = m.phase === 'inside' && m.way!.i !== i && this.ways![m.way!.i].x1 < from; if (!m.row.comes || m.post !== undefined || m.holds !== undefined || m.pit || !(was || (m.phase === 'awake' && m.x < from)) || Math.abs(m.y - w.floor) > SENTRY.step) continue;
      if (from >= w.x0 - 4) { m.phase = 'inside'; m.t = 0; m.x = w.x0; m.y = w.floor; m.way = { i, dir: 1, at: from }; m.peer = undefined; continue; }
      const at = from - SENTRY.gap * k++, on = (this.tiles ?? []).some((c) => Math.abs(c.floor - w.floor) < 5 && at > c.x0 - 18 && at < c.x1 + 18) || this.ways!.some((q) => at > q.x0 - 20 && at < q.x1 + 20); if (on || at <= m.x) continue;
      m.phase = 'awake'; m.way = undefined; m.peer = undefined; m.x = at; m.y = w.floor; this.on[this.men.indexOf(m)] = undefined;
    }
  }
  /** where they are seen in the wall: along under him, one behind the other; where he stands, they stand. When they come out is not asked here */
  private under(dt: number) {
    for (const [i, w] of (this.ways ?? []).entries()) {
      const inside = this.men.reduce((n, m) => n + Number(m.phase === 'inside' && m.way!.i === i), 0); let k = 0; if (!inside) continue;
      for (const m of this.men) {
        if (m.phase !== 'inside' || m.way!.i !== i) continue; const q = m.way!, U = SENTRY.under, raw = this.hisX + q.dir * (U.ahead - U.gap * k), A = this.arches[i] ?? [], hid = !A.some((a) => Math.abs(raw - a.x) < a.w / 2 - 18), next = hid ? (q.dir > 0 ? A.find((a) => a.x > raw) : A.findLast((a) => a.x < raw)) : undefined;
        const to = Math.max(w.x0, Math.min(w.x1, next ? next.x - q.dir * (next.w / 2 - U.in - U.by * Math.max(0, inside - 1 - k)) : raw)), d = to - (q.at ??= m.x); k++;
        q.trots = Math.abs(d) > (q.trots ? 2 : 16); if (!q.trots) { q.face ??= q.dir; continue; }
        const go = Math.min(U.v * dt, Math.abs(d)); q.face = d > 0 ? 1 : -1; q.at += q.face * go; m.gone += go;
      }
    }
  }
  /** they walk along inside the wall, and come out one behind the other as soon as Pokey stands on their far side and nobody sees them in an arch any more; or where they went in, if he has gone back */
  private inWays(say: (w: number, e: SentryEvent['what']) => void) {
    for (const m of this.men) if (m.phase === 'inside') {
      const { i, dir } = m.way!, w = this.ways![i], mouth = dir > 0 ? w.x0 : w.x1, out = dir > 0 ? w.x1 : w.x0; if (!this.down || this.t - (this.lastOut[i] ?? -9) < SENTRY.gap / SENTRY.walk) continue;
      const over = (this.hisX - (out - dir * 60)) * dir >= 0 && m.t >= (w.x1 - w.x0) / SENTRY.walk && (m.t >= 99 || (m.way!.at! - out) * dir > -SENTRY.under.wall), back = (this.hisX - mouth) * dir < -10 && m.t > 0.3; if (!over && !back) continue;
      m.x = over ? out : mouth; m.y = w.floor; m.face = (over ? dir : -dir) as 1 | -1; m.phase = 'awake'; m.t = 0; m.way = undefined; this.lastOut[i] = this.t; say(this.men.indexOf(m), 'comes out');
    }
  }
  /** Pokey is through their door: a breath, and those who held it come along again */
  release(after = this.breath) { for (const m of this.men) if (m.post !== undefined) { m.holds = this.t + after; m.post = undefined; } }
  /** he is brought to x, out of whatever he was in: out of the picture, never in it (pieces/sentryPiece.ts) */
  bring(i: number, x: number) {
    const m = this.men[i], q = this.plate; if (!q) return;
    // (whom he would have walked past on the way he has woken)
    this.men.forEach((o, k) => { if (o.row.byFriend && !o.dust && o.by === undefined && o.phase === 'asleep' && o.x > m.x && o.x < x) { o.by = o.x - 60; this.knock(k); } });
    // (never over the hole they have a way round: he comes out of its far end, one behind the other)
    const w = (this.ways ?? []).findIndex((o) => Math.abs(o.floor - q.floor) < 1 && x > o.x0 && x < o.x1); m.pit = undefined; m.post = undefined; this.on[i] = undefined; m.y = q.floor;
    if (w >= 0) { m.phase = 'inside'; m.way = { i: w, dir: 1 }; m.t = 99; m.x = this.ways![w].x0; return; }
    m.way = undefined; m.phase = 'awake'; m.t = 0; m.x = x;
  }
  /**
   * POKEY WAS PUT BACK at (x, y), after a fall: whoever he has woken, and who comes along, is awake still, and with him: inside their way when he stands before a hole they go round (on its edge, on a ledge over it, or on a post down in it), else behind him, one
   * behind the other, on sound floor, never on a tile (`tiles`). Who stays at a door he is through stays there (`keep`). Whoever sleeps sleeps on where he is, and what was given stays given
   */
  putBack(x: number, y: number, platforms: readonly Platform[], tiles: ReadonlyArray<{ x0: number; x1: number; floor: number }>, keep: (m: Man) => boolean) {
    const E = 18, soft = (at: number) => tiles.some((c) => Math.abs(c.floor - y) < 12 && at > c.x0 - E && at < c.x1 + E), mouth = (at: number) => (this.ways ?? []).findIndex((w) => Math.abs(w.floor - y) < SENTRY.ledge && at > w.x0 && at < w.x1);
    const sound = (at: number) => !soft(at) && [-SENTRY.edge, 0, SENTRY.edge].every((d) => floorAt(platforms, at + d, y)), taken: number[] = [];
    this.seen.length = 0; this.stood = undefined; this.hisX = x; this.rests = 0; this.haste = false; this.went = { x0: NaN, at: -9 }; this.lastOut.length = 0;
    this.men.forEach((m, i) => {
      const up = m.phase !== 'asleep' && m.phase !== 'nods' && m.phase !== 'shivers' && !(m.phase === 'hears' && m.dust > 0);
      Object.assign(m, { goes: false, stir: 0, ears: 0, sneeze: 0, yawn: 0, blocked: false, looksDown: false, peer: undefined }); if (m.gift?.got) m.gift = null;
      if (up && keep(m)) return; this.on[i] = undefined;
      if (!up || !m.row.comes) { if (!m.row.awake) { m.phase = 'asleep'; m.x = m.row.x; m.y = m.row.floor; m.face = m.row.looks ?? 1; } m.t = 0; m.snores = false; return; }
      Object.assign(m, { pit: undefined, way: undefined, post: undefined, holds: undefined, stands: false, phase: 'awake', t: 0, moss: 0, eyes: 1, face: 1 });
      // (on his own ledge over a hole they are in the wall already, at its near end, and come out as he is over)
      let w = mouth(x); if (w < 0) {
        const free = (at: number) => sound(at) && taken.every((o) => Math.abs(o - at) >= SENTRY.gap - 0.5); let at = NaN;
        for (let d = SENTRY.gap; d <= 640 && Number.isNaN(at) && w < 0; d += 4) { if (mouth(x - d) >= 0) w = mouth(x - d); else if (free(x - d)) at = x - d; }
        for (let d = SENTRY.gap; w < 0 && d <= 640 && Number.isNaN(at); d += 4) if (free(x + d)) at = x + d;
        if (w < 0) { m.x = Number.isNaN(at) ? x : at; m.y = floorAt(platforms, m.x, y)?.y ?? y; taken.push(m.x); return; }
      }
      m.phase = 'inside'; m.way = { i: w, dir: 1 }; m.t = 99; m.x = this.ways![w].x0; m.y = this.ways![w].floor;
    });
  }
  /** the first on the plate goes to its far dent, the next to the near one, and there they stay; one alone comes along again if Pokey goes back for the other */
  private onPlate(dt: number, go: Set<Man>, say: (w: number, e: SentryEvent['what']) => void) {
    for (const m of this.men) if (m.holds !== undefined && this.t >= m.holds) { m.holds = undefined; m.stands = false; m.paid = undefined; m.sandy = false; }
    const q = this.plate; if (!q) return;
    const on = this.men.filter((m) => m.post !== undefined);
    if (on.length && on.length < q.dents.length && this.seen[0].x < q.x0 - 130) { for (const m of on) { m.post = undefined; m.stands = false; } on.length = 0; }
    for (const m of this.men) if (m.post === undefined && m.holds === undefined && m.phase === 'awake' && m.row.comes && on.length < q.dents.length && m.x > q.x0 + 4 && m.x < q.x1 + 20 && Math.abs(m.y - q.floor) < 12 && this.seen[0].x > q.x0 - 100) { let k = q.dents.length - 1; while (on.some((o) => o.post === k)) k--; m.post = k; on.push(m); }
    for (const m of on) { if (m.phase !== 'awake') continue; const d = q.dents[m.post!] - m.x; if (Math.abs(d) > 1) { const n = Math.sign(d) * Math.min(Math.abs(d), (this.haste ? SENTRY.hurry : SENTRY.walk) * dt); m.x += n; m.gone += Math.abs(n); m.face = d > 0 ? 1 : -1; go.add(m); } else {
      // (who comes clean shakes a petal out for him; who was in the sand sneezes, and has none. Once)
      if (!m.stands && !m.paid) { m.paid = true; if (m.late) { m.late = undefined; m.yawn = SENTRY.yawn; } else if (m.sandy) { m.sneeze = SENTRY.sneeze; say(this.men.indexOf(m), 'sneezes'); } else say(this.men.indexOf(m), 'petal'); }
      m.stands = true; m.face = 1; } }
  }
}

/** what is wrong with their ways, in words */
export function wayFaults(ways: readonly SentryWay[], floors: ReadonlyArray<{ x0: number; x1: number; y: number }>, tiles: ReadonlyArray<{ x0: number; x1: number }>): string[] {
  const bad: string[] = [];
  for (const w of ways) {
    const name = `the sentries' way from x ${w.x0} to ${w.x1}`;
    if (!(w.x1 - w.x0 >= 140 && w.x1 - w.x0 <= 1000)) bad.push(`${name}: ${w.x1 - w.x0} px long: 140 to 1000`);
    for (const x of [w.x0, w.x1]) { if (!floors.some((q) => Math.abs(q.y - w.floor) < 1 && q.x0 <= x - 34 && q.x1 >= x + 34)) bad.push(`${name}: no floor before its doorway at x ${x}, y ${w.floor}`); if (tiles.some((c) => x > c.x0 - 60 && x < c.x1 + 60)) bad.push(`${name}: a cracked tile within 60 px of its doorway at x ${x}`); }
  }
  return bad;
}
/** what is wrong with them, in words */
export function sentryFaults(rows: readonly SentryRow[], floors: ReadonlyArray<{ x0: number; x1: number; y: number }>): string[] {
  const bad: string[] = [];
  rows.forEach((r, i) => {
    const name = `the sentry at x ${r.x}`;
    if (!floors.some((q) => Math.abs(q.y - r.floor) < 1 && q.x0 <= r.x - 24 && q.x1 >= r.x + 24)) bad.push(`${name}: no floor under both his feet at y ${r.floor}`);
    if (r.dust && (r.comes || r.awake)) bad.push(`${name}: there is dust on his feet, and he wakes: who wakes has none`);
    if (r.keeps && r.dust) bad.push(`${name}: the save is to keep his thanks, and there is dust on his feet: he sleeps on, and thanks nobody`);
    if (r.swept && !r.dust) bad.push(`${name}: his feet are blown clean, and he has no dust: he wakes, so leave \`swept\` out`);
    if (r.gift && !r.dust) bad.push(`${name}: a present, and no dust: only a sleeper has one in his arm`);
    if (r.gift && !floors.some((q) => Math.abs(q.y - r.floor) < 1 && q.x0 <= r.x + r.gift! * (r.rolls ?? SENTRY.gift.far) && q.x1 >= r.x + r.gift! * (r.rolls ?? SENTRY.gift.far))) bad.push(`${name}: his present rolls ${r.rolls ?? SENTRY.gift.far} px and off the floor`);
    if (r.rolls !== undefined && !(r.rolls >= 40 && r.rolls <= 200)) bad.push(`${name}: his present rolls ${r.rolls} px: 40 to 200`);
    if (rows.slice(i + 1).some((q) => Math.abs(q.x - r.x) < 60 && Math.abs(q.floor - r.floor) < 60)) bad.push(`${name}: another stands under 60 px from him: whom does he knock on`);
    if (r.id !== undefined && rows.slice(i + 1).some((q) => q.id === r.id)) bad.push(`${name}: two of them are called '${r.id}'`);
  });
  if (rows.filter((r) => r.flower).length > 1) bad.push('two sentries with a flower: it is how the first one is known');
  return bad;
}
