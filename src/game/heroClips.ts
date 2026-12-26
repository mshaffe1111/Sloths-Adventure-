/**
 * Pokey's new moving clips (test): short pieces of real animation made from his trained model (Wan image-to-video, keyed by the clip cutter into
 * src/assets/hero/clips/<name>.webp, see heroClipsData.ts). They play over the standard hero at the moments they fit:
 *
 * - idle: standing still a few seconds, he yawns, scratches his head, scratches his belly, nods off ... one after another, with rests between
 * - ouch: standing still just after a hit, he rubs his sore head
 * - push: leaning into the hollow log of 1-6
 * - cheer: at the exit, before the stage clears
 * - step-back, teeter: standing still at a ledge's end facing the drop, he steps back with his arms up, then teeters there (X-14)
 *
 * Off by default while testers play (the switch in the menus, saved on the device, or ?clips=1 for one visit). Anything he does (a step, a jump,
 * a hit) stops a clip at once, so the clips never get in the way of control.
 */
import { HERO_CLIPS, type HeroClip } from './heroClipsData.ts';
import CLIMB2 from '../assets/hero/hero-climb2.json';
import type { PlayerState } from './types.ts';
import { STD_STAND_H, type StdFrame } from './heroStandardData.ts';
import { holdSheet, type HeldSheet } from './heldSheet.ts';
import { lineFree, lineHeld } from '../audio/line.ts';

let forced: boolean | null = null;
export function heroClipsEnabled(): boolean {
  // Pokey's moving clips are the game's since 2026-10-24 (Matt tested them): `?clips=0` turns them off for comparing
  if (forced === null) {
    forced = true;
    try {
      const q = new URLSearchParams(location.search).get('clips');
      if (q === '0' || q === 'off') forced = false;
    } catch {
      /* no window */
    }
  }
  return forced;
}
/** the idle clips, in the order he goes through them (only the ones that exist and have loaded play). Each starts and ends on his plain
 * pose (R-165.354, heroClipsEnds.test.ts). The doze clip left the rotation 11-21 (the lead): no sit-down bridge held his model. */
export const IDLE_CLIPS = ['idle-yawn', 'look-around', 'belly-scratch', 'wave'];
/** seconds of standing still before the first idle clip, and between one and the next */
export const IDLE_WAIT = 4;
export const IDLE_REST = 5;
/** how long the cheer at the exit holds the stage open before it clears */
export const CHEER_SECONDS = 1.9;
/** the wave in its place (PlayerState.cheerSoft) starts on this frame: he has turned to us already, his paw is on its way up */
const WAVES_FROM = 9;

// (each sheet held decoded for good, an ImageBitmap: heldSheet.ts, PERFORMANCE-RULES §2.12. As plain pictures they were decoded into the
// browser's cache at the stage's start and thrown out of it again on a stage with many sheets, so a clip's first draw decoded its sheet on
// the frame: the yawn, 15.8 MB, one frame of 96-134 ms on 4-9, ENG-ZOOMFLUSH 12-20)
const imgs = new Map<string, HeldSheet>();
const ready = new Set<string>();
const waits = new Map<string, Promise<void>>();
/** a clip sheet's address (plainSheets.ts lists the same, for the stage's wait and warm-up) */
export const heroClipUrl = (name: string): string => new URL(`../assets/hero/clips/${name}.webp`, import.meta.url).href;
function load(name: string): Promise<void> {
  const w = waits.get(name);
  if (w) return w;
  if (typeof Image === 'undefined' || !HERO_CLIPS[name]) return Promise.resolve();
  let fin = () => {};
  const p = new Promise<void>((r) => (fin = r));
  waits.set(name, p);
  holdSheet(
    heroClipUrl(name),
    (s) => {
      imgs.set(name, s);
      ready.add(name);
      fin();
    },
    // (a failed fetch: the next stage asks again, and the standard frames draw meanwhile, as before)
    () => {
      waits.delete(name);
      fin();
    },
  );
  return p;
}
/** what he only does after standing still for seconds, or at the exit: 3.1 of his 5 MB. Asked for when the stage has opened, so that a first visit's line carries the level's own pictures first;
 *  one that is not in yet is not played (hasClip) */
export const LATE_CLIPS: readonly string[] = [...IDLE_CLIPS, 'cheer'];
/** and what no level begins with, one after the other in this order (the lead, 12-24): the mega blow (without its arms a blow looks like nothing), the lean into a log, the rub of his head after a hit. 1 MB of his 2: asked for when the pictures the level opens with are in (audio/line.ts), so the title card does not
 *  wait for them on a slow line; till then his standard frames draw it, as for any clip that is not in */
export const SOON_CLIPS: readonly string[] = ['move-mega', 'push', 'hurt'];
let soonIn: Promise<void> | null = null;
/** start loading the clips he may need from the first step (called when a stage starts with the clips switched on) */
export function warmHeroClips() {
  if (!heroClipsEnabled()) return;
  for (const n of Object.keys(HERO_CLIPS)) if (!LATE_CLIPS.includes(n) && !SOON_CLIPS.includes(n)) load(n);
  loadClimb2();
  // (nobody holds the line: all three at once; else one by one, once it is free)
  soonIn = lineHeld() ? lineFree().then(async () => { for (const n of SOON_CLIPS) await load(n); soonIn = null; }) : null;
  if (!soonIn) for (const n of SOON_CLIPS) void load(n);
}
/** and the rest, once the stage is open (App.tsx) and those three are in: 3 MB he shows only standing still must not stand before the blow */
export function warmLateClips(): void {
  if (!heroClipsEnabled()) return;
  const go = () => { for (const n of LATE_CLIPS) void load(n); };
  if (soonIn) void soonIn.then(go); else go();
}
/** a sheet's first drawing hands it to the graphics (up to 25 ms more on a phone four times slower): each late one gets it in a QUIET FRAME, a second into his standing still and before any of them
 *  plays, one every half second (engine.ts render, before anything is drawn) */
const QUIET = { from: 1, apart: 0.5 } as const;
const drawnOnce = new Set<HeldSheet>();
let quietAt = -Infinity;
export function drawLateOnce(ctx: CanvasRenderingContext2D, time: number): boolean {
  if (time < quietAt) quietAt = -Infinity; // (a new stage's clock)
  if (stillSince < 0 || time - stillSince < QUIET.from || time - quietAt < QUIET.apart) return false;
  const name = LATE_CLIPS.find((n) => ready.has(n) && !drawnOnce.has(imgs.get(n)!)), im = name && imgs.get(name);
  if (!im) return false;
  drawnOnce.add(im); quietAt = time;
  try { ctx.drawImage(im, 0, 0, 4, 4, 0, 0, 4, 4); } catch { /* not drawable: its clip draws it, as before */ }
  return true;
}
/** and a clip he moves by, or is hurt by, that came in after the stage opened (a slow line): it can play at any moment, so it gets its first drawing at the start of the very next frame, before he is drawn; how many (engine.ts render) */
export function drawArrived(ctx: CanvasRenderingContext2D): number {
  let n = 0;
  for (const [name, im] of imgs) {
    if (drawnOnce.has(im) || !ready.has(name) || LATE_CLIPS.includes(name)) continue;
    drawnOnce.add(im); n++;
    try { ctx.drawImage(im, 0, 0, 4, 4, 0, 0, 4, 4); } catch { /* not drawable: its clip draws it, as before */ }
  }
  return n;
}
/**
 * The clip sheet at this address, held (plainSheets.ts: the stage's wait waits for this very copy, and its warm-up draws it, so no second
 * picture of the same sheet is decoded beside it); null for any other address.
 */
export function heroClipAt(url: string): { done: Promise<void>; sheet: () => HeldSheet | null } | null {
  const name = Object.keys(HERO_CLIPS).find((n) => heroClipUrl(n) === url);
  if (!name) return null;
  return { done: load(name), sheet: () => (ready.has(name) ? imgs.get(name) ?? null : null) };
}
export function hasClip(name: string): boolean {
  return !!HERO_CLIPS[name] && ready.has(name);
}

/** one frame of a clip, in the standard hero's terms (its sheet and a frame rect with the feet anchor) */
export interface ClipFrame {
  img: HeldSheet;
  f: StdFrame;
  name: string;
  /** a sheet drawn at its own size (atlas px to world units), not the standard hero's; and a width stretch (the two-hand climb) */
  k?: number;
  sx?: number;
}
// (a clip starts and stops with a CUT, never a cross-fade: two different poses faded together draw two see-through sloths, R-165.382;
// where a clip meets his plain pose it meets it on a painted frame, the idle clips' ends, heroClipsEnds.test.ts; heroClipsCut.test.ts)
function frameOf(name: string, i: number): ClipFrame | null {
  const c: HeroClip | undefined = HERO_CLIPS[name];
  const img = imgs.get(name);
  if (!c || !img || !ready.has(name)) return null;
  const k = Math.max(0, Math.min(c.n - 1, i));
  return { img, name: `${name}#${k}`, f: { x: (k % c.cols) * c.w, y: Math.floor(k / c.cols) * c.h, w: c.w, h: c.h, ax: c.ax, ay: c.ay, hx: c.ax } };
}

/** HIS YAWN WITH BOTH HANDS UP, as he holds on to something over him (8-2: the first flower; dreamPiece.ts says how far through, 0 to 1): the middle of the painted yawn, and back; null: not in yet */
export function yawnFrame(u: number): ClipFrame | null { void load('idle-yawn'); return u <= 0 || u >= 1 ? null : frameOf('idle-yawn', Math.round(u < 0.75 ? 29 + 14 * (u / 0.75) : 43 - 10 * ((u - 0.75) / 0.25))); }

/** when he came to a ledge's end facing the drop (game seconds, -1 not there), and whether he was still stepping back then */
let edgeAt = -1;
let edgeStep = false;

/**
 * pure: the step-back and teeter frame for `dt` seconds at a ledge's end (`step`: he arrived while stepping back, so the step-back plays
 * first; already settled, the teeter loops at once). Null where a clip is missing.
 */
export function edgeClip(dt: number, step: boolean, have: (n: string) => boolean): { name: string; i: number } | null {
  const sb = HERO_CLIPS['step-back'];
  let t = dt;
  if (step && sb && have('step-back')) {
    const i = Math.floor(t * sb.fps);
    if (i < sb.n) return { name: 'step-back', i };
    t -= sb.n / sb.fps;
  }
  const te = HERO_CLIPS.teeter;
  if (!te || !have('teeter')) return null;
  return { name: 'teeter', i: Math.floor(t * te.fps) % te.n };
}

/** what is playing now, and since when (game seconds) */
let playing: { name: string; at: number } | null = null;
let stillSince = -1;
let idleNext = 0;
let lastTime = -1;
/** only the stage's own hero plays clips (not the story scenes, which draw him too) */
let live = false;
export function heroClipsLive(on: boolean) {
  live = on;
}
export function heroClipsAreLive(): boolean {
  return live;
}
/** forget everything (a new stage, a respawn) */
export function resetHeroClips() {
  playing = null;
  stillSince = -1;
  lastTime = -1;
  ouchFor = -1;
  edgeAt = -1;
}

export interface ClipCalm {
  isHurt(t: number): boolean;
  isLanding(t: number): boolean;
  /** game time the last hit's flinch ends */
  hurtUntil: number;
}
/** after a hit, standing still within this many seconds, he rubs his head */
export const OUCH_WITHIN = 1.2;
let ouchFor = -1;

/** pure: is he standing quietly (the only time an idle clip may play)? */
export function isCalm(p: PlayerState, time: number, ev: ClipCalm): boolean {
  return (
    p.grounded && Math.abs(p.vx) < 5 && !p.climbing && !p.hanging && !p.isVineSwinging && !p.punching && !p.kicking && !p.ducking &&
    !ev.isHurt(time) && !ev.isLanding(time)
  );
}

/**
 * The moves redrawn from video (the run, the walk, each punch of the combo with its own arm, the kicks, the mega). Each is a sheet in
 * heroClipsData; a move only uses its sheet once the sheet exists and has loaded, so a missing one leaves the standard frames in place.
 */
export const MOVE_SHEETS: Record<string, string> = {
  run: 'move-run', walk: 'move-walk', jab: 'move-jab', cross: 'move-cross', hook: 'move-hook', kick: 'move-kick', kick2: 'move-kick2', mega: 'move-mega',
  climb: 'move-climb', swing: 'move-swing', flip: 'move-flip',
};
/** the climb sheet is one full hand-over-hand cycle (left reach, right reach) over this much height */
export const CLIMB_CYCLE_PX = 110;
/** on a draped pair (Vine.pair, 1-4.md piece 4) each pull is a long arm's reach, a strand a hand: the same cycle over this much more
 *  height, so the quicker climb is bigger pulls as well as quicker ones (at 2x the single, about 1.3x the hand rate, not a blur) */
export const PAIR_CYCLE_K = 1.5;
/** and his body sways a little toward the strand the reaching hand takes (radians either side; a code touch on the painted clip) */
export const PAIR_SWAY = 0.07;
/** where he is in the climb's hand-over-hand cycle (0..1): one pull per hand over CLIMB_CYCLE_PX of height (a pair's longer) */
export function climbU(p: Pick<PlayerState, 'y' | 'climbPair' | 'netId' | 'netTravel'>): number {
  const cyc = CLIMB_CYCLE_PX * (p.climbPair ? PAIR_CYCLE_K : 1);
  // (on a net, the distance climbed any way: a climb across pulls hand over hand as a climb up does, net.ts)
  const d = p.netId !== undefined ? (p.netTravel ?? 0) : -p.y;
  return (((d / cyc) % 1) + 1) % 1;
}
/** the lean of a climb on a pair (radians, toward the reaching hand's strand); 0 on a single climb */
export function pairSway(p: Pick<PlayerState, 'y' | 'climbPair' | 'climbing'>): number {
  return p.climbing && p.climbPair ? PAIR_SWAY * Math.sin(climbU(p) * Math.PI * 2) : 0;
}
/** the swing sheet runs from the back of the swing to the front; this angle (radians) or more is the end of the sheet */
export const SWING_REACH = 1.0;
/** strides per turn of walkCycle (the same rate as the standard hero's cycle, so the feet keep pace with the ground) */
const STRIDE_RATE = 0.6;
const WALK_MAX = 90;

/**
 * The run sheet's footfalls: the frames where a foot comes down at the front (measured on move-run.webp, the ground line under each
 * frame: the planted foot slides back and a new one lands at 4, 9 and 13). The 15-frame loop is about a stride and a half.
 */
export const RUN_FOOTFALLS: readonly number[] = [4, 9, 13];

/** pure: how many footfalls his feet pass between two walkCycle values (the cycle only grows), so a step sound lands on a foot */
export function footfallsBetween(prev: number, now: number, n = 15): number {
  if (!(now > prev)) return 0;
  const loop = (c: number) => (c * STRIDE_RATE) / (Math.PI * 2);
  const a = loop(prev) * n;
  const b = loop(now) * n;
  let k = 0;
  for (const f of RUN_FOOTFALLS) k += Math.floor((b - f) / n) - Math.floor((a - f) / n);
  return k;
}

/** pure: which frame of an n-frame sheet a move at progress u (0..1) shows */
export function moveIndex(n: number, u: number): number {
  return Math.max(0, Math.min(n - 1, Math.floor(u * n)));
}

/** pure: how far through the swing sheet (0 back .. 1 front) an angle ahead of him (radians, + = in front) is */
export function swingU(ahead: number): number {
  return Math.max(0, Math.min(1, (ahead / SWING_REACH + 1) / 2));
}
/** pure: how far through the flip sheet (0 take-off .. 1 opened out) the engine's somersault angle is: one turn (eased), then it stays at the end */
export function flipU(somersaultAngle: number): number {
  const u = Math.min(1, Math.abs(somersaultAngle) / (Math.PI * 2));
  // eased as the code-turned flip was (heroSprite flipPose): a quick middle, a gentle start and finish
  return Math.min(0.999, u * u * (3 - 2 * u));
}

/**
 * Pokey's two-hand climb (R-165.178, Matt 11-12: "we need to do a motion for him to climb between two"): painted frames, a paw closing
 * on each strand (src/assets/hero/hero-climb2.json, ART 11-13). Drawn whenever he holds two vines (PlayerState.climbPair > 0): the
 * draped pair and a field's two hands. One climb cycle (climbU, a pair's longer pulls) runs the 4 reaches; held still, he hangs.
 */
interface Climb2Frame { x: number; y: number; w: number; h: number; grips: number[][]; gap: number; ax: number }
const C2 = CLIMB2 as unknown as { stand_px: number; pokey_units: number; cycle: string[]; still: string; frames: Record<string, Climb2Frame> };
/** atlas px to world units: his drawn height (HERO_UNITS x HERO_SPRITE_SCALE, 89.1) over the sheet's standing height */
export const CLIMB2_K = C2.pokey_units / C2.stand_px;
/** the gap the paws were painted for, in world units (about 80: FEEL-LATTICE's vines are 70-90 apart) */
export const CLIMB2_GAP = (C2.frames[C2.still].gap) * CLIMB2_K;
/** the frame tops (his highest paw) sit where the single climb's paws are: the old clip's anchor (move-climb ay) in world units */
export const CLIMB2_TOP = HERO_CLIPS['move-climb'].ay * (C2.pokey_units / STD_STAND_H);
/** the width stretch that lays his paws on strands `pair` apart, kept to what still reads as his own arms */
export const CLIMB2_SX_MIN = 0.85;
export const CLIMB2_SX_MAX = 1.15;
/** pure: which painted frame and how wide, for a two-hand climb at cycle point u (0..1), moving or held still, strands `pair` apart */
export function climb2Choice(u: number, moving: boolean, pair: number): { name: string; sx: number } {
  const name = moving ? C2.cycle[moveIndex(C2.cycle.length, u)] : C2.still;
  return { name, sx: Math.max(CLIMB2_SX_MIN, Math.min(CLIMB2_SX_MAX, pair / CLIMB2_GAP)) };
}
/** pure: a two-hand frame in the standard hero's terms (feet anchor = the frame top CLIMB2_TOP above his feet; x between the paws) */
export function climb2Frame(name: string): StdFrame | null {
  const f = C2.frames[name];
  if (!f) return null;
  return { x: f.x, y: f.y, w: f.w, h: f.h, ax: f.ax, ay: CLIMB2_TOP / CLIMB2_K, hx: f.ax };
}
let climb2Img: HeldSheet | null = null;
let climb2Ready = false;
let climb2Asked = false;
function loadClimb2() {
  if (climb2Asked || typeof Image === 'undefined') return;
  climb2Asked = true;
  holdSheet(
    new URL('../assets/hero/hero-climb2.webp', import.meta.url).href,
    (s) => {
      climb2Img = s;
      climb2Ready = true;
    },
    () => (climb2Asked = false),
  );
}
/** where his feet were last frame on a two-hand climb, and since when they have not moved (game seconds) */
let c2LastY = NaN;
let c2StillAt = -1;
/** seconds held at one height before the still hang shows (a moment's pause mid-pull keeps the pull) */
export const CLIMB2_STILL_AFTER = 0.2;
/** the two-hand climb's frame now, or null (one hand, a single vine, or the sheet not loaded) */
export function climb2Pick(p: PlayerState, time: number): ClipFrame | null {
  if (!p.climbing || !(p.climbPair && p.climbPair > 0) || !climb2Ready || !climb2Img) return null;
  if (!(Math.abs(p.y - c2LastY) < 0.5)) c2StillAt = time;
  c2LastY = p.y;
  const c = climb2Choice(climbU(p), time - c2StillAt < CLIMB2_STILL_AFTER, p.climbPair);
  const f = climb2Frame(c.name);
  return f ? { img: climb2Img, f, name: `climb2#${c.name}`, k: CLIMB2_K, sx: c.sx } : null;
}

/**
 * HE HOLDS A WALL AND LOOKS DOWN over his shoulder (dugHall.ts DugHold.look; ART-W6, 12-23, out of Matt's own two clips): the sheet's two cells are his climb's own frame LOOK.body, hands and feet to the
 * pixel, with his head half turned and turned; so that frame comes before and after them. Asked for by the halls that need it (pieces/dugHallPiece.ts)
 */
export const LOOK = { body: 10, w: 157, h: 271, ax: 76, ay: 265.3 } as const;
let lookImg: HeldSheet | null = null;
let lookAsked = false;
export function warmLookDown() {
  if (lookAsked || typeof Image === 'undefined') return;
  lookAsked = true;
  holdSheet(new URL('../assets/hero/hero-wall-look.webp', import.meta.url).href, (s) => (lookImg = s), () => (lookAsked = false));
}
/** pure: what is drawn, his head turned so far: his climb's frame (-1), half way (0), turned (1); null: he climbs as ever */
export const lookCell = (look: number): -1 | 0 | 1 | null => (look <= 0 ? null : look < 0.3 ? -1 : look < 0.75 ? 0 : 1);

/** the redrawn frame for a move or the run/walk, or null when he is doing something else or the sheet is not there */
export function movePick(p: PlayerState, time = 0): ClipFrame | null {
  if (p.attackMove && p.attackU !== undefined && !p.isVineSwinging && !p.climbing && !p.hanging) {
    if (!p.grounded && p.attackMove !== 'mega') return null; // the air attacks keep their own frames
    const sheet = MOVE_SHEETS[p.attackMove];
    if (!sheet || !hasClip(sheet)) return null;
    return frameOf(sheet, moveIndex(HERO_CLIPS[sheet].n, p.attackU));
  }
  // the climb: the frame follows the height he has climbed, so his paws keep pace with the trunk
  if (p.climbing) {
    // two vines in his paws: the painted two-hand climb (R-165.178)
    const two = climb2Pick(p, time);
    if (two) return two;
    // (climbing down plays the cycle backward: the clip made for a climb down, pa-climbdown-s3, hardly moved)
    const sheet = MOVE_SHEETS.climb;
    if (!hasClip(sheet)) return null;
    const cell = lookCell(p.dugHold?.on === 'wall' ? p.dugHold.look ?? 0 : 0);
    if (cell !== null && lookImg) return cell < 0 ? frameOf(sheet, LOOK.body) : { img: lookImg, name: `wall-look#${cell}`, f: { x: cell * LOOK.w, y: 0, w: LOOK.w, h: LOOK.h, ax: LOOK.ax, ay: LOOK.ay, hx: LOOK.ax } };
    const u = climbU(p);
    return frameOf(sheet, moveIndex(HERO_CLIPS[sheet].n, u));
  }
  // the swing: the frame follows where he is in the swing, from the back (0) to the front (1)
  if (p.isVineSwinging) {
    const sheet = MOVE_SHEETS.swing;
    if (!hasClip(sheet)) return null;
    const ahead = (p.swingAngle ?? 0) * p.facing;
    return frameOf(sheet, moveIndex(HERO_CLIPS[sheet].n, swingU(ahead)));
  }
  // the double jump's flip, painted all the way round (AN-13): the frame follows how far through the turn he is (heroSprite flipPose)
  if (!p.grounded && !p.hanging && p.isDoubleJumping && !p.diving && !p.bounce) {
    const sheet = MOVE_SHEETS.flip;
    if (!hasClip(sheet)) return null;
    return frameOf(sheet, moveIndex(HERO_CLIPS[sheet].n, flipU(p.somersaultAngle)));
  }
  if (!p.grounded || p.climbing || p.hanging || p.isVineSwinging || p.ducking || p.pushing) return null;
  const speed = Math.abs(p.vx);
  if (speed <= 10) return null;
  const sheet = MOVE_SHEETS[speed >= WALK_MAX ? 'run' : 'walk'];
  if (!hasClip(sheet)) return null;
  const u = ((((p.walkCycle * STRIDE_RATE) / (Math.PI * 2)) % 1) + 1) % 1;
  return frameOf(sheet, moveIndex(HERO_CLIPS[sheet].n, u));
}

/** something great is going on before him, and he only stands there because he is held: he does not yawn at it (dugHallPiece.ts, as the hall falls) */
export function stayAwake(time: number): void { stillSince = time; }
/** (ENG-W6HERD) he yawns now, if he stands still: the neighbours yawn after him (pieces/neighboursPiece.ts). Anything he does stops it, as any clip */
export function askYawn(time: number): void { askIdle('idle-yawn', time); }
/** the same for any of the things he does as he stands (ENG-W7DIG: he scratches his belly, and the Golem after him, pieces/copyHandPiece.ts) */
export function askIdle(name: 'idle-yawn' | 'belly-scratch', time: number): void { if (hasClip(name)) { playing = { name, at: time }; stillSince = time; asked = true; } }
let asked = false;

/** the clip frame to draw for this moment, or null for the ordinary hero */
export function clipPick(p: PlayerState, time: number, ev: ClipCalm): ClipFrame | null {
  if (!live || !heroClipsEnabled()) return null;
  if (time < lastTime) resetHeroClips(); // the stage restarted
  lastTime = time;
  // the cheer at the exit plays whatever else is going on
  if (p.cheerAt !== undefined && p.cheerSoft && hasClip('wave')) return frameOf('wave', WAVES_FROM + Math.floor((time - p.cheerAt) * HERO_CLIPS.wave.fps));
  if (p.cheerAt !== undefined && hasClip('cheer')) {
    const c = HERO_CLIPS.cheer;
    return frameOf('cheer', Math.floor((time - p.cheerAt) * c.fps));
  }
  // (World 5's soft ground, standing heavy-eyed or sat in a seat: the standard hero's sleepy stand-in draws, heroStandard.ts stdPick)
  if (p.sleepy && p.sleepy.seat !== 'pop' && (p.sleepy.seat || (p.sleepy.droop >= 2 && Math.abs(p.vx) < 10))) {
    playing = null;
    stillSince = time;
    return null;
  }
  // the redrawn run, walk and fight moves (only while hurt is not showing: the flinch keeps its own frames)
  if (!ev.isHurt(time)) {
    const mv = movePick(p, time);
    if (mv) {
      playing = null;
      stillSince = time;
      return mv;
    }
  }
  // at a ledge's end facing the drop: the step back, then the teeter (facing away, the ordinary frame keeps its lean, heroSprite.ts)
  const edge = p.edgeSide ?? 0;
  if (!playing) asked = false;
  if (edge !== 0 && p.facing === edge && !asked && isCalm(p, time, ev)) {
    if (edgeAt < 0) {
      edgeAt = time;
      edgeStep = !p.teeter;
    }
    const e = edgeClip(time - edgeAt, edgeStep, hasClip);
    if (e) {
      playing = null;
      stillSince = time;
      return frameOf(e.name, e.i);
    }
  } else edgeAt = -1;
  if (p.pushing && hasClip('push')) {
    const c = HERO_CLIPS.push;
    playing = null;
    stillSince = time;
    // the push loops (the clip's first and last frames are both mid-push)
    return frameOf('push', Math.floor(time * c.fps) % c.n);
  }
  if (!isCalm(p, time, ev)) {
    playing = null;
    stillSince = time;
    return null;
  }
  if (stillSince < 0) stillSince = time;
  // just hit and standing still: he rubs his sore head (once per hit)
  if (ev.hurtUntil > 0 && ev.hurtUntil !== ouchFor && time - ev.hurtUntil < OUCH_WITHIN && hasClip('hurt') && playing?.name !== 'hurt') {
    ouchFor = ev.hurtUntil;
    playing = { name: 'hurt', at: time };
  }
  if (playing) {
    const c = HERO_CLIPS[playing.name];
    const i = Math.floor((time - playing.at) * c.fps);
    if (i < c.n) return frameOf(playing.name, i);
    playing = null;
    stillSince = time - (IDLE_WAIT - IDLE_REST); // rest a while before the next one
    return null;
  }
  if (time - stillSince >= IDLE_WAIT) {
    const have = IDLE_CLIPS.filter(hasClip);
    if (have.length) {
      const name = have[idleNext % have.length];
      idleNext++;
      playing = { name, at: time };
      return frameOf(name, 0);
    }
  }
  return null;
}
