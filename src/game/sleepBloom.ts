/**
 * sleepBloom — BOTH THUMBS OFF, AND HE FALLS ASLEEP (ENG-W8SLEEP; reference/design/v2/w8-deeper.md "What falling asleep looks like"). The
 * rule and its state, plain and pure: no canvas, no engine, no stage. pieces/sleepPiece.ts runs it, direct/lay.ts Beat.nightBlooms lays it.
 *
 *   READY    on the ground, standing (stillness.ts), within SLEEP.near of a night bloom's stem.
 *   OFF      no finger on the glass and nothing held. From that frame the bloom is OPEN, and the count runs: his eyes go, the picture darkens
 *            from its far edges, he yawns, and at the setting's time he is asleep.
 *   A TOUCH  before that: he blinks, and all of it is back within SLEEP.back. The count starts again from nothing.
 *   ASLEEP   nothing moves until a finger comes down (or the one that never left it moves). Then the lights join up, one after another,
 *            into the places the row names, and he wakes where he was. Those places are floor from then on.
 *   AWAY     the page hidden or blurred, the game paused, the phone turned (`breaks`): he is awake and the count is nothing, and it starts
 *            only after a finger has been down again: whoever comes back to him has not let go of anything.
 *
 * THE CHILD WHO NEVER LETS GO: a finger that has not moved him for SLEEP.rests is resting, and from there a ladder runs (SLEEP.ladder): a ring
 * under each finger lifts away, over and over; his eyes go once; the first bloom (the one with a line) bows to him once, low, and a thumb's print
 * fades off each side of the picture, no words; then its line, once; and he falls asleep all the same. The setting "rest a
 * thumb to sleep" lets a resting finger count as off.
 */
import { STILLNESS } from './stillness.ts';
import { layRoad, onRoad, WALK, walkFaults, type Road, type WalkRow } from './sleepWalk.ts';
import { roundFault, type RoundRow } from './dotRound.ts';
import type { Platform } from './types.ts';

type Setting = 'normal' | 'easy';

/** how long both thumbs are off before he is asleep (s): the one place for it. The lengths the toy's page offers beside them */
export const SLEEP_START: Readonly<Record<Setting, number>> = { normal: 2.0, easy: 2.5 };
export const SLEEP_TRY: readonly number[] = [1.5, 2.0, 2.5, 3.0];
const time: Record<Setting, number> = { ...SLEEP_START };
let restCounts = false;
export const sleepTime = (easy: boolean): number => time[easy ? 'easy' : 'normal'];
/** try another length (the toy's page and the tests) */
export const trySleep = (s: Setting, seconds: number): void => { time[s] = seconds; };
/** the setting "Rest a thumb to sleep": a finger that rests counts as off */
export const restToSleep = (): boolean => restCounts;
export const setRestToSleep = (on: boolean): void => { restCounts = on; };

/** hanging on a bloom's stem: he catches it this far before and past it (px), and within `reach` of it from the gap's side; how far out it bends and how low its head hangs (px), further under a thumb that pushes on; let
 *  go, he slips this much in the last `slip` s before he sleeps, and this many lights come together under his feet */
export const GRIP = { before: 26, past: 16, reach: 84, out: 56, more: 8, head: 104, slip: 0.7, drop: 16, lights: 7 } as const;
export const SLEEP = {
  /** he is by a bloom this near its stem (px) */
  near: 110,
  /** his eyes go half shut and the dark starts in, and the yawn (s from both thumbs off) */
  eyes: 0.6, yawn: 1.0,
  /** a touch brings it all back within this (s) */
  back: 0.2,
  /** the lights join up over this long, all of them (s): the first on the frame the finger lands. Then the picture comes back over `wake`: the
   *  lights go out to their places in the first `spread` of it, and he is up at `up` (s) */
  join: 2.0, wake: 1.0, spread: 0.6, up: 0.5,
  /** one breath of his, in and out: the lights and the warm place where he lies swell with it (s) */
  breath: 4.2,
  /** a finger that has not moved him for this long is resting (s), and the ladder from there: his eyes once, the bow, the line, asleep */
  rests: 1.0, ladder: { eyes: 5, bow: 6, line: 9, asleep: 14 },
  /** the bow and the two prints take this long (s) */
  bow: 2.0,
  /** his eyes stay half shut this long on the ladder (s) */
  blink: 0.9,
  /** the bloom calls (opens and shuts once) from this many falls on, over this long (s) */
  calls: 3, call: 1.1,
  /** down in the gap a row is for this long (s; `after` a miss on its road), and a few of its lights go back toward the bloom, slowly: this many, this fast while he stands
   *  and while he comes along (px/s), never further ahead of him than `lead` while he stands and `ahead` while
   *  he walks (px, so an upright view holds them), and they stop at its rim */
  down: 3, after: 1, guides: 3, drift: 100, along: 400, lead: 72, ahead: 150,
} as const;

/** one place the lights become: its middle and its top (world px) */
export interface Bough { x: number; y: number; w?: number }
/** one night bloom (lay.ts Beat.nightBlooms): its stem on a floor, and what it wakes to: a list of places, whoever made it */
export interface BloomRow {
  x: number;
  floor: number;
  /** (a row with a road names none: its lights hang along the road) */
  wakes?: Bough[];
  /** he does not wake to a bridge: he goes on, asleep, along a road of lights (sleepWalk.ts) */
  walk?: WalkRow;
  /** where the way down under it lies (world x), if not between its stem and its light */
  gap?: readonly [number, number];
  /** one pale light where the way goes on (world px): the view opens to hold it while he stands by the bloom */
  light?: { x: number; y: number };
  /** the line on the ladder, said once */
  line?: string;
  /** it stands at the brink, and he must let go of IT: running at the drop he catches its stem and hangs out over it for as long as a thumb is on the glass (GRIP). Both off: his
   *  hands open, and the lights are under him. It never sleeps him who only stands by */
  grip?: true;
  /** … and the level opens with him hanging on it, nobody's thumb down */
  opens?: true;
  /** Dot flies out and back over its gap, and wakes him if she finds him asleep (dotRound.ts) */
  friend?: RoundRow;
  /** it does not answer before the level has gone on this long (s): one he starts beside, with nobody's thumb down yet, had him asleep while the start card was still opening */
  after?: number;
  /** what Dot says the first time he lands in the gap under it, awake, having jumped at it (never after a miss on its road): a line or two, one after another */
  fell?: readonly string[];
  /** something that walks to and fro on its floor between these, and never minds him */
  walker?: { x0: number; x1: number };
}
export interface BloomLaid extends BloomRow { wakes: Bough[]; boughs: number[]; road?: Road }
/** a bough is this wide unless its row says, and this deep (px) */
export const BOUGH = { w: 84, thin: 20 } as const;

export function bloomFaults(r: BloomRow, floors: ReadonlyArray<{ x0: number; x1: number; y: number }>): string[] {
  const out: string[] = [], at = `the bloom at x ${r.x}`;
  if (!floors.some((f) => Math.abs(f.y - r.floor) < 1 && r.x >= f.x0 + 10 && r.x <= f.x1 - 10)) out.push(`${at}: no floor at ${r.floor} under its stem`);
  if (r.walk) {
    const late = r.friend ? roundFault(r.friend, SLEEP_START.normal + WALK.black + WALK.look + layRoad(r.walk).len / WALK.speed) : '';
    return [...out, ...walkFaults(r.walk, at), ...(late ? [`${at}: ${late}`] : [])];
  }
  if (!r.wakes?.length) out.push(`${at}: it wakes to nothing`);
  for (const w of r.wakes ?? []) if (floors.some((f) => w.x > f.x0 && w.x < f.x1 && Math.abs(f.y - w.y) < 12)) out.push(`${at}: its light at ${w.x},${w.y} lies in a floor`);
  return out;
}
/** lay a row: its boughs are not there until he has slept */
export function layBloom(r: BloomRow, add: (q: Omit<Platform, 'id'>) => Platform): BloomLaid {
  if (r.walk) {
    // (its loose lights hang along the road, five at least)
    const road = layRoad(r.walk), n = Math.max(5, Math.round(road.len / 260));
    return { ...r, road, boughs: [], wakes: Array.from({ length: n }, (_, k) => { const q = onRoad(road, (road.len * (k + 0.5)) / n); return { x: q.x, y: q.y }; }) };
  }
  return { ...r, wakes: r.wakes ?? [], boughs: (r.wakes ?? []).map((b) => { const w = b.w ?? BOUGH.w; return add({ x: b.x - w / 2, y: b.y, width: w, height: BOUGH.thin, type: 'solid', style: 'log', art: 'kit', broken: true } as Omit<Platform, 'id'>).id; }) };
}

// ───────────────────────────── the state ─────────────────────────────

/** what is on the glass this step */
export interface Glass {
  /** fingers on it (the browser's own count), and the touches begun since the start */
  fingers: number;
  begun: number;
  /** a key, a stick or a finger's run is held */
  held: boolean;
  /** fresh inputs counted (inputEngine.ts moves): the finger that never left has moved */
  moves: number;
  /** times the page was away or the game stopped (hidden, blurred, paused, turned), and it is away now */
  breaks: number;
  away: boolean;
}
export interface SleepIn { near: boolean; vx: number; grounded: boolean; glass: Glass; /** the row has a road: he goes by himself */ road?: boolean }
export type SleepPhase = 'awake' | 'asleep' | 'walk' | 'joining' | 'done';
export type SleepEvent = 'near' | 'open' | 'touched' | 'eyes' | 'bow' | 'line' | 'asleep' | 'start' | 'light' | 'awake' | 'call' | 'guide' | 'walk';

export interface SleepRun {
  phase: SleepPhase;
  /** he is READY */
  ready: boolean;
  /** both are off: how long (s); and how long a finger has rested there without moving him (s) */
  count: number;
  rest: number;
  /** a finger has been down since the page was last away */
  armed: boolean;
  /** the time in this phase (s) */
  t: number;
  /** what shows, 0..1: the bloom, the dark, his eyes */
  open: number;
  dark: number;
  eyes: number;
  /** boughs lit */
  lit: number;
  /** the line has been said; falls since he was last ready here; a call under way (s left) */
  said: boolean;
  /** roads he has walked to their end from here */
  slept: number;
  bowed: boolean;
  falls: number;
  calling: number;
  /** by which way he slept: letting go, or the ladder's last step */
  by: 'off' | 'rest' | null;
  was: { begun: number; moves: number; breaks: number };
}
export const newSleep = (g?: Glass): SleepRun => ({ phase: 'awake', ready: false, count: 0, rest: 0, armed: true, t: 0, open: 0, dark: 0, eyes: 0, lit: 0, said: false, slept: 0, bowed: false, falls: 0, calling: 0, by: null,
  was: { begun: g?.begun ?? 0, moves: g?.moves ?? 0, breaks: g?.breaks ?? 0 } });

/** the bow at its time on the ladder, 0..1 through it, or null: only while the finger rests on */
export const bowAt = (r: SleepRun): number | null => {
  const u = (ladderAt(r) - SLEEP.ladder.bow) / SLEEP.bow;
  return r.bowed && r.phase === 'awake' && !(r.count > 0) && u >= 0 && u < 1 ? u : null;
};
/** a piece of him is still asleep: his thumbs do not reach him */
export const holds = (r: SleepRun): boolean => r.phase === 'asleep' || r.phase === 'joining' || r.phase === 'walk' || (r.phase === 'done' && r.t < SLEEP.up);
/** his breath at t s into the dark, 0..1: full and out again */
export const breathAt = (t: number): number => 0.5 - 0.5 * Math.cos((2 * Math.PI * t) / SLEEP.breath);
/** the order the lights answer in: the one nearest the finger first, then outward from it */
export function answerOrder(at: ReadonlyArray<{ x: number; y: number }>, finger?: { x: number; y: number }): number[] {
  const k = finger ? at.reduce((b, q, i) => (Math.hypot(q.x - finger.x, q.y - finger.y) < Math.hypot(at[b].x - finger.x, at[b].y - finger.y) ? i : b), 0) : 0;
  return at.map((_, i) => i).sort((a, b) => Math.abs(a - k) - Math.abs(b - k) || a - b);
}
/** he is down in the gap a row is for: under its floor, between its stem and its light */
export const inGap = (l: BloomRow, x: number, y: number): boolean => y > l.floor + 40 && (l.gap ? x > l.gap[0] && x < l.gap[1] : !!l.light && (x - l.x) * (x - l.light.x) < 0);
/** where on the ladder a resting finger is (s), under 0 before it rests */
export const ladderAt = (r: SleepRun): number => r.rest - SLEEP.rests;
const toward = (v: number, to: number, d: number): number => (v < to ? Math.min(to, v + d) : Math.max(to, v - d));

/** one fixed step. The events of this step, in order */
export function stepSleep(r: SleepRun, dt: number, i: SleepIn, seconds: number, boughs: number, hasLine: boolean): SleepEvent[] {
  const out: SleepEvent[] = [], g = i.glass, w = r.was;
  const broke = g.breaks !== w.breaks || g.away, touched = g.begun !== w.begun, moved = g.moves !== w.moves;
  const fingers = g.fingers > 0 || g.held;
  w.begun = g.begun; w.moves = g.moves; w.breaks = g.breaks;
  r.t += dt;
  r.calling = Math.max(0, r.calling - dt);

  if (r.phase === 'asleep' && i.road) {
    if (r.t >= WALK.black) { r.phase = 'walk'; r.t = 0; out.push('walk'); }
    return out;
  }
  if (r.phase === 'walk') { r.dark = Math.max(0, 1 - r.t / WALK.clear); r.eyes = 1; return out; }
  if (r.phase === 'asleep') {
    // (nothing moves until a finger comes down; the one that never left, when it moves)
    if (!broke && (touched || moved)) { Object.assign(r, { phase: 'joining', t: 0, lit: Math.min(1, boughs) }); out.push('start'); if (boughs) out.push('light'); }
    return out;
  }
  if (r.phase === 'joining') {
    const lit = Math.min(boughs, Math.floor((r.t / SLEEP.join) * boughs) + 1);
    while (r.lit < lit) { r.lit++; out.push('light'); }
    if (r.t >= SLEEP.join) { r.phase = 'done'; r.t = 0; out.push('awake'); }
    return out;
  }
  if (r.phase === 'done') {
    r.dark = Math.max(0, 1 - r.t / SLEEP.wake);
    r.eyes = r.t < SLEEP.up ? 1 : 0;
    return out;
  }

  const ready = i.near && i.grounded && Math.abs(i.vx) < STILLNESS.normal.speed;
  if (ready && !r.ready) out.push('near');
  r.ready = ready;
  if (broke) r.armed = false;
  else if (fingers || touched) r.armed = true;
  // (a finger that rests: it has not moved him)
  r.rest = ready && fingers && !broke ? r.rest + dt : 0;
  const L = ladderAt(r), gone = SLEEP.ladder.asleep;
  const off = ready && !fingers && !touched && !broke && r.armed, resting = ready && ((restCounts && L >= 0) || L >= gone - seconds);
  if (off || resting) {
    if (!(r.count > 0)) out.push('open');
    r.count = off ? r.count + dt : restCounts ? r.rest : L - (gone - seconds) + dt;
    // (it opens on this very frame, never fading in: it is the answer to his thumbs)
    r.open = 1;
    if (r.count >= SLEEP.eyes && r.count - dt < SLEEP.eyes) out.push('eyes');
    r.eyes = r.count >= SLEEP.eyes ? 1 : 0;
    r.dark = toward(r.dark, Math.max(0, Math.min(1, (r.count - SLEEP.eyes) / (seconds - SLEEP.eyes))), dt * 3);
    if (r.count >= seconds) {
      Object.assign(r, { phase: 'asleep', t: 0, dark: 1, eyes: 1, by: off ? 'off' : 'rest' });
      out.push('asleep');
    }
    return out;
  }
  if (r.count > 0) { r.count = 0; out.push('touched'); }
  // (all of it back, in SLEEP.back)
  r.open = r.calling > 0 ? Math.sin(Math.PI * (1 - r.calling / SLEEP.call)) : toward(r.open, 0, dt / SLEEP.back);
  r.dark = toward(r.dark, 0, dt / SLEEP.back);
  const e = SLEEP.ladder.eyes;
  if (L >= e && L - dt < e) out.push('eyes');
  r.eyes = L >= e && L < e + SLEEP.blink ? 1 : 0;
  if (hasLine && !r.bowed && L >= SLEEP.ladder.bow) { r.bowed = true; out.push('bow'); }
  if (hasLine && !r.said && L >= SLEEP.ladder.line) { r.said = true; out.push('line'); }
  return out;
}

/** he ran past it and fell: from the third time on it calls as he is by it again */
export function fellPast(r: SleepRun): void { r.falls++; }
export function callsHim(r: SleepRun): boolean {
  if (r.phase !== 'awake' || r.falls < SLEEP.calls || r.calling > 0) return false;
  r.calling = SLEEP.call;
  r.falls = SLEEP.calls - 1;
  return true;
}
