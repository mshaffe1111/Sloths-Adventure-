/**
 * sentryWalk — STONE SENTRIES (ENG-W7SENTRY; DIRECT-63's w7-5-plan.md, 12-23). A floor with a face opens two seconds after he knocks (faceStone.ts: its breath, its
 * eyes, the same stone), stays open a while, and shuts again. A sentry only ever comes because Pokey is there. Whoever of them is over it when it is open goes in
 * up to his hat, and Pokey runs over the hat; then the floor heals and lifts him out. Nobody gets past one who stands. The rule alone, plain and pure: which way he
 * goes, when he stops, what is under him. pieces/sentryPiece.ts runs it on a stage and draws it; direct/lay.ts Beat.sentries lays it. It names no stage and no x.
 */
import { newFaceRun, stepFace, type FaceEvent, type FaceRun } from './faceStone.ts';

type On = 'normal' | 'easy';
export const SENTRY = {
  /** his walk (px/s): one stripe of light a second; and up a ladder */
  walk: { normal: 110, easy: 88 }, climb: 90, stripe: 110,
  /** his head turns this late (s); walking the wrong way he stops, thinks this long, and turns; the one with the hat lifts it before he sets off (s) */
  late: 0.7, think: 0.7, hat: 0.6,
  /** he sees somebody this far off (px), and has him this near (px each side) */
  sees: 960, has: 34, reach: { up: 150, down: 60 },
  /** the floor: how far off its middle a knock is heard (px), how fast it drops and comes up (px/s), how far (px: he is in it to the waist), how long it stays open (s) */
  knock: 140, speed: 170, deep: 46, open: 2.5,
  /** a sentry goes in with his middle this near the hole's (px: he is over the edge); it holds him so long, heals this slowly, and he gets his breath back (s) */
  over: 46, hold: { normal: 6, easy: 8 }, heals: 70, rest: 1.5,
  /** caught: by the elbows this long, and back to the flag (s) */
  caught: 1.1,
  /** a hall is this high inside (px) and he fills it with his hat on; a floor over it is so thick */
  high: 160, slab: 50,
  /** a piece of the picture is taken this near it (px); it flies to the frame, the frame stands full, the ladder comes down (s) */
  take: 30, flies: 0.7, full: 2, comes: 1.2,
} as const;

export interface SentryRow {
  /** the hall's two ends, and its floors' tops, the lowest first */
  x0: number; x1: number; floors: number[];
  /** the faces in its floors: their middles, 120 px wide */
  faces: Array<{ x: number; on?: number }>;
  /** who stands where, looking which way (-1 left, unset: toward its nearer end); `hat`: the first one, who lifts it */
  sentries: Array<{ x: number; on?: number; looks?: 1 | -1; hat?: true; /** a piece of the picture is under his hat: a corner sticks out */ piece?: true }>;
  /** ladders, each from floor `on` up to the next */
  ladders?: Array<{ x: number; on: number }>;
  /** where the elbows put him down */
  back: { x: number; on?: number };
  /** nobody stirs till Pokey has gone a step from where they put him down: he may look first */
  looks?: true;
  /** the way in (at x0) shuts behind him as they set off */
  shuts?: true;
  /** pieces of the picture that lie about */
  pieces?: Array<{ x: number; on?: number }>;
  /** the picture's frame on the wall: its middle; the pieces he brings with him */
  frame?: { x: number; y: number; has: number };
  /** once the frame is full: a ladder comes down at x, from the floor at `top` to the highest floor */
  out?: { x: number; top: number };
}
/** a hall as the stage holds it: each face's own floor, by id */
export interface SentryLaid extends SentryRow { ids: number[]; /** the vine that is the way out's ladder, by id */ outVine?: number; /** the stone that shuts the way in, by id */ door?: number }

export type SentryPhase = 'stands' | 'hat' | 'walks' | 'thinks' | 'climbs' | 'in' | 'rises' | 'rests';
export interface SentryNow {
  x: number; y: number; on: number; phase: SentryPhase; t: number;
  /** the way he goes, and the way his head looks (it turns first) */
  dir: 1 | -1; head: 1 | -1;
  /** the face he is in, or -1; the ladder he is on, or -1, and its end */
  face: number; ladder: number; to: number;
  /** how far he has walked (px), for his gait; how far he is sunk (0..1) */
  gone: number; sunk: number;
}
/** where Pokey was, a while ago: how he sees him */
export interface Seen { x: number; on: number; runs: boolean }
/** what is told: who did what */
export type HallEvent = { what: 'heard' | 'blink' | 'opens' | 'shuts' | 'shut' | 'sets off' | 'stops' | 'in' | 'out' | 'has him'; who: number };

/** does he come always, or only while Pokey stands (the toy's own question) */
export type Comes = 'always' | 'still';

export class Hall {
  readonly faces: FaceRun[];
  readonly who: SentryNow[];
  /** a knock waiting to be heard, for each face */
  private readonly knocked: boolean[];
  comes: Comes = 'always';
  /** he has gone a step from the flag, or nobody waits for that; and the picture is whole: they stand, and let him go */
  awake: boolean; calm = false;
  constructor(readonly row: SentryRow, readonly easy: boolean, private readonly breath: () => number) {
    this.faces = row.faces.map(newFaceRun);
    this.knocked = row.faces.map(() => false);
    this.awake = !row.looks;
    this.who = row.sentries.map((s) => ({ x: s.x, y: row.floors[s.on ?? 0], on: s.on ?? 0, phase: 'stands', t: 0, dir: s.looks ?? -1, head: s.looks ?? -1, face: -1, ladder: -1, to: 0, gone: 0, sunk: 0 }));
  }
  get walk(): number { return SENTRY.walk[this.easy ? 'easy' : 'normal']; }
  /** the face a knock at (x, floor) is for: the nearest in reach */
  near(x: number, on: number): number {
    let best = -1, d: number = SENTRY.knock;
    this.row.faces.forEach((f, i) => { const q = Math.abs(f.x - x); if ((f.on ?? 0) === on && q <= d) { d = q; best = i; } });
    return best;
  }
  knock(i: number) { this.knocked[i] = true; }
  /** who is in face `i`, or -1 */
  inside(i: number): number { return this.who.findIndex((s) => s.face === i); }
  /** is it open wide enough to go in */
  opened(i: number): boolean { const r = this.faces[i]; return r.phase === 'rest' || (r.phase === 'move' && r.up > SENTRY.deep * 0.6); }

  /** one step; `seen`: him as they see him, late (null: he is not in the hall); `him`: him now */
  step(dt: number, seen: Seen | null, him: { x: number; y: number } | null): HallEvent[] {
    const out: HallEvent[] = [], say = (what: HallEvent['what'], who: number) => out.push({ what, who });
    this.faces.forEach((r, i) => {
      const k = this.inside(i), s = k >= 0 ? this.who[k] : null, ask = this.knocked[i];
      this.knocked[i] = false;
      // (full: it holds him; and then it heals under him and lifts him out)
      if (s && s.phase === 'in') { if (ask) r.blink = 0.16; else r.blink = Math.max(0, r.blink - dt); return; }
      const ev = stepFace({ rise: SENTRY.deep, speed: s ? SENTRY.heals : SENTRY.speed, rest: SENTRY.open }, r, dt, ask, false, this.breath());
      if (s) { s.sunk = r.up / SENTRY.deep; if (r.phase === 'shut') { s.face = -1; s.sunk = 0; s.phase = 'rests'; s.t = 0; say('out', k); } }
      const as: Partial<Record<Exclude<FaceEvent, null>, HallEvent['what']>> = { heard: 'heard', blink: 'blink', move: 'opens', back: 'shuts', shut: 'shut' };
      if (ev && as[ev]) say(as[ev]!, i);
    });
    this.who.forEach((s, j) => this.one(s, j, dt, seen, him, say));
    return out;
  }

  /** the floor is open under him: he goes in before he has anybody */
  private over(s: SentryNow): boolean { return s.phase !== 'stands' && s.phase !== 'climbs' && this.row.faces.some((f, i) => (f.on ?? 0) === s.on && Math.abs(s.x - f.x) < SENTRY.over && this.opened(i) && this.inside(i) < 0); }

  private one(s: SentryNow, j: number, dt: number, seen: Seen | null, him: { x: number; y: number } | null, say: (w: HallEvent['what'], who: number) => void) {
    const go = (p: SentryPhase) => { s.phase = p; s.t = 0; }, hat = this.row.sentries[j].hat;
    s.t += dt;
    if (s.phase === 'in') { s.sunk = Math.min(1, s.sunk + dt * 5); s.x += (this.row.faces[s.face].x - s.x) * Math.min(1, dt * 14); if (s.sunk >= 1 && Math.abs(this.row.faces[s.face].x - s.x) < 1) s.x = this.row.faces[s.face].x; if (s.t >= SENTRY.hold[this.easy ? 'easy' : 'normal']) { const r = this.faces[s.face]; r.phase = 'back'; r.t = 0; r.up = SENTRY.deep; go('rises'); } return; }
    if (s.phase === 'rises') return;
    if (this.calm) { s.phase = 'stands'; return; }
    if (him && s.phase !== 'rests' && this.awake && Math.abs(s.x - him.x) < SENTRY.has && him.y > s.y - SENTRY.reach.up && him.y < s.y + SENTRY.reach.down && !this.over(s)) { say('has him', j); return; }
    if (s.phase === 'climbs') { const d = s.to - s.y; s.y += Math.sign(d) * Math.min(Math.abs(d), SENTRY.climb * dt); s.gone += SENTRY.climb * dt; if (s.y === s.to) { s.on = this.row.floors.indexOf(s.to); s.ladder = -1; go('walks'); } return; }
    // (the floor is open under him: in he goes, whatever he was thinking)
    if (s.phase !== 'stands') this.row.faces.forEach((f, i) => { if (s.face < 0 && (f.on ?? 0) === s.on && Math.abs(s.x - f.x) < SENTRY.over && this.opened(i) && this.inside(i) < 0) { s.face = i; s.sunk = 0; go('in'); say('in', j); } });
    if (s.face >= 0) return;
    if (s.phase === 'rests') { if (s.t < SENTRY.rest) return; go('thinks'); s.t = SENTRY.think; }
    // where he wants to go: to where he saw him; on another floor, to the ladder that is the least way round
    const near = !!seen && this.awake && (Math.abs(seen.x - s.x) < SENTRY.sees || seen.on !== s.on);
    let to = seen ? Math.max(this.row.x0 + 24, Math.min(this.row.x1 - 24, seen.x)) : s.x, up = 0;
    if (seen && seen.on !== s.on) {
      up = seen.on > s.on ? 1 : -1;
      const ways = (this.row.ladders ?? []).filter((l) => l.on === (up > 0 ? s.on : s.on - 1)).sort((a, b) => Math.abs(a.x - s.x) + Math.abs(a.x - seen.x) - Math.abs(b.x - s.x) - Math.abs(b.x - seen.x));
      if (!ways.length) { up = 0; to = s.x; } else to = ways[0].x;
    }
    const d = to - s.x, want: 1 | -1 = d < 0 ? -1 : 1, comes = near && (this.comes === 'always' || !seen!.runs), turn = Math.abs(d) > 4 && want !== s.dir;
    if (near && Math.abs(seen!.x - s.x) > 4) s.head = seen!.on === s.on ? (seen!.x < s.x ? -1 : 1) : want;
    if (s.phase === 'stands') { if (comes && s.t > 0.2) { s.dir = want; go(hat ? 'hat' : 'walks'); if (!hat) say('sets off', j); } else if (!near) s.t = 0; return; }
    if (s.phase === 'hat') { if (s.t >= SENTRY.hat) { go('walks'); say('sets off', j); } return; }
    if (s.phase === 'thinks') { if (s.t >= SENTRY.think && comes) { s.dir = want; go(hat ? 'hat' : 'walks'); if (!hat) say('sets off', j); } return; }
    if (turn || !comes) { go('thinks'); say('stops', j); return; }
    if (up && Math.abs(d) < 3) { s.x = to; s.to = this.row.floors[s.on + up]; s.ladder = (this.row.ladders ?? []).findIndex((l) => l.x === to && l.on === (up > 0 ? s.on : s.on - 1)); go('climbs'); return; }
    const px = Math.min(Math.abs(d), this.walk * dt);
    s.x += s.dir * px; s.gone += px;
  }
}

/** what is wrong with a hall, in words */
export function sentryFaults(h: SentryRow, floors: ReadonlyArray<{ x0: number; x1: number; y: number }>): string[] {
  const bad: string[] = [], name = `the hall at x ${h.x0}-${h.x1}`, n = h.floors.length;
  if (!(h.x1 - h.x0 >= 400)) bad.push(`${name}: 400 px long or more`);
  h.floors.forEach((y, i) => { if (i && h.floors[i - 1] - y < SENTRY.high + SENTRY.slab) bad.push(`${name}: its floors ${i - 1} and ${i} are ${h.floors[i - 1] - y} px apart: ${SENTRY.high + SENTRY.slab} or more`); });
  const on = (q: { x: number; on?: number }, what: string, room: number) => { const y = h.floors[q.on ?? 0]; if (y === undefined) bad.push(`${name}: ${what} at x ${q.x} is on floor ${q.on} of ${n}`); else if (q.x - room < h.x0 || q.x + room > h.x1) bad.push(`${name}: ${what} at x ${q.x} is not in it`); };
  for (const f of h.faces) {
    on(f, 'the face', 60);
    const y = h.floors[f.on ?? 0];
    // (its own stone is the floor there: the floors laid leave it 120 px)
    if (floors.some((q) => Math.abs(q.y - y) < 1 && q.x0 < f.x + 59 && q.x1 > f.x - 59)) bad.push(`${name}: a floor is laid over the face at x ${f.x}: leave ${f.x - 60} to ${f.x + 60} open`);
    if (!floors.some((q) => Math.abs(q.y - y) < 1 && Math.abs(q.x1 - (f.x - 60)) < 2) || !floors.some((q) => Math.abs(q.y - y) < 1 && Math.abs(q.x0 - (f.x + 60)) < 2)) bad.push(`${name}: no floor meets the face at x ${f.x} on both sides`);
  }
  for (const s of h.sentries) on(s, 'the sentry', 24);
  for (const q of h.pieces ?? []) on(q, 'the piece', 20);
  const many = (h.pieces?.length ?? 0) + h.sentries.filter((s) => s.piece).length;
  if (many && (!h.frame || h.frame.has + many !== 4)) bad.push(`${name}: ${many} pieces lie in it${h.frame ? `, and he brings ${h.frame.has}` : ', and there is no frame for them'}: the picture has four`);
  if (h.shuts && !h.looks) bad.push(`${name}: its way in shuts when they set off, and they set off before he is in it: looks`);
  if (h.out && !many) bad.push(`${name}: its way out waits for a picture that has no pieces here`);
  if (h.out && h.floors[n - 1] - h.out.top < SENTRY.high) bad.push(`${name}: the way out's floor is ${h.floors[n - 1] - h.out.top} px over the highest one: ${SENTRY.high} or more`);
  if ((h.sentries.length > 2 || n > 1) && !h.looks) bad.push(`${name}: more than one floor, and they set off before he has looked: looks`);
  for (const l of h.ladders ?? []) if (!(l.on >= 0 && l.on < n - 1)) bad.push(`${name}: the ladder at x ${l.x} goes up from floor ${l.on} of ${n}`);
  on(h.back, 'the flag', 0);
  const y = h.back.on ?? 0;
  for (const s of h.sentries) if ((s.on ?? 0) === y && Math.abs(s.x - h.back.x) < 300) bad.push(`${name}: a sentry stands ${Math.abs(s.x - h.back.x)} px from where the elbows put him down: 300 or more`);
  return bad;
}
