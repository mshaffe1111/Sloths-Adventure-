/**
 * thread — the GLOWWORM THREAD (W3-KIT K3; 3-3.md beats 1, 2, 4, 8; reused by 3-4 and 3-8): a hanging thread of glowworms.
 *
 *   - its LOOK: dark (asleep), lit (the grotto's blue-green) or gold; plain or knotted;
 *   - a thread laid `climb` IS a climbing vine (types.ts Vine, `tree_climb`: his existing climb, nothing new to learn or to fly), with
 *     the thread as its look (Vine.rope: 'its stage draws it');
 *   - it SWINGS on a beat it is handed (a stage clock's 'on', or a creature's footfalls: footBeat.ts) and hangs dead still when the beat
 *     stops. The swing is the drawn thread's only: the climb's line never moves, so every reach and every flown climb holds;
 *   - a FUSE lights it outward: a front that leaves a point at a set speed and lights each glowworm as it passes. A thread laid
 *     `needsLight` cannot be taken until the front has lit all of it (he cannot climb what he cannot see).
 *
 * Pure: the numbers and the arithmetic the piece (pieces/threadPiece.ts), the drawing (threadArt.ts), the lay (direct/lay.ts) and the
 * tests share. No canvas, no engine, no stage.
 */
import type { ClockId } from './stageKit.types.ts';
import type { Vine } from './types.ts';

export type ThreadLook = 'dark' | 'lit' | 'gold';

/** the beat a thread swings on: a creature's footfalls by the beat's name (footBeat.ts), or a stage clock (it swings as each 'on' begins) */
export type ThreadBeat = { foot: string } | { clock: ClockId; shift?: number };

export interface Thread {
  id: number;
  /** its line (x), where his climb tops out (`top`: the ledge it hangs beside, or the height his hands stop) and its tail's end (`bottom`) */
  x: number;
  top: number;
  bottom: number;
  /** how far over `top` it is tied to the roof (px; drawn only). Unset: THREAD.hang */
  hang?: number;
  /** how it starts. A 'dark' thread on a fuse turns `to` as the front passes */
  look: ThreadLook;
  /** knots along it (evenly spaced, each a hand-hold's width: THREAD.knot). Unset or 0: plain */
  knots?: number;
  /** he can climb it: the lay gives it a climbing vine (vineOfThread) and writes that vine's id here */
  climb?: boolean;
  vineId?: number;
  /** the beat it swings on. Unset: it hangs still */
  beat?: ThreadBeat;
  /** the fuse that lights it (Fuse.id), and what it turns then ('lit' unless said) */
  fuse?: string;
  to?: Exclude<ThreadLook, 'dark'>;
  /** dark, it cannot be taken; it can once its fuse has lit all of it (the bots wait behind the front: tools/inspect/firsttimer.ts) */
  needsLight?: boolean;
}

/**
 * What sets a fuse off:
 *   'start'  it burns from the stage's start;
 *   near     he comes within `near` px of its point;
 *   still    he has held still for `still` s within `near` px of its point (World 3's own rule: glowworms wake for a sloth who stops);
 *   'cue'    another piece lights it (lightFuse: a landed bead, a creature's closing hold).
 * Once lit it stays lit: a respawn never puts the light out (what he woke stays awake).
 */
export type FuseOn = 'start' | 'cue' | { near: number; still?: number };

export interface Fuse {
  id: string;
  /** where the light starts (world px) */
  x: number;
  y: number;
  /** how fast the front runs outward (px/s) */
  speed: number;
  /** Easy's speed as a share of Normal's (above 1: Easy is never slower to light the way). Unset: 1 */
  easy?: number;
  on: FuseOn;
}

/** the thread's numbers */
export const THREAD = {
  /** how far over its top a thread is tied when its row does not say (px) */
  hang: 70,
  /** the drawn strand's width and a glowworm's size (px). With its glow the thread is 22 px wide, a quarter of Pokey's 89 px standing
   *  height: something his paws close round. The painted thread is cut to this: a 24 px wide strip that tiles down, a 12 px knot */
  strand: 3,
  worm: 4.2,
  /** glowworms hang this far apart along it (px), each a little off the strand to one side then the other */
  gap: 17,
  side: 3.4,
  /** a knot's drawn size (px) */
  knot: 9,
  /** the light a lit thread gives in the dark (zones.ts lights): this far round its middle and each end */
  glow: 96,
  /** a flash on the beat's rumble lasts this long (s) */
  flash: 0.4,
} as const;

/**
 * The SWING: a damped pendulum kicked once a beat. `kick` rad/s is added to its speed on each step (one way, then the other); `w` its own
 * rate (rad/s) and `z` its damping (a share of critical) carry it over and back once and let it die. At rest (under `restA` rad and
 * `restV` rad/s) it is put at exactly 0: "dead still". With these numbers a thread is at rest THREAD_SWING.settle s after the last
 * step at the latest (thread.test.ts measures it), so a creature's stop reads as stillness for all but its first moment.
 * A walker that SAYS it has stopped (footBeat.ts `walking` false) damps it by `stopZ` instead: at rest `stopSettle` s after it said so.
 */
export const THREAD_SWING = { kick: 1.5, w: 9.5, z: 0.42, stopZ: 0.8, restA: 0.004, restV: 0.05, settle: 1.0, stopSettle: 0.6, max: 0.3 } as const;

export interface Sway { a: number; v: number; /** which way the next kick goes */ way: 1 | -1 }

export const newSway = (way: 1 | -1 = 1): Sway => ({ a: 0, v: 0, way });

/**
 * one beat lands: the thread is kicked (the way alternates, so it rocks over and back with a walk). `weight`: how heavy the landing was
 * (footBeat.ts: 1 a step, 0.5 a half-step, 2 a stamp; a beat that does not say, 0, is a step): a stamp swings it harder, a half-step less
 */
export function swayKick(s: Sway, weight = 1): void {
  const k = weight > 0 ? Math.max(0.5, Math.min(2, weight)) : 1;
  s.v += THREAD_SWING.kick * k * s.way;
  s.way = s.way === 1 ? -1 : 1;
}

/**
 * one fixed step of the swing (semi-implicit: stable at the game's 30 steps a second). `stopped`: its beat's walker says it has stopped
 * (footBeat.ts `walking` false, with a walker): the swing is damped harder (THREAD_SWING.stopZ), so the stop reads as stillness sooner
 */
export function swayStep(s: Sway, dt: number, stopped = false): void {
  if (s.a === 0 && s.v === 0) return;
  const { w, restA, restV, max } = THREAD_SWING;
  const z = stopped ? THREAD_SWING.stopZ : THREAD_SWING.z;
  s.v += (-w * w * s.a - 2 * z * w * s.v) * dt;
  s.a += s.v * dt;
  if (s.a > max) s.a = max;
  else if (s.a < -max) s.a = -max;
  if (Math.abs(s.a) < restA && Math.abs(s.v) < restV) {
    s.a = 0;
    s.v = 0;
  }
}

/** how far the thread hangs over its top (px) */
export const threadHang = (t: Pick<Thread, 'hang'>): number => t.hang ?? THREAD.hang;

/** the drawn thread's whole length, from its tie at the roof to its tail (px) */
export const threadLen = (t: Pick<Thread, 'top' | 'bottom' | 'hang'>): number => t.bottom - t.top + threadHang(t);

/**
 * how far sideways the thread stands at `y` when it swings to angle `a` (px). It is tied at the roof and bends more toward its tail;
 * while he holds it (`heldY`: his hands' height) his weight pulls it straight from the roof to his hands, and only the tail under him swings.
 */
export function threadDx(t: Pick<Thread, 'top' | 'bottom' | 'hang'>, y: number, a: number, heldY?: number): number {
  const y0 = heldY === undefined ? t.top - threadHang(t) : Math.max(t.top - threadHang(t), Math.min(t.bottom, heldY));
  if (y <= y0 || a === 0) return 0;
  const len = Math.max(1, t.bottom - y0);
  const u = Math.min(1, (y - y0) / len);
  return Math.sin(a) * len * u * (0.35 + 0.65 * u);
}

/** where its glowworms hang: their heights down the thread, from under its tie to its tail (the same list every time: no roll) */
export function threadWorms(t: Pick<Thread, 'top' | 'bottom' | 'hang'>): number[] {
  // (the first hangs under the stretch where the thread comes down out of the dark: threadArt.ts FADE)
  const y0 = t.top - threadHang(t) + THREAD.gap * 2.6, n = Math.max(1, Math.floor((t.bottom - y0) / THREAD.gap));
  const out: number[] = [];
  for (let i = 0; i <= n; i++) out.push(y0 + ((t.bottom - 4 - y0) * i) / n);
  return out;
}

/** where its knots are (heights), evenly down the part he climbs */
export function threadKnots(t: Pick<Thread, 'top' | 'bottom' | 'knots'>): number[] {
  const n = t.knots ?? 0;
  const out: number[] = [];
  for (let i = 1; i <= n; i++) out.push(t.top + ((t.bottom - t.top) * i) / (n + 1));
  return out;
}

/** a fuse's speed on a setting (px/s) */
export const fuseSpeed = (f: Pick<Fuse, 'speed' | 'easy'>, easy: boolean): number => f.speed * (easy ? Math.max(1, f.easy ?? 1) : 1);

/** how far the front has run `since` s after the fuse was lit (px; 0 before) */
export const fuseReach = (f: Pick<Fuse, 'speed' | 'easy'>, since: number, easy: boolean): number => (since > 0 ? since * fuseSpeed(f, easy) : 0);

/** how far a point is from the fuse's start (px) */
export const fuseDist = (f: Pick<Fuse, 'x' | 'y'>, x: number, y: number): number => Math.hypot(x - f.x, y - f.y);

/** the nearest and the farthest of a thread from a fuse's start (px): the front first touches it at `near` and has lit all of it at `far` */
export function threadSpan(f: Pick<Fuse, 'x' | 'y'>, t: Pick<Thread, 'x' | 'top' | 'bottom' | 'hang'>): { near: number; far: number } {
  const y0 = t.top - threadHang(t), yn = Math.max(y0, Math.min(t.bottom, f.y));
  return { near: fuseDist(f, t.x, yn), far: Math.max(fuseDist(f, t.x, y0), fuseDist(f, t.x, t.bottom)) };
}

/** s after the fuse is lit at which a thread is lit whole (when a `needsLight` thread can be taken) */
export const threadLitAfter = (f: Fuse, t: Thread, easy: boolean): number => threadSpan(f, t).far / fuseSpeed(f, easy);

/**
 * the climbing vine a thread is (the lay adds it to the stage's vines): a plain `tree_climb` on the thread's line, drawn by the thread's
 * piece and not as a trunk (Vine.rope), not there while a `needsLight` thread is dark (Vine.off; the piece clears it as the fuse lights
 * it) and marked as a climb that will be (Vine.wakes: the level check counts it as the way on it is)
 */
export function vineOfThread(t: Thread, vineId: number): Vine {
  return { id: vineId, x: t.x, topY: t.top, bottomY: t.bottom, swaySpeed: 0, swayPhase: 0, vineType: 'tree_climb', rope: true, ...(t.needsLight && t.look === 'dark' ? { off: true, wakes: true } : {}) } as Vine;
}

/** what is wrong with a stage's threads and fuses, in words (none: they may be laid). The lay throws on any */
export function checkThreads(threads: readonly Thread[], fuses: readonly Fuse[], clocks: readonly ClockId[] = []): string[] {
  const bad: string[] = [];
  const ids = new Set(fuses.map((f) => f.id));
  for (const f of fuses) {
    if (!(f.speed > 0) || !Number.isFinite(f.speed)) bad.push(`fuse ${f.id}: speed must be above 0 (px/s)`);
    if (f.easy !== undefined && !(f.easy >= 1)) bad.push(`fuse ${f.id}: Easy's share must be 1 or more (Easy never lights the way later)`);
  }
  for (const t of threads) {
    if (!(t.bottom - t.top >= 40)) bad.push(`thread ${t.id}: its tail must hang 40 px or more under its top`);
    if (t.fuse !== undefined && !ids.has(t.fuse)) bad.push(`thread ${t.id}: no fuse named ${t.fuse}`);
    if (t.beat && 'clock' in t.beat && !clocks.includes(t.beat.clock)) bad.push(`thread ${t.id}: it swings on clock ${t.beat.clock}, and the stage has no clock of that name`);
    if (t.needsLight && (t.look !== 'dark' || t.fuse === undefined)) bad.push(`thread ${t.id}: needsLight is for a dark thread on a fuse (nothing else would ever light it)`);
    if (t.needsLight && !t.climb) bad.push(`thread ${t.id}: needsLight is for a thread he climbs`);
  }
  return bad;
}

const CUES = new WeakMap<object, Set<string>>();

/** another piece lights a `cue` fuse of this stage (a landed bead, a creature's closing hold): it burns from the thread piece's next step */
export function lightFuse(stage: object, id: string): void {
  let s = CUES.get(stage);
  if (!s) CUES.set(stage, (s = new Set()));
  s.add(id);
}

/** the cues asked for since the last take (the thread piece's, once a step) */
export function takeFuseCues(stage: object): ReadonlySet<string> | undefined {
  const s = CUES.get(stage);
  if (!s?.size) return undefined;
  CUES.set(stage, new Set());
  return s;
}
