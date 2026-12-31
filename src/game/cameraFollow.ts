/**
 * cameraFollow — how the camera keeps Pokey in view without making the screen jiggle (testers, 2026-10-25: "the screen jiggles").
 *
 * The camera used to aim at his feet every frame. Every hop then bobbed the whole world up and back down (about 100 px on a phone held
 * upright), every swing on a vine rocked it with the arc, and every turn swung the view 180 px across as the look-ahead flipped sides.
 * Now:
 *   - the height it keeps level with (the anchor) is where he stands, climbs or hangs; on a swinging vine, the bottom of the swing's arc
 *     (so it moves only when he climbs the vine);
 *   - in the air it holds that height, and follows only once he is well above it (a high bounce) or below it (a fall);
 *   - the look-ahead eases over to the side he faces instead of jumping there.
 *
 * Pure: the engine feeds it each frame (engine.ts updateCamera); the tests check the rules.
 */
import { PHYS } from './physics.ts';
import { rollAheadMax, rollRadius, type RollSpec } from './rolling.ts';
import type { ChaseLay } from './chase.ts';

export const CAM = {
  /** in the air, how far above / below the anchor he may go (fractions of the view's height) before the camera follows */
  airUp: 0.26,
  airDown: 0.2,
  /** px the view looks ahead of him, and how fast that eases across when he turns (per second) */
  lookAhead: 90,
  lookRate: 2.2,
  /** a jump in his height bigger than this many views (a respawn, a checkpoint) moves the anchor at once */
  teleport: 1,
} as const;

export interface CamSubject {
  y: number;
  grounded: boolean;
  climbing?: boolean;
  hanging?: boolean;
  /** on a swinging vine: the bottom of the swing's arc (the vine's top plus his hold on it) */
  swingBottom?: number;
}

/** the height the camera keeps level with this frame, from last frame's */
export function camAnchor(prev: number, p: CamSubject, vh: number): number {
  if (!Number.isFinite(prev) || Math.abs(p.y - prev) > vh * CAM.teleport) return p.y;
  if (p.swingBottom !== undefined) return p.swingBottom;
  if (p.grounded || p.climbing || p.hanging) return p.y;
  const up = vh * CAM.airUp;
  const down = vh * CAM.airDown;
  if (p.y < prev - up) return p.y + up;
  if (p.y > prev + down) return p.y - down;
  return prev;
}

// ───── the re-pick ease (R-165.214, Matt 2026-11-13: getting on and off vines "not very smooth") ─────
//
// The anchor's rules pick a new height in ONE frame when he catches a vine (in the air it held the ground he left; on the vine it is
// him: 60-90 px up at once), lands after jumping off one (140 px down at once), or a hand step or vault puts his body somewhere new.
// The camera eases after its aim, but an aim that jumps starts it from rest to 14-28 css px a frame in one frame (measured on the real
// page, tools/inspect/camFeel.mjs, 1-4 both ways): the world lurches. Now the camera aims at an EASED subject: where his body and the
// anchor's pick move as they did last frame, it follows them exactly (a climb, a run and a fall frame the same as before); where they
// jump (the rule re-picked, or his body was put somewhere), the jump is taken up by an offset that a critically damped spring brings
// back to nothing, so the view starts from rest and comes in like any other move. Never past the band the air rules already allow
// (CAM.airUp / airDown of the view's height, a quarter of its width), so he never leaves the screen; a respawn or a placement cut
// (camAnchor's teleport) is followed at once.

export const REPICK = {
  /** the spring's rate (per second, critically damped): 8 settles a 90 px re-pick in about 0.6 s with a jerk of 2-3 css px */
  rate: 8,
  /** a change in his move from one frame to the next over this (world px) is a re-pick, not a move: a climb starts at about 7 px a
   *  frame, a run turns by under 2, gravity adds about 2; a grab, a hand step or a landing re-pick moves 17-140 */
  cut: 12,
  /** the widest the offset may grow across (fraction of the view's width) */
  across: 0.25,
  /** an offset that holds him higher on the screen leaves this much (px of world) between his head and the HUD band at the aim: the
   *  camera trails a climbing aim by 25-45 px, and standing, the HUD rule pulls the view at once (1-5 headless: a 27 px jerk without it) */
  hudRoom: 60,
} as const;

/** one axis of the eased subject */
export interface EaseAxis {
  /** the last raw value, and the move it is expected to keep making (his body's, held to him) */
  raw: number;
  d: number;
  /** the offset still to take up, and how fast it is changing (px/s) */
  off: number;
  v: number;
}
export interface Repick {
  x: EaseAxis;
  y: EaseAxis;
  /** what held the anchor last frame (swinging, standing / climbing / hanging, or in the air) */
  mode: string;
  /** his body's height last frame, and where the camera was left last frame (markCam): moved since by anything else, it was a cut */
  by: number;
  cx: number;
  cy: number;
}
const axis = (): EaseAxis => ({ raw: NaN, d: 0, off: 0, v: 0 });
export const newRepick = (): Repick => ({ x: axis(), y: axis(), mode: '', by: NaN, cx: NaN, cy: NaN });
/** a body jump bigger than this in one frame (px) is a respawn, a flag or a door, never a move (vineFeel.ts SETTLE_MAX's number) */
export const REPICK_TELEPORT = 96;

/** what holds the anchor: a change of it is always a re-pick */
export const anchorMode = (p: CamSubject): string => (p.swingBottom !== undefined ? 'swing' : p.grounded || p.climbing || p.hanging ? 'held' : 'air');

/** one axis: the value to aim at this frame for `raw`, taking up `jump` (px: the part of this frame's move that is a re-pick) into the
 *  offset, which is kept within [-lo, hi] (px of world) */
function easeAxis(a: EaseAxis, raw: number, dt: number, jump: number, cut: boolean, lo: number, hi: number): number {
  if (cut || !Number.isFinite(a.raw)) {
    Object.assign(a, { raw, d: 0, off: 0, v: 0 });
    return raw;
  }
  a.raw = raw;
  a.off -= jump;
  const w = REPICK.rate;
  a.v += (-w * w * a.off - 2 * w * a.v) * dt;
  a.off += a.v * dt;
  if (a.off < -lo || a.off > hi) {
    a.off = Math.max(-lo, Math.min(hi, a.off));
    a.v = 0;
  }
  return raw + a.off;
}

/** the part of a body's move `d` that is a snap, not a move: its change from last frame's move `d0` over REPICK.cut */
const snapPart = (d: number, d0: number): number => (Math.abs(d - d0) > REPICK.cut ? d - d0 : 0);

/**
 * The eased subject this frame: `x` his body's middle, `anchor` camAnchor's pick (this frame's), `p` what camAnchor was given, `prevAnchor`
 * the anchor it was given as last frame's, `camX/camY` the camera as this frame found it. A re-pick is the part of the aim's move that his
 * body's own move does not explain: the anchor jumping further than he moved (a catch, a landing, a swing caught or let go), or his body
 * put somewhere new while it holds (a hand step, a vault: its move changed by over REPICK.cut in a frame). A speed change is never one
 * (the air rule starting to follow a fall moves the anchor no further than he moved). A CUT is followed at once, never eased: a respawn
 * or stage start (prevAnchor NaN, or a jump of a view), a flag, door or teleport (his body moved over REPICK_TELEPORT px in a frame), or
 * the camera put somewhere by anything but updateCamera since last frame (markCam). `roomUp`: how far his head sits under the HUD band at
 * the framing (px of world; the engine's feet share of the view less HERO_HEAD and the band): an offset holding him higher stays
 * REPICK.hudRoom inside it, so the HUD rule never has to pull the view (where there is no room, the old one-frame move is kept).
 */
export function repick(s: Repick, x: number, anchor: number, prevAnchor: number, p: CamSubject, vw: number, vh: number, dt: number, camX: number, camY: number, roomUp = Infinity): { x: number; y: number } {
  const moved = Number.isFinite(s.cx) && (Math.abs(camX - s.cx) > 0.5 || Math.abs(camY - s.cy) > 0.5);
  const cut = moved || !Number.isFinite(prevAnchor) || Math.abs(p.y - prevAnchor) > vh * CAM.teleport || Math.abs(x - s.x.raw) > REPICK_TELEPORT || Math.abs(p.y - s.by) > REPICK_TELEPORT;
  const mode = anchorMode(p);
  const held = mode === 'held' && s.mode === 'held';
  s.mode = mode;
  // y: the anchor's move past his body's own this frame, or (held to him both frames) his body's snap
  const dBody = Number.isFinite(s.by) ? p.y - s.by : 0;
  s.by = p.y;
  const dRaw = Number.isFinite(s.y.raw) ? anchor - s.y.raw : 0;
  const snapY = held ? snapPart(dBody, s.y.d) : 0;
  const jumpY = held ? snapY : dRaw - Math.max(Math.min(0, dBody), Math.min(Math.max(0, dBody), dRaw));
  s.y.d = held && !snapY ? dBody : 0;
  // (the anchor above him by up to the air's "down" band puts him lower on the screen; below him by "up" puts him higher)
  const y = easeAxis(s.y, anchor, dt, jumpY, cut, vh * CAM.airDown, Math.max(0, Math.min(vh * CAM.airUp, roomUp - REPICK.hudRoom)));
  // x: his body's snap
  const dx = Number.isFinite(s.x.raw) ? x - s.x.raw : 0;
  const jumpX = snapPart(dx, s.x.d);
  if (!jumpX) s.x.d = dx;
  const xx = easeAxis(s.x, x, dt, jumpX, cut, vw * REPICK.across, vw * REPICK.across);
  return { x: xx, y };
}
/** where updateCamera left the camera this frame (repick's cut test) */
export function markCam(s: Repick, x: number, y: number): void {
  s.cx = x;
  s.cy = y;
}

/** the look-ahead this frame: easing toward `facing` x `look` (CAM.lookAhead, or less on a narrow upright phone: framing) */
export function camLook(prev: number, facing: number, dt: number, look: number = CAM.lookAhead): number {
  const want = (facing < 0 ? -1 : 1) * look;
  return prev + (want - prev) * Math.min(1, dt * CAM.lookRate);
}

// ───── the lead at a run, on a narrow view (QA, 2026-10-26: upright on a 320 x 782 phone a first-timer running right in 1-3 lost two
// hearts to snakes he never saw) ─────
//
// The camera eases after its aim (RUN.follow), so at a full run it trails about 34 px behind, and the view ahead of him shrinks by that
// much. Upright the view is only 340-440 px of world wide: on 1-3 at 320 x 782 a snake came on screen 0.70 s before it bit. Now, at a
// run, the view leads further, so it shows RUN.ahead px ahead of him (about 1.2 s of running), except that his middle never comes
// nearer the edge behind him than RUN.back of the view: on the narrowest phones that is what limits it (0.8 s or more on 320-400 px
// wide phones, cameraLead.test.ts). Sideways the plain view already shows far more than RUN.ahead, so nothing changes there (the lead
// is 0 for any view over about 515 px of world). The lead grows with his speed over a third of a second or so and fades as quickly
// as the camera catches him up (and the last few px over a couple of seconds), so a stop brings the view to rest, not past him and back.

export const RUN = {
  /** px of world the view shows ahead of him at a full run (his middle to the view's edge) */
  ahead: 340,
  /** the nearest his middle comes to the edge of the view behind him (fraction of its width) */
  back: 0.16,
  /** how fast the lead grows with his speed, and fades when he slows (per second) */
  rate: 3,
  drop: 15,
  /** and how fast the part of it past the camera's trail fades (runOffset) */
  settle: 0.8,
  /** the camera's own easing after its aim (engine.ts updateCamera, per second) */
  follow: 6.5,
} as const;

// ───── the framing by the screen's shape (QA, 2026-10-26) ─────
//
// Upright on a narrow phone (320 x 782, 390 x 844) the view is only 340-440 px of world wide, and the look-ahead put his middle only
// 48-81 css px from the edge behind him: a spider coming up behind him in 5-5 had its "!" and the "-1 HP" squeezed into the left edge.
// There his middle now stays FRAME.back of the view from the edge behind him standing or walking (the look-ahead is cut to fit), and
// FRAME.runBack at a full run, as long as the view ahead keeps FRAME.keepAhead (keepStand standing): on a 390 x 844 phone that is
// 28-30% behind him, where it was 20-23%; on a 320 x 782 one, whose view is only 368 px of world, the way ahead needs nearly all of it,
// so there it is 18-22% (it was 16-20%).
// Sideways on a squat screen (640 x 320, 782 x 288) the hearts row and the pills take a far bigger share of the height, and with his
// feet 55% down the bottom 45% was dirt, so ledges and pickups crowded up under the hearts. There his feet sit FRAME.shortFeetAt down
// the view instead: less dirt, more sky and path; the HUD band still keeps his head clear (HUD_BAND). A boss arena keeps its own
// floor framing (bossDefs floorAt), which already sits as low or lower.
// Every other screen keeps the plain framing.

export const FRAME = {
  /** where his middle sits across the plain view before the look-ahead, and his feet down it (fractions of the view) */
  across: 0.45,
  feetAt: 0.55,
  /** upright and narrower than this (css px): the margins behind him below */
  uprightMaxW: 600,
  /** the nearest his middle comes to the edge behind him there, standing or walking, and at a full run (fractions of the view's width) */
  back: 0.3,
  runBack: 0.28,
  /**
   * but the view ahead of his middle never drops under these (px of world), at a full run and standing: a snake ahead is on screen 0.8 s
   * before it bites (cameraLead.test.ts). On the
   * narrowest phones (a 320 x 782 view is only 368 px of world) the margin behind gives way first. (Standing, a little less: the run
   * lead adds the rest as he sets off, and a stop lets the view settle back only the difference, slowly)
   */
  keepAhead: 305,
  keepStand: 285,
  /** sideways and this short or shorter (css px): his feet this far down the view */
  shortMaxH: 340,
  shortFeetAt: 0.68,
} as const;

// ───── the climb camera (R-165.170 piece 3) ─────
//
// His feet sat 55% down the view on every stage (68% on a squat sideways screen). On a stage that travels UP that shows as much under
// him as over him, and what he needs is over him: the next storey, where the vine leads. Sideways the view is only 540 px of world
// tall: with his feet 55% down, 297 px over them, and the HUD's band over the top of that, the storey above (a turn up: 225 px or
// more, 281 where it lies over the one he is on) was hidden behind the hearts and the goal sign. Now, on a stage whose travel leads up
// (a stage laid as a TOWER, gen2/tower.ts towerLead: its travel's lead, -1), his feet sit CLIMB_VIEW.up down the view: sideways 432 px of world over his feet, 285 clear under the
// HUD band (cameraFollow.test.ts holds the px, both ways round); upright 782 px over them, two storeys and more.
// On a stage that leads DOWN his feet sit CLIMB_VIEW.down from the top, so the landing under him shows before he commits (D46: no
// blind drop); the engine's HUD rule still keeps his head under the band (engine.ts underHud), so sideways they come to rest lower
// than that share and about 290 px shows under them.
// It is the stage's travel, never where he happens to be on it: the framing does not move as he walks, hops or climbs, so nothing
// eases and nothing jiggles (the anchor's rules above are unchanged). A run (dy 0) keeps its framing exactly, and so does every
// shipped climb of the old generator and the way down (towerLead gives them 0): rising water, lava and mist come from under him
// there, and seeing less under his feet is a change each of those stages must be looked at for (R-165.170's report).

export const CLIMB_VIEW = {
  /** on a stage that leads up: how far down the view his feet sit (the rest is over him) */
  up: 0.8,
  /** on a stage that leads down: how far down the view his feet sit (the rest is under him) */
  down: 0.34,
} as const;

/**
 * How far down the view his feet sit on this stage: `base` (the screen's framing, Framing.feetAt) on a run; on a stage that leads up
 * never higher than CLIMB_VIEW.up; on one that leads down never lower than CLIMB_VIEW.down. `leadDy`: gen2/tower.ts towerLead.
 */
export function travelFeet(base: number, leadDy: number): number {
  return leadDy < 0 ? Math.max(base, CLIMB_VIEW.up) : leadDy > 0 ? Math.min(base, CLIMB_VIEW.down) : base;
}

/** the framing for one screen shape */
export interface Framing {
  /** the look-ahead (px of world) */
  look: number;
  /** the nearest his middle comes to the edge behind him at a full run (fraction of the view's width) */
  back: number;
  /** how far down the view his feet sit (fraction of its height) */
  feetAt: number;
}
type RunFrame = Pick<Framing, 'look' | 'back'>;

const PLAIN: Framing = { look: CAM.lookAhead, back: RUN.back, feetAt: FRAME.feetAt };

/** the framing on a screen `cssW` x `cssH` (css px) that shows a view `vw` px of world wide */
export function framing(cssW: number, cssH: number, vw: number): Framing {
  const upright = cssH > cssW && cssW < FRAME.uprightMaxW;
  const short = cssW > cssH && cssH <= FRAME.shortMaxH;
  if (!upright && !short) return PLAIN;
  return {
    look: upright ? Math.min(CAM.lookAhead, Math.max(vw * (FRAME.across - FRAME.back), FRAME.keepStand - (1 - FRAME.across) * vw)) : CAM.lookAhead,
    back: upright ? FRAME.runBack : RUN.back,
    feetAt: short ? FRAME.shortFeetAt : FRAME.feetAt,
  };
}

/** how far behind its aim the camera trails at a steady speed (px/s), easing at RUN.follow a frame at a time */
export const camLag = (speed: number, dt: number): number => speed * (1 / RUN.follow - dt);

/** the extra lead (px of world, on top of the look-ahead) a view `vw` wide takes at a full run: 0 when the plain view already shows
 *  enough. `f`: that view's look-ahead and the nearest he may come to the edge behind him (framing; by default CAM.lookAhead, RUN.back) */
export function runLead(vw: number, dt = 1 / 30, f: RunFrame = PLAIN): number {
  // where his middle sits across the view at a full run with no extra: 45% across less the look-ahead, plus the camera's trail
  const plain = vw * FRAME.across - f.look + camLag(PHYS.maxRun, dt);
  // (a margin behind him wider than RUN.back gives way on the narrowest views, so the view ahead never drops under FRAME.keepAhead)
  const want = Math.max(vw * RUN.back, Math.min(vw * f.back, vw - FRAME.keepAhead), vw - RUN.ahead);
  return Math.max(0, plain - want);
}

/** how much of the run lead to take this frame (0 to 1), easing toward his speed the way he faces (vx in px/s); `drop` is how fast it
 *  fades when he slows */
export function camRun(prev: number, vx: number, facing: number, dt: number, drop: number = RUN.drop): number {
  const want = Math.min(1, Math.max(0, (vx * (facing < 0 ? -1 : 1)) / PHYS.maxRun));
  return prev + (want - prev) * Math.min(1, dt * (want > prev ? RUN.rate : drop));
}

/**
 * The run lead this frame (px of world, the way he faces): the part that makes up for the camera's trail behind him fades as fast as
 * the trail does when he stops (`fast`, from camRun with RUN.drop), and the rest slowly (`slow`, with RUN.settle), so a stop brings
 * the view to rest and then lets it drift the last few px back over a couple of seconds instead of swinging it back at once.
 */
export function runOffset(vw: number, fast: number, slow: number, dt = 1 / 30, f: RunFrame = PLAIN): number {
  const lead = runLead(vw, dt, f);
  const trail = Math.min(lead, camLag(PHYS.maxRun, dt));
  return trail * fast + (lead - trail) * slow;
}

// ───── taken over (the lead, 12-23: "when Pokey rides a cart, upright, he sits at the right edge of the picture") ─────
//
// On a tea trolley's rail he stands still and is taken over a gap, and the view followed the way he FACED. Facing back, the look across a gap
// (AHEAD) held the bank he had left in the view for as long as it was in reach, and he rode at 87 to 93% of the way across a narrow view: a
// teapot tipping ahead of him was seen only as it already fell. Facing on, the look at rest (REST_LAND) opened the view to the far bank and
// set him at 11%. Now a thing that takes him over says so (types.ts Platform.over, set by the piece that moves it) and he sits
// RIDE_CAM.behind of the view from the side he comes from, the way over ahead of him; the view glides there as it sets off with him and back
// once he is off it. Everything else that moves him (a trolley going to and fro on a floor, a river's logs, a swaying ledge, a wheel) is as
// it was: those views never swing, and leading them would make them, at every turn.

export const RIDE_CAM = {
  /** how far across the view he sits, from the side he comes from */
  behind: 1 / 3,
  /** seconds the glide there and back takes (with the camera's own easing after its aim, at rest in about a second) */
  ease: 0.6,
  /** it has set off: it moves faster than this (px/s) */
  least: 20,
  /** in the air, this far past its side (px) he is off it */
  clear: 12,
  /** a landing this near its end, the way it goes, may still draw the view (px), and the part of it shown, from its near edge */
  hop: 200,
  into: 60,
} as const;
/** how far the view has gone over to that framing (0 to 1), and to which side (-1 to 1: taken left, taken right) */
export interface RideCam { k: number; side: number }
export const newRideCam = (): RideCam => ({ k: 0, side: 0 });
/** a frame of the glide: `side` the way he is taken, or null, off it */
export function rideStep(s: RideCam, side: number | null, dt: number): void {
  const step = dt / RIDE_CAM.ease, to = (v: number, want: number, by: number) => (v < want ? Math.min(want, v + by) : Math.max(want, v - by));
  // (from nowhere, it is on the side it is going to from the start)
  if (side !== null) s.side = s.k === 0 ? side : to(s.side, side, step);
  s.k = to(s.k, side === null ? 0 : 1, step);
}
/** the view's left side with him carried at `v` px/s, blended from where it would be (`x`) */
export function rideView(s: RideCam, x: number, px: number, v: number, vw: number, dt: number): number {
  if (s.k === 0) return x;
  const k = s.k * s.k * (3 - 2 * s.k), side = Math.sin((s.side * Math.PI) / 2);
  return x + (px - vw * (0.5 - side * (0.5 - RIDE_CAM.behind)) + camLag(v, dt) - x) * k;
}
/** a landing the look found while `on` takes him over, `dir`: its near part, if it lies ahead and close; else null */
export function rideLanding(land: Box | null, on: Ledge, dir: number, facing: number): Box | null {
  if (!land || facing * dir <= 0) return null;
  const near = dir > 0 ? land.x0 : land.x1;
  if ((near - (dir > 0 ? on.x + on.width : on.x)) * dir > RIDE_CAM.hop) return null;
  return dir > 0 ? { ...land, x1: Math.min(land.x1, near + RIDE_CAM.into) } : { ...land, x0: Math.max(land.x0, near - RIDE_CAM.into) };
}

/** a camera position snapped to whole device pixels (`scale`: device px per world px), so the world steps by one device pixel, not three */
export const snapCam = (v: number, scale: number): number => Math.round(v * scale) / scale;

// ───── the look across a gap (testers, 2026-10-25: "no next ledge is on screen", "the next vine is cut off at the edge") ─────
//
// Standing near the end of a ledge with a gap ahead, the view shifts just far enough to show the far side: the next ledge (or vine)
// across the gap, up or down, as well as Pokey. Pokey always wins: if both cannot fit, he stays in view and the landing is as near as
// it can be. Upright (about 440 x 790 of world) a 300 px gap and the vine past it fit; sideways everything a jump reaches does.

export const AHEAD = {
  /** how close to the end of his ledge (px, the way he faces) before the view looks across */
  near: 320,
  /** how far across, up and down a landing may be to be looked for (about the furthest a double jump or the leaf goes) */
  reach: 760,
  up: 340,
  down: 560,
  /** the part of the view the landing is kept in, clear of the HUD along the top (fractions of the view) */
  pad: { l: 0.02, r: 0.98, t: 0.2, b: 0.92 },
  /** and the part Pokey is kept in: he may go higher, between the HUD's corners, so a deep drop's landing fits under him */
  heroPad: { l: 0.02, r: 0.98, t: 0.17, b: 0.9 },
} as const;

/**
 * The band along the top of the screen the HUD covers (css px): the hearts, lives, Menu and score pills and the stage's progress card.
 * Measured 2026-10-26: they reach 106 px down sideways (844 x 390) and 128 px upright (400 x 720); a little room is added. Pokey's head
 * is kept under it in every stage: the look across or down a drop gives way first (Matt, 2026-10-26: in 4-7 the look down pushed him
 * half behind the Menu pill).
 */
export const HUD_BAND = { land: 112, port: 140 } as const;
/** how far his head is over his feet (px of world) */
export const HERO_HEAD = 104;
/** the lowest the view's top may sit (its largest y) for his head, feet at feetY, to stay under a HUD band `band` px of world tall */
export const underHud = (feetY: number, band: number): number => feetY - HERO_HEAD - band;

/** a ledge's top */
export interface Ledge {
  x: number;
  y: number;
  width: number;
  broken?: boolean;
}
export interface Climb {
  x: number;
  topY: number;
  bottomY: number;
  /** a liana's own swing (radians either side; physics.ts swingSetup sets it at stage start): a climb hangs still (none) */
  swingAmp?: number;
}
/** a box in the world the view should show */
export interface Box {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  /** upright, the box's foot stands this far down the view (0..1): over a drop, the way he goes has the screen and not the drop */
  foot?: number;
  /** what it shows is far off (FocusBox.far) */
  far?: true;
  /** the view may move in this far for it (stagePiece.types.ts FocusBox.close) */
  close?: number;
  /** this far under the screen's top, css px (FocusBox.band) */
  band?: number;
  still?: true | 'both';
  /** (with 'both') no flight moves it (FocusBox.holds) */
  holds?: true;
  /** the view may open this wide for it (stagePiece.types.ts FocusBox.wide) */
  wide?: number;
  /** how fast it opens and closes for it (FocusBox.rate) */
  rate?: number;
  /** this far up or down a frame at the most, for it (FocusBox.step) */
  step?: number;
  /** he may go down to the picture's very foot in it (FocusBox.low) */
  low?: true;
  /** sideways it may come nearer for it, too (FocusBox.near; ENG-W6HERD) */
  near?: true;
}

/** what to show of a landing at (x, y): the first of the ledge past it, and the space over it he comes down through. (Upright the
 *  view is only 440 wide: a 300 px gap, Pokey and this much of the far side are about all that fit) */
export const landingBox = (x: number, y: number, facing: number): Box =>
  facing >= 0 ? { x0: x - 20, x1: x + 40, y0: y - 80, y1: y + 4 } : { x0: x - 40, x1: x + 20, y0: y - 80, y1: y + 4 };
/**
 * AT REST ON THE EDGE (ENG-CAM39 job 17; DIRECT-42's 4-2 way-back stills, sideways: standing still at a door facing the gap, the far
 * landing was a sliver in the bottom corner, its 60 px lip (landingBox) all the view was asked to show). A player stops at an edge to look
 * before a leap: that is the moment he must SEE where he lands. Standing (or creeping, slower than `still` px/s) near an edge with a landing
 * across it, the view is asked for the near part of the landing he comes down on, `into` px of it from its near edge (a single jump at a
 * full run carries him ~220 px: jumpV 640, gravUp 1900, gravDown 2500, maxRun 285, physics.ts; 200 shows where one lands and the next step),
 * and the air over it he comes down through (`over`: his height, HERO_HEAD 104, and a little), and a little of its face (`under`). The
 * view eases there at the landing's own ease (engine.ts LAND_EASE) and back when he turns or walks on; Pokey always wins (showBoth).
 * Upright, where the narrow view cannot hold him and the landing, he and its first `frame` px are framed (restFrame): the view widens
 * for them as for a piece's frame (bossCamera.ts frameWide: eased, never past GIANT_FRAME.max).
 */
export const REST_LAND = {
  into: 200, over: 130, under: 40, still: 30, frame: 100,
  /** seconds he stands still (|vx| < `still`) on that ledge before the look starts: a short stop at the edge (land, then hop on) moves
   *  nothing, or the view would pump out and back on every hop (lead, job 17); leaving it eases back as before */
  dwell: 0.4,
} as const;
/** the landing's near part shown at rest: from its near edge at `a` (its far end `end`), facing `facing`, its top at y */
export function restLandingBox(a: number, end: number, y: number, facing: number): Box {
  const f = facing < 0 ? -1 : 1;
  const far = a + f * Math.min(REST_LAND.into, Math.abs(end - a));
  return { x0: Math.min(a - f * 20, far), x1: Math.max(a - f * 20, far), y0: y - REST_LAND.over, y1: y + REST_LAND.under };
}
/** upright, at rest on the edge: the box framed (engine.ts camFrame, widening the narrow view as a piece's frame does): him, and the
 *  landing's near part (REST_LAND.frame px of it from its near edge, out of the at-rest landing box `land`), facing `facing` */
export function restFrame(px: number, py: number, facing: number, land: Box): Box {
  const me = heroBox(px, py);
  const f = facing < 0 ? -1 : 1;
  const near = f > 0 ? { x0: land.x0, x1: Math.min(land.x1, land.x0 + REST_LAND.frame) } : { x0: Math.max(land.x0, land.x1 - REST_LAND.frame), x1: land.x1 };
  return { x0: Math.min(me.x0, near.x0), x1: Math.max(me.x1, near.x1), y0: Math.min(me.y0, land.y0), y1: Math.max(me.y1, land.y1) };
}
/** Pokey's own room (his feet at px, py) */
export const heroBox = (px: number, py: number): Box => ({ x0: px - 28, x1: px + 28, y0: py - 104, y1: py + 12 });

/**
 * The next landing past the end of the ledge he stands on, the way he faces: the nearest ledge or vine across the gap. null when he is
 * not near the end, or the ledge carries straight on (no gap).
 */
export function landingAhead(px: number, facing: number, ledge: Ledge, plats: readonly Ledge[], vines: readonly Climb[] = [], whole = false, rest = false): Box | null {
  const f = facing < 0 ? -1 : 1;
  const edge = f > 0 ? ledge.x + ledge.width : ledge.x;
  const toEdge = (edge - px) * f;
  if (toEdge > AHEAD.near || toEdge < -40) return null;
  let best: { x: number; y: number; score: number; under?: boolean; end?: number; sweep?: number } | null = null;
  for (const q of plats) {
    if (q === ledge || q.broken || q.width <= 0) continue;
    const dy = q.y - ledge.y;
    if (dy < -AHEAD.up || dy > AHEAD.down) continue;
    // the part of it past the edge
    const a = f > 0 ? Math.max(q.x, edge) : Math.min(q.x + q.width, edge);
    const b = f > 0 ? q.x + q.width : q.x;
    if ((b - a) * f <= 20) continue;
    const gap = (a - edge) * f;
    if (gap > AHEAD.reach) continue;
    // the ledge carries straight on: no gap to look across
    if (gap < 24 && Math.abs(dy) < 40) return null;
    const score = gap + Math.abs(dy) * 0.4;
    // (`under`: the floor of the drop itself, starting right at his edge, well below: 1-6's soft moss under its first liana)
    const under = gap < 24 && dy >= 40;
    // (on a swing, `whole`: the perch across the gap is where he is going, before the floor of the drop under him, however near that
    // floor scores: ENG-S5's upright still, the thorn hollow's floor under a chain's last liana out-scored its perch and the view never
    // led to it as he pressed)
    const better = !best || (whole ? (under ? best.under && score < best.score : best.under || score < best.score) : score < best.score);
    if (better) best = { x: a + f * 10, y: q.y, score, under, end: b };
  }
  for (const v of vines) {
    const gap = (v.x - edge) * f;
    if (gap < 10 || gap > AHEAD.reach || v.bottomY < ledge.y - AHEAD.up || v.topY > ledge.y + AHEAD.down) continue;
    // (where he would catch it: about his own height, on the part of it that hangs)
    const y = Math.max(v.topY + 40, Math.min(v.bottomY, ledge.y - 60));
    const score = gap + Math.abs(y - ledge.y) * 0.4;
    // a vine across the gap is the way over it, before the floor of the drop under it (which scored nearer: upright, the view showed
    // the moss below the gap and left the liana he was jumping for off screen, QA 2026-10-26)
    // (a liana that swings: how far its foot swings out, for `whole`)
    if (!best || best.under || score < best.score) best = { x: v.x, y: y + 60, score, ...(v.swingAmp ? { sweep: (v.bottomY - v.topY) * Math.sin(v.swingAmp) } : {}) };
  }
  if (!best) return null;
  // (a swing's landing, `whole`: the perch end to end, so he sees where it stops before he lets go: SWING_CAM; the next liana of a chain,
  // its whole swing out to its foot's far side, so he sees all of it coming as he presses: ENG-S5, gen2 chainRelease's SWING_SEEN)
  if (whole && best.sweep) return lianaBox(best.x, best.sweep, best.y, f);
  if (whole && best.end !== undefined && !best.under) return perchBox(best.x - f * 10, best.end, best.y, f);
  // (at rest on the edge, a ledge across the gap: its near part and the air over it, REST_LAND; the floor of the drop and a vine as before)
  if (rest && best.end !== undefined && !best.under) return restLandingBox(best.x - f * 10, best.end, best.y, f);
  return landingBox(best.x, best.y, f);
}

/**
 * The swing camera (R-165.225; Matt, 2026-11-14 2:02 AM ET, "shorter swings": every liana's landing fits upright). Upright a phone shows
 * only ~405-440 px of world, and a liana throws him 400 px and more past its anchor (1-6.md), so while he swings the view eases OUT, no
 * more than `out` (Pokey stays 1 / 1.3 = 77% of his usual size or more), and leads with the WHOLE perch the swing throws him onto
 * (perchBox, not landingBox's 60 px lip); it eases back in once he is down. Sideways (1168 px of world) it never widens.
 */
export const SWING_CAM = {
  /** the most the view widens while he swings, times the usual view (Matt: ~1.3x; Pokey at 77% of his size) */
  out: 1.3,
  /** per second: out from the catch (95% in ~0.67 s, before the first forward sweet spot, as LAND_EASE.rate) and back in once he is
   *  down (95% in ~1 s) */
  rateOut: 4.5,
  rateIn: 3,
  /** the most of a landing shown whole (px): a perch end to end; of a long bough or the ground, its first this much */
  perch: 300,
  /**
   * the narrowest usual upright view of the phones the gates use (px of world): 412 x 915 and 400 x 880 on a 900 px level (engine.ts
   * applyZoom: the level's height x 0.45). SWING_SEEN is figured on it, so a perch it passes is whole in view on every one of them
   */
  refVw: 405,
  /**
   * his DRAWN body on a swing, from his swing point (p.x) (px of world): the swing pose turns about his hands a body's length up the vine
   * and trails the swing (heroVine.ts drawVineHang), so through the forward sweep he is drawn up to 91 px behind it and 35 px ahead
   * (swingCam.test.ts measures it from the poses' own frames). The view keeps all of it, not just his 56 px collider (heroBox): the first
   * cap (471 px) let the forward sweep cut his head off at the back edge (ENG-S1's first still, 412 x 915)
   */
  body: { back: 91, ahead: 35 },
} as const;

/** Pokey's room on a swing, facing `facing` (his feet at px, py): his drawn swing pose (SWING_CAM.body), as tall as heroBox */
export function swingHeroBox(px: number, py: number, facing: number): Box {
  const B = SWING_CAM.body;
  return facing >= 0 ? { x0: px - B.back, x1: px + B.ahead, y0: py - 104, y1: py + 12 } : { x0: px - B.ahead, x1: px + B.back, y0: py - 104, y1: py + 12 };
}

/** the next liana of a chain (anchor at x, its foot swinging `sweep` px out either side; `y` about his height on it): its anchor's line and
 *  its swing's far side, the way he faces, and the space over where he catches it (ENG-S5) */
export function lianaBox(x: number, sweep: number, y: number, facing: number): Box {
  return facing >= 0 ? { x0: x - 20, x1: x + sweep, y0: y - 80, y1: y + 4 } : { x0: x - sweep, x1: x + 20, y0: y - 80, y1: y + 4 };
}

/** a swing's landing: the perch from its near end (`near`) to its far end (`far`), at most SWING_CAM.perch of it, and the space over it */
export function perchBox(near: number, far: number, y: number, facing: number): Box {
  const end = facing >= 0 ? Math.min(far, near + SWING_CAM.perch) : Math.max(far, near - SWING_CAM.perch);
  return facing >= 0 ? { x0: near - 10, x1: end, y0: y - 80, y1: y + 4 } : { x0: end, x1: near + 10, y0: y - 80, y1: y + 4 };
}

// ───── a piece's focus: a threat coming at him kept in view (ENG-S3, CAM-THREAT; 1-6.md "in view 1 s+ before it reaches his grip") ─────
//
// Sideways the view keeps his head just under the HUD band, so a vine snake's tell on the bough over his liana (the anchor is 300-400 px
// over his hands) was above the clear view: 0 of 6 tell frames seen (ENG-S2's shots). A piece now asks the view to keep a box in
// (PieceHost.focus: him, and the threat from where its tell shows down to his hands), every step it wants it. The view keeps the box
// between the HUD band and the view's foot, moved from its aim as little as does it; where the box is taller than that, HE stays whole and
// the side it reaches further from him shows as much as fits (his feet at the foot of the clear view, the rest over him). The view eases
// there like any aim, never more than the engine's CAM_RISE_STEP a frame, and back the same way. A piece asks FOCUS_CAM.lead s before its
// tell, so the tell is in view from its first frame. gen2's verdict (vineSnake.ts snakeViewFaults) refuses a lay whose snake is not in
// the clear view 1 s+ before it reaches his lowest hold on the shortest view the game frames.

/**
 * A swing over a hollow that hurts (gen2 pit 'hurt': World 1's thorn bed): the box the view keeps while he swings there, from his head
 * down past the hollow's floor by `HURT_SHOW` (the thorn bed stands on it), so the danger is in the view's lower part, him whole first
 * (the engine's focus, focusY). null when no hurt floor lies under him. ENG-S5, the lead's 11:38 check: sideways the swing view's foot
 * sat at the lip and no thorn showed under the chain.
 */
export const HURT_SHOW = 12;
export function hurtFocus(hurt: ReadonlyArray<{ x: number; y: number; width: number }>, px: number, py: number): Box | null {
  for (const f of hurt) if (px >= f.x && px <= f.x + f.width && f.y > py) return { x0: px - 40, x1: px + 40, y0: py - HERO_HEAD, y1: f.y + HURT_SHOW };
  return null;
}

export const FOCUS_CAM = {
  /** how long before a threat's tell a piece asks for the focus (s): the view moves up to ~200 px at CAM_RISE_STEP (11) a frame, then eases */
  lead: 1.2,
  /** how far inside the clear view's edges the focus aims the box (px of world): the eased view is there a few frames before its tail */
  pad: 8,
  /** the squattest sideways phone the framing names (css px tall: 782 x 288, FRAME.shortMaxH's case): gen2's view verdicts judge on it */
  shortest: 288,
} as const;

/** how tall the world is on a sideways screen (px): every phone sideways shows this much (engine.ts applyZoom, h / WORLD_VIEW_H) */
export const WORLD_VIEW_H = 540;
/** the zoom's bounds (screen px per world px) before the intro's dolly and a room's pull-back (engine.ts applyZoom) */
export const ZOOM_RANGE = { min: 0.5, max: 1.8 } as const;
/** how wide the world is on an upright screen (px), unless the level's height asks for more zoom (engine.ts applyZoom) */
export const PORTRAIT_VIEW_W = 440; // was 360: only ~270 units of warning ahead of the hero in portrait

/**
 * The zoom a screen `w` x `h` css px plays a level `levelH` tall at, before the intro's dolly, a boss's or a room's pull-back and the
 * swing's widening (engine.ts applyZoom calls this; the view verdicts call it too, so they judge the view the screen shows). Sideways
 * the world is WORLD_VIEW_H tall; upright PORTRAIT_VIEW_W wide; a stage may ask to show more (`wide`); never taller than the level.
 */
export function usualZoom(w: number, h: number, levelH: number, wide?: { port?: number; land?: number }): number {
  const base = h > w ? Math.max(w / (wide?.port ?? PORTRAIT_VIEW_W), h / levelH) : h / (wide?.land ?? WORLD_VIEW_H);
  return Math.max(ZOOM_RANGE.min, Math.min(ZOOM_RANGE.max, base));
}

/**
 * The phones the framing names (css px, w x h), for the view verdicts to judge on. Sideways the squattest is the worst on every level
 * (the world is WORLD_VIEW_H tall on all of them, so the shorter the screen the taller the HUD band in world px). Upright the band is
 * tallest on the narrowest (320 x 782) and the clear view shortest on 390 x 844, so all three are judged.
 */
export const VIEW_PHONES = {
  side: [[782, 288]],
  up: [[320, 782], [390, 844], [412, 915]],
} as const satisfies { side: ReadonlyArray<readonly [number, number]>; up: ReadonlyArray<readonly [number, number]> };

/**
 * A settled view on a level `levelH` tall (engine.ts applyZoom + updateCamera's clamp, for the view verdicts): its height `vh` and HUD
 * band `band` (world px), and the least (`lo`) and most (`hi`) its top may be. A normal stage never shows past its top; upright, a
 * swing's eased-out view (`widen` > 1, SWING_CAM) may show sky over a level shorter than the view, its foot kept at the level's foot.
 */
export function settledView(w: number, h: number, levelH: number, widen = 1): { vh: number; band: number; lo: number; hi: number } {
  const zoom = Math.max(usualZoom(w, h, levelH), h / levelH) / widen;
  const vh = h / zoom;
  const maxY = levelH - vh;
  const lo = widen > 1 ? Math.min(0, maxY) : 0;
  return { vh, band: (h > w ? HUD_BAND.port : HUD_BAND.land) / zoom, lo, hi: Math.max(lo, maxY) };
}

/** his body as the focus keeps it whole, feet at (px, py) */
export const focusHero = (px: number, py: number): Box => ({ x0: px - 30, x1: px + 30, y0: py - HERO_HEAD, y1: py + 12 });

/**
 * A WANTING ANIMAL (the want kit: one laid under a want not yet met, or the bat it hangs as; wantArt.ts wantBox) whose box is this near
 * him ACROSS (px, between his x and the box's nearer side) is framed with him by its HEIGHT (engine.ts stepWants -> the frame rule, as the
 * coming friend's: friendsPiece.ts). The reason for the number: it is the most a sideways phone shows ahead of him (he stands about 0.4
 * into its view, ~1170 of world wide: ~700 ahead), less the animal's own half-width, so an animal he can see is never cut by the HUD band
 * (DIRECT-39: 3-9's cub on its high ledge, ~460 ahead, under the meter), and one off the screen never moves the view.
 */
export const WANT_NEAR = 640;
/** is this box near him across (WANT_NEAR)? */
export const nearAcross = (px: number, b: Box): boolean => Math.max(b.x0 - px, px - b.x1, 0) <= WANT_NEAR;

/**
 * A SHELTER FROM FALLING ROCKS (ENG-CAM39 job 12, the lead's ruling (c) 12-14). A shelf over the floor he stands on, on a stage with a rock
 * drop near it, is an OVERHANG: the roof he waits under (direct/lay.ts Beat.rocks: a rock never falls under a shelf). Sideways the slab sat
 * partly behind the HUD band (4-1: "get under the ledge", and the ledge was not on the screen). The box the view frames (engine.ts, the
 * frame rule: under the band, widened as the frame rule widens, eased) while he is under one, or comes to one with a rock's column
 * between: the overhang's whole underside and its drawn lip (SHELTER.lip over the shelf's top) and all of him. null where there is none.
 *   `up`   a shelf counts as an overhang when its underside is over his head and at most this far over his feet (px): the highest a shelf
 *          stands over a floor and still shares a sideways view with him (a widened frame, at most GIANT_FRAME's cap). 4-1 lays them 240
 *          over his floor, the claw toy 300
 *   `lip`  the gorge lip's picture rises this far over the shelf's top (direct/lay.ts lips: 12 over it), and a little more
 */
export const SHELTER = { up: 360, lip: 16 } as const;
type ShelfLike = { x: number; y: number; width: number; height: number; broken?: boolean };
/** the overhang he is under or coming to (shelterFrame's rule), or null */
function shelterOf(plats: ReadonlyArray<ShelfLike>, rocks: ReadonlyArray<{ x: number }>, px: number, py: number, reach: number): { x0: number; x1: number; y: number; foot: number } | null {
  if (!rocks.length) return null;
  let best: { x0: number; x1: number; y: number; foot: number; d: number } | null = null;
  for (const q of plats) {
    if (q.broken) continue;
    const under = py - (q.y + q.height);
    if (under < HERO_HEAD || py - q.y > SHELTER.up) continue;
    const x0 = q.x, x1 = q.x + q.width;
    const d = Math.max(x0 - px, px - x1, 0);
    if (d > reach) continue;
    // (under it: a rock falls within the reach of it; coming to it: a rock's column lies between him and it)
    const ok = d === 0
      ? rocks.some((r) => Math.max(x0 - r.x, r.x - x1, 0) <= reach)
      : rocks.some((r) => (px < x0 ? r.x > px && r.x < x0 : r.x < px && r.x > x1));
    if (ok && (!best || d < best.d)) best = { x0, x1, y: q.y, foot: q.y + q.height, d };
  }
  return best;
}
export function shelterFrame(plats: ReadonlyArray<ShelfLike>, rocks: ReadonlyArray<{ x: number }>, px: number, py: number, reach: number): Box | null {
  const s = shelterOf(plats, rocks, px, py, reach);
  return s ? { x0: Math.min(s.x0, px - 30), x1: Math.max(s.x1, px + 30), y0: s.y - SHELTER.lip, y1: py + 12 } : null;
}
/**
 * The ROOF of that shelter alone (its drawn lip to its underside, across its span), for Dot's card to keep off (engine.ts guideView ->
 * GuideView.wants; job 12b). Not the camera's whole box: he is kept clear by her own rule for him, and the box down to his feet, on a
 * widened sideways view, left her card no clear spot at all (the claw toy at 844 x 390: it fell back onto the roof)
 */
export function shelterRoof(plats: ReadonlyArray<ShelfLike>, rocks: ReadonlyArray<{ x: number }>, px: number, py: number, reach: number): Box | null {
  const s = shelterOf(plats, rocks, px, py, reach);
  return s ? { x0: s.x0, x1: s.x1, y0: s.y - SHELTER.lip, y1: s.foot } : null;
}

/** the clear view sideways on a screen `cssH` px tall: its top (the HUD band) and its foot (where his feet are kept above), px of world */
export function sideClear(cssH: number): { top: number; foot: number } {
  const zoom = Math.max(ZOOM_RANGE.min, Math.min(ZOOM_RANGE.max, cssH / WORLD_VIEW_H));
  const vh = cssH / zoom;
  return { top: HUD_BAND.land / zoom, foot: vh * AHEAD.heroPad.b };
}

/**
 * Where the view's top sits (its y, world px) to keep a piece's focus `box` in the clear view of a view `vh` tall: under the HUD band
 * (`band`, world px) and over the foot his body is kept above (AHEAD.heroPad.b), moved from `ty` (the view's aim) as little as does it.
 * Where the box is taller than that, `hero` stays whole and the box shows as much as fits on the side it reaches further from him.
 */
export function focusY(ty: number, box: Box, hero: Box, vh: number, band: number): number {
  const foot = vh * AHEAD.heroPad.b;
  // (the highest top that still shows the box's foot, and the lowest that still shows its top under the HUD, FOCUS_CAM.pad inside)
  const lo = box.y1 + FOCUS_CAM.pad - foot;
  const hi = box.y0 - FOCUS_CAM.pad - band;
  if (lo <= hi) return Math.max(lo, Math.min(hi, ty));
  return hero.y0 - box.y0 >= box.y1 - hero.y1 ? hero.y1 - foot : hero.y0 - band;
}


/**
 * How far the view should widen now (1 = the usual view; the engine divides its zoom by it): upright, on a swing or flying off one, as
 * much as fits him (at the swing's anchor `anchorX`) and the whole of `land` across the clear part of a view `usualVw` wide, up to
 * SWING_CAM.out. Sideways, on the ground, or with no landing ahead: 1.
 */
export function swingWideTarget(upright: boolean, swinging: boolean, anchorX: number, land: Box | null, usualVw: number): number {
  if (!upright || !swinging || !land || usualVw <= 0) return 1;
  const reach = Math.max(Math.abs(land.x1 - anchorX), Math.abs(land.x0 - anchorX)) + 28;
  return Math.max(1, Math.min(SWING_CAM.out, reach / ((AHEAD.pad.r - AHEAD.heroPad.l) * usualVw)));
}

/** one step of the swing ease from `k` toward `target` (dt s): out at SWING_CAM.rateOut, back in at rateIn; it settles exactly on it */
export function swingWideEase(k: number, target: number, dt: number): number {
  const n = k + (target - k) * Math.min(1, dt * (target > k ? SWING_CAM.rateOut : SWING_CAM.rateIn));
  return Math.abs(target - n) < 0.002 ? target : n;
}

/**
 * The view's top-left that shows `land` as well as Pokey (feet at px, py), moved as little as it can be from (tx, ty), the view the
 * camera wanted anyway. Pokey's own room comes first.
 */
export function showBoth(tx: number, ty: number, px: number, py: number, land: Box, vw: number, vh: number, hero: Box = heroBox(px, py)): { x: number; y: number } {
  const P = AHEAD.pad, Q = AHEAD.heroPad;
  const fit = (t: number, l0: number, l1: number, lo: number, hi: number, a: number, b: number, hlo: number, hhi: number, size: number) => {
    // the landing inside the clear part of the view ...
    let v = Math.max(t, l1 - size * hi);
    v = Math.min(v, l0 - size * lo);
    // ... and Pokey, first
    v = Math.max(v, b - size * hhi);
    return Math.min(v, a - size * hlo);
  };
  const h = hero;
  return { x: fit(tx, land.x0, land.x1, P.l, P.r, h.x0, h.x1, Q.l, Q.r, vw), y: fit(ty, land.y0, land.y1, P.t, P.b, h.y0, h.y1, Q.t, Q.b, vh) };
}

/**
 * how far in from either side of the view his middle is always kept (px of world): his body and a little room. The camera's aim already
 * keeps him in view (showBoth's heroPad); this is for the eased camera, which trails the aim (QA v200, 5-4 upright at 320 x 782:
 * swinging back on a long silk line, he went out past the left edge while the camera caught up)
 */
export const HERO_KEEP = 44;
/**
 * R-165.669: how far past a tower's wall line the view may show (px of world). In a tower (a stage laid as one: its climb or way down,
 * gen2 tower; a hand-built climb is not one) he is held inside the
 * mode's side walls (stageModes.ts bounds: 20 px in from the level's sides), and the way-down trunk at a wall stands 44 px in (the rolls'
 * turns at a wall); clamped to the level's own sides, the view put him half off the screen at a wall (the lead's 3-1 preview, KIT-W3a-ak
 * sideways). 64 past the wall line: his drawn standing pose (about 36 each side of his middle, the stills) and the trunk's top (about 36
 * each side of it) clear the view's edge by 28 and 52, upright and sideways.
 */
export const WALL_SEE = 64;
/**
 * the camera x's range on a level `levelW` wide with a view `vw` wide: the level's own sides, [0, levelW - vw] (a view wider than the level
 * sits at 0); in a tower (`walls`: the mode's side walls) each side opens out to WALL_SEE past its wall line, and no further
 */
export function camXRange(levelW: number, vw: number, walls: { minX: number; maxX: number } | null): [number, number] {
  const hi = levelW - vw;
  if (!walls) return [0, Math.max(0, hi)];
  const lo = Math.min(0, walls.minX - WALL_SEE);
  return [lo, Math.max(lo, hi, walls.maxX + WALL_SEE - vw)];
}
/** a stage that is one room (GeneratedStage.room): this much of the wall at each side is seen with it (px), so that he, his back to it, is whole */
export const ROOM_SEE = 30;
/** a room with a way out at its right (ENG-W5D): once he is past `from`, on that floor, the view may go on with him, to `x1` */
export interface RoomOut { from: number; floor: number; x1: number }
/** ...and a way in at its left, on that floor: he comes from `x0`, and by the time he is at `to` the view is the room's (it closes over the `over` px before) */
export interface RoomIn { to: number; floor: number; x0: number; over: number }
/** ...and the camera's range there: never past that, and in its middle where the view is as wide */
export function roomXRange(room: { x0: number; x1: number; out?: RoomOut; in?: RoomIn }, vw: number, him?: { x: number; y: number }): [number, number] {
  const mid = (room.x0 + room.x1 - vw) / 2, lo = room.x0 - ROOM_SEE, hi = room.x1 + ROOM_SEE - vw, o = room.out;
  const [a0, b] = hi <= lo ? [mid, mid] : [lo, hi], i = room.in;
  const a = i && him && him.x < i.to && him.y > i.floor - 160 ? Math.min(a0, i.x0 + (a0 - i.x0) * Math.max(0, 1 - (i.to - him.x) / i.over)) : a0;
  return o && him && him.x > o.from && him.y <= o.floor + 1 ? [a, Math.max(b, o.x1 + ROOM_SEE - vw)] : [a, b];
}
/** the camera's left edge, moved just enough to keep his middle (at px) HERO_KEEP px inside a view `vw` wide (or centred, if narrower) */
export function keepHeroX(camX: number, px: number, vw: number): number {
  const keep = Math.min(HERO_KEEP, vw / 2);
  return Math.max(px + keep - vw, Math.min(px - keep, camX));
}

/**
 * THE FAR CAP, in one place (R-165.225): how far ahead of his middle, at the moment he presses to let go, the far end of a perch may lie
 * and still be whole in the view at the swing's full ease on the narrowest gate phone: him led to the back edge (ALL of his drawn swing
 * pose in, SWING_CAM.body, plus AHEAD.heroPad), the perch inside AHEAD.pad's clear part ahead. gen2 counts
 * a release press only if its perch's far end is within this of him (pipeline lianaRelease), so no liana it lays throws him at a perch
 * he cannot see whole. 414 px.
 */
export const SWING_SEEN = Math.floor(AHEAD.pad.r * SWING_CAM.out * SWING_CAM.refVw - Math.max(HERO_KEEP, SWING_CAM.body.back + AHEAD.heroPad.l * SWING_CAM.out * SWING_CAM.refVw));

// ───── the chase camera (1-8.md NEW 5; ENG-B5) ─────
//
// On a laid chase the threat comes from ahead as well as behind: a rolling nut or a bouncing fruit is set off when he comes within
// rolling.ts rollAhead of where it lands, and from its drop to reaching him at a full run is a second or more (1-8.md: "on an upright
// screen 1 s+ before it reaches him"). The plain framing shows about 305 px ahead of his middle (FRAME.keepAhead); a nut set off
// 370-440 px ahead would drop in off the screen's edge. So over a stage's chase span (its first crack, or the first hazard's set-off,
// to its last fork or hazard) the view leads: his middle sits `chaseBack` from the edge behind him, so the farthest set-off plus the
// hazard's own size shows ahead, never nearer that edge than CHASE_VIEW.backMin of the view, never farther than backMax. The span is
// the stage's data, so the framing holds across every fork and never pans back and forth. The chase's front need never be on
// screen (1-8.md): the ember at the trailing edge says how close it is.

export const CHASE_VIEW = {
  /** his middle from the edge behind him (share of the view's width): never nearer than this, never farther than that */
  backMin: 0.1,
  backMax: 0.3,
  /** the span starts this far before the first crack (px), so the view has eased over before the front sets off */
  leadIn: 400,
  /** past the farthest set-off, this much more shows (px): the hazard's own size and a sliver of ground beyond it */
  margin: 8,
} as const;

/**
 * The tip (1-8 NEW 8, ChaseStretch.tip; ENG-B6): the whole branch end falls behind him as he swings off it, in slow motion, the level's
 * signature. The chase lead keeps him 10-30% across, looking ahead (on the run in he must see the liana he jumps for), so upright the
 * fall was off the screen's left edge. Once he has left the tip, until he is `after` px past its end, the view leans BACK instead: his
 * middle `back` of the view's width across (the landing's own framing waits), so the tip and the branch before it are in view as it
 * breaks a moment later (pieces/chasePiece.ts TIP.delay); past that the landing's framing eases in for his let-go.
 */
export const TIP_VIEW = { after: 330, back: 0.86 } as const;

/** a stage's chase span and how far ahead the view must show over it (px of world, from his middle); null with no chase and no hazards.
 *  `tip`: where the tip ends, when the last stretch ends at one */
export function chaseSpan(st: { chase?: ChaseLay; rolling?: readonly RollSpec[] }): { x0: number; x1: number; ahead: number; tip?: number } | null {
  const ch = st.chase?.stretches ?? [];
  const rl = st.rolling ?? [];
  if (!ch.length && !rl.length) return null;
  const big = rl.reduce((m, s) => Math.max(m, rollRadius(s.kind)), 0);
  const ahead = Math.max(FRAME.keepAhead, rollAheadMax(rl) + big + CHASE_VIEW.margin);
  let x0 = Infinity, x1 = -Infinity;
  for (const s of ch) {
    x0 = Math.min(x0, s.start - CHASE_VIEW.leadIn);
    x1 = Math.max(x1, s.end);
  }
  for (const s of rl) {
    x0 = Math.min(x0, s.dropX - ahead - CHASE_VIEW.leadIn);
    x1 = Math.max(x1, s.dropX);
  }
  const last = ch[ch.length - 1];
  return last?.tip ? { x0, x1, ahead, tip: last.end } : { x0, x1, ahead };
}

/** where his middle sits across the view on the chase span (px of world from the view's left edge), for a view `vw` px of world wide */
export function chaseBack(vw: number, ahead: number): number {
  return Math.max(vw * CHASE_VIEW.backMin, Math.min(vw * CHASE_VIEW.backMax, vw - ahead));
}
