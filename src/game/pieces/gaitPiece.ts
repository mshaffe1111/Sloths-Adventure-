/**
 * pieces/gaitPiece — a stage's walking giants (gait.ts; GeneratedStage.gaits) on the piece hook. Each fixed step it reads him as
 * stillness reads him (stillness.ts `moving`: a walk, a climb, a creep along a root, anything in the air), steps every giant's script,
 * and turns what happened into the game:
 *   a footfall ... the beat its data names (footBeat.ts: threads swing on it, frogs hop on it; this piece is the beat's WRITER: it
 *                  resets it at its start, and on a respawn that puts its giant back to its stretch's start), a thud, a small shake
 *   a spared miss  a rumble and one more of the beat's flashes, nothing taken
 *   a stamp ...... he is set down on the last firm print he won that its hindmost foot has left behind (PieceHost.setBack: never a
 *                  heart); a falling foot, its shadow on its print first, puts him back the same way (never in a closing)
 *   a firm print . his respawn point from now on (PieceHost.respawnAt)
 *   the closing's last stamp: the wall piece it is pointed at breaks (Platform.broken), and stays broken
 *   NOSE TO NOSE (GaitClosing.nose): it comes to him wherever he is (gait.ts comeOn); its mark, the ring, is drawn under its head
 *                  while it stands over him (lit while his hold counts); its prints show as its feet lay them; a falling foot counts as
 *                  on any stretch only as it comes to him, and from its sniff on none treads him (ENG-33R); and from its setting off to
 *                  its sniff the view holds the floor behind him it comes by, then its head and him together
 *   ONE BODY (GaitDef.after): the stretches of one body are one giant on the screen: the stretch that has it now is the one drawn and
 *                  framed (`has`); a stretch still waiting for its body shows nothing, its body lies or stands where the one before left it
 *   THE DARK (GaitDef.fromDark, intoDark): one that comes out of the dark is not there until he comes to its stretch (`has` is false:
 *                  no body, no shadow, no frame, no foot), and its prints show only as its feet lay them; the piece tells its script
 *                  each step whether the whole of its drawn box (gaitDraw.ts gaitSpan) is outside the view, so it sets off from past
 *                  the view's edge and one that goes into the dark is gone the step it is out of sight. Nothing appears or goes in view
 *   IT KEEPS TO HIM, AND HEARS ONLY WHAT IT CAN SEE (gait.ts KEEP_IN): the piece tells every giant's script each step how much of its
 *                  drawn box is in the engine's own view (`unseen`, `shown`): wholly out of it, it hears nothing, and ahead of him on its
 *                  script it stands for him until he has it in view again
 *   THE SIGN NEAR HIM (gait.ts hushOf; gaitDraw.ts drawHush): over him, while he is on its stretch, whether it walks or listens
 *   THE RULE SAID AGAIN (GaitDef.remind; gait.ts REMIND): the guide says it after his 2nd put-back on a stretch, then every 3rd more
 * It never hurts him (no `hurts`): it is no hunter. Drawn by gaitDraw.ts. No stage id, world number, seed or x.
 */
import type { GeneratedStage } from '../stageGenerator.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { FOOT_HALF, GAIT_REST, HERO_DRAWN, along, behindOf, atNose, hushOf, markOf, remindsOn, stretchLen, bodyAfter, bodyBefore, darkOf, footOfStart, gaitX, lying, newGait, noseRoom, printsOf, respawnGait, setOf, stepGait, strideNow, tallOf, travelOf, usedPrints, walking, type GaitDef, type GaitEvent, type GaitHero, type GaitLink, type GaitPrint, type GaitSet, type GaitState } from '../gait.ts';
import { claimFootBeat, resetFootBeat, type FootBeat } from '../footBeat.ts';
import { STILLNESS, moving, type StillBody } from '../stillness.ts';
import { drawFootShadow, drawGait, drawHush, drawMark, drawPrint, drawWall, FEET, footOffset, footStart, gaitSpan, hindOf, newLook, noseHead, type GaitLook } from '../gaitDraw.ts';
import { sound } from '../audio.ts';
import { PHYS } from '../physics.ts';

/** how hard each thing shakes the view (0..1 of the camera's trauma) */
const SHAKE = { step: 0.06, spared: 0.18, stamp: 0.5, wall: 0.7 } as const;
/** a footfall is heard and felt within this many px of the view's edge */
const NEAR = 500;
/** s from the stamp's landing to his put-back: the stamp is SEEN to land (the foot down, the dust, the shake) before the view closes on
 *  him and opens at the print. (Put back on the stamp's own frame, the put-back's closing iris hid the stamp itself: the still at
 *  stamp + 0.07 s was a black screen) */
export const KNOCK_S = 0.3;

/** one giant running on the stage */
export interface GaitRun {
  def: GaitDef;
  /** the beat it writes (footBeat.ts, by its def's name: the giants of one creature share one) */
  beat: FootBeat;
  set: GaitSet;
  s: GaitState;
  prints: GaitPrint[];
  /** how tall it stands (px: gait.ts tallOf), and how far behind the lead print its hind feet land (gaitDraw.ts hindOf) */
  tall: number;
  hind: number;
  /** where each of its four feet stands (world x; gaitDraw.ts FEET) */
  feet: number[];
  /** its pose on the frame being drawn (gaitDraw.ts gaitLook writes it) */
  look: GaitLook;
  /** game time its last stamp landed, and its last spared miss (-Infinity: none): the drawer's dust and flash */
  stampAt: number;
  sparedAt: number;
  /** every print its feet land on (gait.ts usedPrints, world x), and those of the trail it walked in by: the marks on the floor */
  used: number[];
  /** the last firm print he has won that is BEHIND its hindmost foot (an index into `prints`; -1: none yet): a print it has left, where
   *  no foot comes down again. His respawn point, and where a stamp or a foot puts him back */
  safe: number;
  /** where its lead stood at its last footfall (a foot that gained no ground stays on its own print) */
  lead: number;
  /** times a foot came down on him (the tests and the recorder) */
  trod: number;
  /** a stamp's put-back still to come: when, and the print (null: none) */
  knock: { at: number; to: GaitPrint } | null;
  /** the wall piece its closing breaks, where the stage laid it (the drawer's stand-in: standing, then broken); null: no closing */
  wall: { x: number; y: number; w: number; h: number } | null;
  /** ONE BODY: the foot that lifts first on this stretch (gait.ts footOfStart), the stretch whose body it takes over and the one
   *  that takes over its own (null: none), and what its script is told of them */
  first: number;
  prev: GaitRun | null;
  next: GaitRun | null;
  link: GaitLink;
  /** THE FOLLOW VIEW: how far the view has turned toward it (0 not at all .. 1 all the way; it goes up while he follows it on an
   *  upright screen and down when he does not, FOLLOW_EASE s each way: the view never lurches as he steps in behind it or out) */
  follow: number;
  /** THE DARK: this body comes out of the dark (its first stretch says so) or this stretch goes into it: its prints show only as its
   *  feet lay them, and its script is told each step what the view shows of it */
  dark: boolean;
  /** his put-backs on this stretch (a stamp's, a falling foot's): the rule is said again on the 2nd, then every 3rd more (REMIND) */
  putBacks: number;
}

/** does this stretch have the body now? One body, one giant on the screen: a stretch waiting for the body of the one before it has
 *  none yet, and one whose next stretch has set off has handed it on */
/** (OUT OF THE DARK: one that has not come yet has no body at all) */
export const has = (r: Pick<GaitRun, 's' | 'prev' | 'next'> & { def?: Pick<GaitDef, 'fromDark'> }): boolean => r.s.phase !== 'gone' && !(r.prev && r.s.phase === 'wait') && !(r.next && r.next.s.phase !== 'wait') && !(r.def?.fromDark && r.s.phase === 'wait');

/** where its hindmost foot stands (world x: the rearmost of its four, the way it walks). Every print behind it is one it has left */
export const rearmost = (r: Pick<GaitRun, 'feet' | 'def'>): number => (r.def.dir > 0 ? Math.min(r.feet[0], r.feet[1], r.feet[2], r.feet[3]) : Math.max(r.feet[0], r.feet[1], r.feet[2], r.feet[3]));

/** INTO THE DARK: once the dark has closed this far over it (gait.ts darkOf), its feet tread no one (its path's end footfall still does) */
const DIM_TREAD = 0.05;
/** where its hindmost foot will stand once the foot that is next to lift (or is in the air now) is down a stride on (world x) */
export function rearNext(r: Pick<GaitRun, 'feet' | 'def' | 's' | 'hind'>): number {
  const d = r.def.dir, i = r.s.foot % FEET.length, nx = gaitX(r.def, r.s) + d * (r.s.pace ?? r.def.stride) + footOffset(r.def, i, r.hind);
  let rear = d * Infinity;
  for (let k = 0; k < FEET.length; k++) { const x = k === i ? nx : r.feet[k]; if ((x - rear) * d < 0) rear = x; }
  return rear;
}

/** THE DARK: he was SET DOWN somewhere when he moves this far in one step (px: four times what a fall at its fastest covers in a
 *  step), and one that comes out of the dark then waits this long for the view to cut to him (s) */
const PLACED_PX = 120, PLACED_S = 0.25;

/** the foot in the air: the print it will land on (world x), how long until it lands (s), and its sole's half width (px) */
export interface GaitLanding { x: number; left: number; half: number }
/** the view frames it while he is within this of it, end to end (px) */
const FRAME_NEAR = 520;
/** how far past a sole's edge his MIDDLE may be and still be under it (px): the foot must come down on his body, not brush his arm */
export const HERO_CORE = 10;

/** NOSE TO NOSE: as it comes from behind him the view holds this much floor behind him (a share of how tall it stands), so its head
 *  is seen to arrive; at its stand the view holds its head and him */
export const NOSE_BACK = 0.6;

/** THE FOLLOW VIEW: the place its next hind foot comes down is never more than this many strides ahead of its hips (a hind foot
 *  lands a stride past where the last one did; its hips ride a stride and a half behind that) */
export const FOLLOW_PRINT = 2.5;
/** and the view holds this much floor behind its hindmost foot for the follower (px: 2.9 of his height): a pace behind that foot,
 *  and the two strides he falls back by each time it walks on before he does. Held whether he is close up or hanging back, so the
 *  view does not breathe in and out as the gap between them opens and closes */
export const FOLLOW_ROOM = 2.9 * HERO_DRAWN;
/** how much floor the follow view holds, from behind the follower to the far edge (px) */
export const followSpan = (r: Pick<GaitRun, 'def' | 'tall'>): number => 3 * r.def.stride + 1.9 * FOOT_HALF * r.tall + FOLLOW_ROOM;
/** s the follow view takes to turn toward it, and back */
export const FOLLOW_EASE = 0.9;
/**
 * the far edge of what a FOLLOWER must see (world x, the way it walks): the place its next hind foot comes down, that print's shadow
 * whole. Between him and it are its hind legs and its rump. It rides with its hips, at the giant's own steady pace: it never jumps
 * as a foot lands, so a view that holds it never pumps
 */
export function followEdge(r: Pick<GaitRun, 'def' | 'set' | 's' | 'hind' | 'tall'>): number {
  const d = r.def.dir, u = walking(r.s) ? Math.min(1, Math.max(0, r.s.t / r.set.stepS)) : 0;
  const hip = gaitX(r.def, r.s) + d * (strideNow(r.def, r.set, r.s) * u - 1.5 * r.def.stride) - d * r.hind;
  return hip + d * (FOLLOW_PRINT * r.def.stride + 1.9 * FOOT_HALF * r.tall);
}

export class GaitPiece implements StagePiece {
  readonly kind = 'gait';
  // (its body stands behind him; its legs are drawn over him: gaitDraw.ts)
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  readonly runs: GaitRun[];
  /** every stamp that set him back: when, which giant, from where to where (the tests and the recorder) */
  readonly knocks: Array<{ t: number; id: number; from: number; to: GaitPrint }> = [];
  private readonly hero: GaitHero = { x: 0, y: 0, grounded: false, airborne: false, moving: false };
  private readonly body: StillBody = { vx: 0, vy: 0, grounded: false, holding: false, hanging: false };
  private readonly out: GaitEvent[] = [];
  /** the length of the liana he swings on, the step before (its change is his climb: the swing itself is the vine moving, not him) */
  private lenWas = NaN;
  /** the beats its giants write, each once */
  private readonly beats: FootBeat[] = [];
  /** (`stage`: the object the beats are kept by, footBeat.ts: the stage the piece runs on) */
  constructor(defs: readonly GaitDef[], private readonly easy: boolean, stage: object, platforms: ReadonlyArray<{ id: number; x: number; y: number; width: number; height: number }> = []) {
    this.runs = defs.map((def) => {
      // (claimed once a name, as the one writer 'gait': a beat another writer holds throws here, footBeat.ts)
      const beat = claimFootBeat(stage, def.beat, 'gait');
      if (!this.beats.includes(beat)) { this.beats.push(beat); resetFootBeat(beat); }
      // (ONE BODY: a stretch after another starts in the stance that one's walk left, its next foot first, and its marks go on from
      //  there: the floor behind it is the stretch before's to mark)
      const first = footOfStart(defs, def), follows = !!bodyBefore(defs, def);
      const s = newGait(def, easy, first), tall = tallOf(def), hind = hindOf(def, tall);
      const wp = def.closing ? platforms.find((q) => q.id === def.closing!.wall) : undefined;
      // (OUT OF THE DARK, this stretch or the first its body walked: no print lies on the floor before its foot has laid it: `used`
      //  fills as it walks, `lay`. NOSE TO NOSE too: it comes to him wherever he is, so its line is where its feet come down)
      let head = def;
      for (let p = bodyBefore(defs, head), n = 0; p && n < defs.length; p = bodyBefore(defs, head), n++) head = p;
      return { def, beat, set: setOf(def, easy), s, prints: printsOf(def), tall, hind, feet: FEET.map((_, i) => footStart(def, i, hind, first)), look: newLook(), stampAt: -Infinity, sparedAt: -Infinity, trod: 0, safe: -1, lead: def.x, used: head.fromDark || def.closing?.nose ? [] : usedPrints(def, follows ? 0 : hind + (4 + (def.trail ?? 0)) * def.stride, def.closing ? def.closing.steps + def.closing.out : 0), knock: null, wall: wp ? { x: wp.x, y: wp.y, w: wp.width, h: wp.height } : null, first, prev: null, next: null, link: {}, follow: 0, dark: !!(head.fromDark || def.intoDark || def.closing?.nose), putBacks: 0 };
    });
    for (const r of this.runs) {
      const p = bodyBefore(defs, r.def), n = bodyAfter(defs, r.def);
      r.prev = p ? this.runs[defs.indexOf(p)] : null;
      r.next = n ? this.runs[defs.indexOf(n)] : null;
      if (r.prev) r.link.prev = r.prev.s;
      if (r.next) r.link.next = true;
    }
  }

  private readonly landed: GaitLanding = { x: 0, left: 0, half: 0 };
  private readonly box = { x0: 0, x1: 0, y0: 0, y1: 0 };
  private readonly span = { x0: 0, x1: 0 };
  /** where he was the step before, and the game time he was last SET DOWN somewhere (he moved further in a step than any run, fall
   *  or swing takes him: a put-back, a respawn): one that comes out of the dark waits PLACED_S for the view to cut to him */
  private xWas = NaN;
  private placedAt = -Infinity;
  /**
   * THE DARK, told to a giant's script before its step (gait.ts GaitLink; only one that comes out of the dark or goes into it): is
   * the whole of its drawn box outside the view; and for one still to come, is another body of its beat about, and how far back
   * along its own line it must set off from for its box to be past the view's edge it walks in by (a whole number of four strides:
   * its feet keep to the one line of prints, and stand at its `x` exactly as they would have)
   */
  private tellView(r: GaitRun, host: PieceHost): void {
    // (the view's width is world px as the engine hands it: engine.ts pieceHost reads camera.viewportWidth, the canvas over the zoom)
    const v = host.view, left = v.x, right = v.x + v.w, S = gaitSpan(r.def, r.tall, r.hind, gaitX(r.def, r.s), this.span), k = r.link;
    k.unseen = S.x1 < left || S.x0 > right;
    // (IT KEEPS TO HIM, every giant: how much of its BODY is in his view, from its hindmost foot to its head's reach: its drawn box
    //  is padded well past both (gaitSpan, for the dark), and 74 px of that padding in view showed him nothing of it on the stills)
    const rear = rearmost(r), head = gaitX(r.def, r.s) + r.def.dir * 0.8 * r.tall;
    k.shown = Math.max(0, Math.min(Math.max(rear, head), right) - Math.max(Math.min(rear, head), left));
    // (NOSE TO NOSE, it keeps up with him unseen, gait.ts keepUp: how far on its whole box could stand and still be out of the view)
    if (r.def.closing?.nose) k.ahead = r.def.dir > 0 ? left - S.x1 - 1 : S.x0 - right - 1;
    if (!r.def.fromDark || r.s.phase !== 'wait') return;
    // (and it does not come while the view is not yet HIS: he was just set down somewhere, a put-back or a respawn, and the view
    //  cuts to him after the step. It comes a moment later, from past the edge of the view he is then in)
    k.held = host.player.x < left || host.player.x > right || host.t - this.placedAt < PLACED_S;
    for (const q of this.runs) if (q !== r && q.beat === r.beat && q.s.phase !== 'wait' && has(q)) k.held = true;
    const need = k.unseen ? 0 : r.def.dir > 0 ? S.x1 - left : right - S.x0;
    k.back = need > 0 ? 4 * Math.ceil((need + 1) / (4 * r.def.stride)) * r.def.stride : 0;
  }
  /** a foot of one that came out of the dark, or walks on into it, is down at `x`: its print is on the floor from now (the place as
   *  gait.ts usedPrints writes it, so the firm print he holds still lights) */
  private lay(r: GaitRun, x: number): void {
    // (NOSE TO NOSE: its line is where its stand over him set it, gait.ts comeOn: the print is where the foot came down)
    const px = r.def.closing?.nose ? Math.round(x) : r.def.x + r.def.dir * Math.round(((x - r.def.x) * r.def.dir) / r.def.stride) * r.def.stride;
    if (!r.used.includes(px)) r.used.push(px);
  }
  /** the foot `r` has in the air now, or null when all four are down (one record, written in place: read it before the next ask) */
  landing(r: GaitRun): GaitLanding | null {
    // (a still step, gait.ts GaitState.still: no foot is in the air, walking() says)
    if (!walking(r.s)) return null;
    const i = r.s.foot % FEET.length, L = this.landed, stride = strideNow(r.def, r.set, r.s);
    // (a foot taking no stride, a half-step's or one marking time, comes down on its own print)
    L.x = stride > 0 ? gaitX(r.def, r.s) + r.def.dir * stride + footOffset(r.def, i, r.hind) : r.feet[i];
    L.left = Math.max(0, r.set.stepS - r.s.t);
    L.half = FOOT_HALF * r.tall;
    return L;
  }

  /**
   * THE SIGN NEAR HIM (gait.ts hushOf): how strongly it shows now (0..1), and from which giant, for the drawer and an honest bot: the
   * giant whose stretch he is on that has the body (the first, where two would), 0 off every stretch. Read from what is drawn
   */
  hush(x: number): { n: number; r: GaitRun | null } {
    for (const r of this.runs) {
      if (!has(r) || r.s.phase === 'wait') continue;
      const a = along(r.def, x);
      if (a < 0 || a > stretchLen(r.def)) continue;
      return { n: hushOf(r.def, r.set, r.s, r.link, x), r };
    }
    return { n: 0, r: null };
  }

  /** him, as stillness reads him (the same read the stage's cast gets, engine.ts stepCast) */
  private read(host: PieceHost, dt: number): GaitHero {
    const p = host.player, b = this.body, h = this.hero;
    const len = p.isVineSwinging ? p.swingLength ?? 0 : NaN;
    b.vx = p.vx;
    b.vy = p.isVineSwinging ? (Number.isFinite(this.lenWas) ? (len - this.lenWas) / Math.max(dt, 1e-3) : 0) : p.vy;
    this.lenWas = len;
    b.grounded = p.grounded;
    b.holding = !!(p.climbing || p.isVineSwinging || p.hanging);
    b.hanging = !!p.hanging;
    h.x = p.x;
    h.y = p.y;
    h.grounded = p.grounded;
    h.airborne = !p.grounded && !b.holding;
    h.moving = moving(b, STILLNESS[this.easy ? 'easy' : 'normal']);
    return h;
  }

  private near(x: number, host: PieceHost): boolean {
    const v = host.view;
    return x > v.x - NEAR && x < v.x + v.w / v.zoom + NEAR;
  }

  step(dt: number, host: PieceHost) {
    const h = this.read(host, dt);
    if (Math.abs(h.x - this.xWas) > PLACED_PX) this.placedAt = host.t;
    const xWas = this.xWas;
    this.xWas = h.x;
    // (each beat's standing read is written again below, from the one giant of its name whose stretch he is on)
    for (const b of this.beats) { b.walking = false; b.next = Infinity; b.every = 0; }
    for (const r of this.runs) {
      const F = r.beat;
      this.tellView(r, host);
      // (NOSE TO NOSE, it keeps to its follower, gait.ts NOSE_KEEP: its script is told how far behind its hindmost foot he will be
      //  once the step it is about to take is down)
      if (r.def.closing?.nose) r.link.behind = (rearNext(r) - h.x) * r.def.dir;
      // (A FOOT THAT GAINS NO GROUND NEVER COMES DOWN ON HIM, AND NEVER WAITS FOR HIM, gait.ts GaitLink.under and .nearing, of the foot
      //  that is next to lift or is in the air (gait.ts reads them only where that foot comes down on its own print): is he within its
      //  reach of that foot's print, on its floor; and is he, or could he be at his top speed (PHYS.maxRun, on the ground and in the air
      //  alike), within its reach of it before a step's time is out (and two frames' slack), at any height)
      const reach = FOOT_HALF * r.tall + HERO_CORE + 2, off = Math.abs(host.player.x - r.feet[r.s.foot % FEET.length]);
      r.link.under = off <= reach && Math.abs(host.player.y - r.def.y) <= 40;
      r.link.nearing = off <= reach + PHYS.maxRun * (r.set.stepS + 2 * dt);
      // (ONE WHO OBEYS IS NEVER TROD, gait.ts GaitLink.lands: the print the foot in the air comes down on a whole stride on, and the
      //  tread's own reach (the footfall below))
      const lands = gaitX(r.def, r.s) + r.def.dir * r.def.stride + footOffset(r.def, r.s.foot % FEET.length, r.hind);
      //  (in its reach now, or walking toward it fast enough to be in its reach before the foot in the air is down)
      const tread = FOOT_HALF * r.tall + HERO_CORE, gapX = Math.abs(host.player.x - lands), toward = Math.sign(lands - host.player.x) * host.player.vx;
      r.link.lands = Math.abs(host.player.y - r.def.y) <= 40 && (gapX <= tread || (toward > 5 && (gapX - tread) / toward < r.set.stepS - r.s.t + dt));
      stepGait(r.def, r.set, r.s, h, dt, r.prints, this.out, r.link);
      for (const ev of this.out) {
        switch (ev.kind) {
          case 'start':
            // (OUT OF THE DARK: it sets off in its stance from where its script put it, past the view's edge)
            if (r.def.fromDark) {
              for (let i = 0; i < FEET.length; i++) r.feet[i] = footStart(r.def, i, r.hind, r.first) + r.def.dir * r.s.moved;
              r.lead = gaitX(r.def, r.s);
            }
            break;
          case 'catch':
            // (NOSE TO NOSE, unseen: it has kept up with him, every foot with it)
            for (let i = 0; i < FEET.length; i++) r.feet[i] += r.def.dir * ev.by;
            r.lead += r.def.dir * ev.by;
            break;
          case 'footfall': {
            F.steps += 1;
            F.at = host.t;
            F.weight = ev.weight;
            if (!ev.step) { F.x = ev.x; break; }
            // (the foot that was in the air is down on its print: FEET's order, one a footfall)
            const i = (ev.weight === 0.5 ? r.s.foot : r.s.foot - 1) % FEET.length;
            // (a foot that gained no ground, a half-step's or one marking time, came down on its own print)
            if (ev.x !== r.lead) r.feet[i] = ev.x + footOffset(r.def, i, r.hind);
            r.lead = ev.x;
            if (r.dark) this.lay(r, r.feet[i]);
            // (THE FALLING FOOT: its shadow showed on this print; under it as it lands, his feet on its floor, he is knocked back to
            //  the last firm print the foot is not on. Never a heart)
            //  (not in its closing: nothing is taken at the end of the story. NOSE TO NOSE: he is ahead of it and it walks on over
            //  him, so a foot counts as on any stretch; at the mark none comes within its reach of him)
            const p = host.player, reach = FOOT_HALF * r.tall + HERO_CORE;
            //  (nor once the dark has begun to close over it: a foot whose shadow is fading treads no one)
            const dim = darkOf(r.def, r.set, r.s);
            // (NOSE TO NOSE: its feet tread him only as it comes to him. From its sniff on, its walk on over him and out, its stamp too,
            //  they tread no one, as any closing's walk off: the rule is "when it walks, we walk", and a new player who walked as it
            //  walked on over him was put back for it, 92 times in 320 runs: the lead's ruling, ENG-33R)
            if (!r.knock && (!r.def.closing || (r.def.closing.nose && r.s.phase === 'walk')) && dim < DIM_TREAD && Math.abs(p.x - r.feet[i]) <= reach && Math.abs(p.y - r.def.y) <= 40) {
              r.knock = { at: host.t + KNOCK_S, to: r.safe >= 0 ? r.prints[r.safe] : r.s.entry };
              r.trod += 1;
            }
            F.x = r.feet[i];
            // (INTO THE DARK: its footfalls fade with it, the thud and the shake)
            if (ev.weight < 2 && this.near(ev.x, host)) { sound.playLand((ev.weight < 1 ? 0.5 : 0.9) * (1 - dim)); host.shake(SHAKE.step * (1 - dim)); }
            break;
          }
          case 'spared':
            F.flashes += 1;
            r.sparedAt = host.t;
            sound.playKnock();
            host.shake(SHAKE.spared);
            break;
          case 'stamp':
            r.stampAt = host.t;
            r.knock = { at: host.t + KNOCK_S, to: r.safe >= 0 ? r.prints[r.safe] : r.s.entry };
            sound.playBossSlam();
            host.shake(SHAKE.stamp);
            break;
          case 'print':
            // (won; it is his respawn point only once it is behind its hindmost foot: below)
            break;
          case 'break': {
            r.stampAt = host.t;
            const wall = host.platforms.find((q) => q.id === ev.wall);
            if (wall) wall.broken = true;
            sound.playBossSlam();
            sound.playCrumble();
            host.shake(SHAKE.wall);
            break;
          }
        }
      }
      // (a firm print he has won that its hindmost foot has left behind: no foot comes down there again. From now it is where he is put
      //  back, and his respawn point)
      const rear = rearmost(r);
      while (r.safe < r.s.last && (r.prints[r.safe + 1].x - rear) * r.def.dir < -(FOOT_HALF * r.tall + HERO_CORE)) {
        r.safe += 1;
        host.respawnAt(r.prints[r.safe].x, r.prints[r.safe].y);
      }
      this.keepBehind(r, host, xWas, dt);
      // (THE FRAME: while he is on its stretch and it is near, the view holds its whole height under the HUD; on its look-back, its
      //  tell and its closing's stand and sniff, its head as well as him: the camera eases out to show what it is doing)
      const ph = r.s.phase;
      // (waiting and resting too: wherever it stands near him, its back is never left under the HUD. Lying down it is lower, and the
      //  view comes back in as it settles)
      if (has(r)) {
        const p = host.player, d = r.def.dir, head = gaitX(r.def, r.s) + d * 0.3 * r.tall, back = rearmost(r) - d * 0.3 * r.tall;
        const lo = Math.min(head, back), hi = Math.max(head, back);
        if (p.x > lo - FRAME_NEAR && p.x < hi + FRAME_NEAR) {
          const B = this.box;
          B.x0 = p.x - 70;
          B.x1 = p.x + 70;
          B.y0 = r.def.y - r.tall * (1 - (1 - GAIT_REST.low) * lying(r.s)) - 16;
          B.y1 = r.def.y + 8;
          const b = ph === 'stop' ? r.set.beats[r.s.beat % r.set.beats.length] : undefined;
          const nose = !!r.def.closing?.nose && (ph === 'walk' || ph === 'stop' || ph === 'tell' || ph === 'stamp' || ph === 'stand' || ph === 'sniff');
          if (nose) {
            // (NOSE TO NOSE: the floor behind him it comes by, no further than its head's far side: as its head comes up to him the
            //  box closes in on the two of them, his face and its head. Eased by the view; the box itself never jumps)
            const H = noseHead(r.def, r.tall, markOf(r.def, r.s)), far = H.x - d * 1.7 * H.r, lim = p.x - d * NOSE_BACK * r.tall;
            if (d > 0) B.x0 = Math.min(B.x0, Math.max(far, lim)); else B.x1 = Math.max(B.x1, Math.min(far, lim));
          } else if (b?.kind === 'look' || ph === 'tell' || ph === 'stamp' || ph === 'stand' || ph === 'sniff') {
            B.x0 = Math.min(B.x0, head - 0.25 * r.tall);
            B.x1 = Math.max(B.x1, head + 0.25 * r.tall);
          }
          // (its look back along its path, its head turned to him and its stamp are moments to WATCH: the guide keeps its asides
          //  off the screen until they are over. Not the closing's long stand: what a level says there is the level's)
          if (b?.kind === 'look' || ph === 'tell' || ph === 'stamp') host.show();
          // (THE FOLLOW VIEW, on an upright screen: behind one that walks the way he goes, the usual view shows the floor ahead of
          //  him and a sliver of its rump. Watching it is the game: the box runs on from him to where its next hind foot comes
          //  down, so the view leads toward it: his feet, its hind legs and rump, and the print to keep off. Facing him, and on a
          //  wide screen, the box is as it was)
          const v = host.view, following = v.h > v.w && d === travelOf(r.def) && (rearmost(r) - p.x) * d > 0;
          r.follow = Math.max(0, Math.min(1, r.follow + (following ? dt : -dt) / FOLLOW_EASE));
          if (r.follow > 0) {
            // (eased in and out: the box grows from him to its full reach, so the view turns toward it and back and never lurches)
            const w = r.follow * r.follow * (3 - 2 * r.follow), edge = followEdge(r), back = edge - d * followSpan(r);
            const me0 = p.x - 70, me1 = p.x + 70;
            if (d > 0) { B.x1 = Math.max(B.x1, me1 + Math.max(0, edge - me1) * w); B.x0 = Math.min(B.x0, me0 + Math.min(0, back - me0) * w); }
            else { B.x0 = Math.min(B.x0, me0 + Math.min(0, edge - me0) * w); B.x1 = Math.max(B.x1, me1 + Math.max(0, back - me1) * w); }
          }
          host.frame(B);
        } else r.follow = Math.max(0, r.follow - dt / FOLLOW_EASE);
      } else r.follow = Math.max(0, r.follow - dt / FOLLOW_EASE);
      // (the stamp has been seen to land: he is set down on the print)
      if (r.knock && host.t >= r.knock.at - 1e-9) {
        this.knocks.push({ t: host.t, id: r.def.id, from: host.player.x, to: r.knock.to });
        host.setBack(r.knock.to.x, r.knock.to.y, 'loss');
        r.knock = null;
        // (THE RULE SAID AGAIN: his 2nd put-back on this stretch, then every 3rd more)
        r.putBacks += 1;
        if (r.def.remind && remindsOn(r.putBacks)) host.say?.(r.def.remind);
      }
      // (the beat's standing read: the first giant of its name that is up and about)
      // (asleep it writes nothing: what moves on its beat hangs still until it gets up)
      if (F.every === 0 && r.s.phase !== 'wait' && r.s.phase !== 'rest' && r.s.phase !== 'gone' && r.s.phase !== 'settle' && r.s.phase !== 'asleep') {
        F.every = r.set.stepS;
        F.walking = walking(r.s);
        F.next = F.walking ? Math.max(0, r.set.stepS - r.s.t) : Infinity;
      }
    }
  }

  /**
   * HE KEEPS BEHIND IT (gait.ts behindOf; ENG-33V): one that walks the way he goes, with its path still to walk, is not walked through.
   * Come up behind it, he stops a pace short of its hindmost foot and goes on as its feet go on; once it is at its path's end the way
   * under it is open. A quick player who ran under it and on ahead left it out of his view, where it hears nothing, and was through its
   * stretch and the next body's before that body was up (3-3 on 0.10.7: 88 s, two stretches never walked)
   */
  private keepBehind(r: GaitRun, host: PieceHost, xWas: number, dt: number): void {
    if (!has(r) || !Number.isFinite(xWas)) return;
    // (the pieces step before he moves (engine.ts update): held at `at`, his own step carries him on by up to his top speed's frame
    //  before he is drawn, so he is held that much further back, and up to that much past `at` he came from behind it)
    const step = PHYS.maxRun * dt, p = host.player, gap = FOOT_HALF * r.tall + HERO_CORE + 2 + step;
    // (the hindmost foot ON THE GROUND: one in the air is drawn swinging on ahead of its print, and held behind that print he stood
    //  short of it at a gap of empty floor on the stills; behind the one that is down he stands against its leg)
    const d0 = r.def.dir, air = walking(r.s) ? r.s.foot % FEET.length : -1;
    let rear = NaN;
    for (let i = 0; i < FEET.length; i++) if (i !== air && (Number.isNaN(rear) || (r.feet[i] - rear) * d0 < 0)) rear = r.feet[i];
    const at = behindOf(r.def, r.s, rear, gap, p.y);
    if (at === null) return;
    const d = r.def.dir;
    // (only one who came up from behind it: set down somewhere this step (a respawn, a put-back), or ahead of it, he is not pulled back)
    if (Math.abs(p.x - xWas) > PLACED_PX || (xWas - at) * d > step + 1) return;
    if ((p.x - at) * d > 0) {
      p.x = at;
      if (p.vx * d > 0) p.vx = 0;
    }
  }

  /** a lost heart or life put him back at a flag or a print (gait.ts respawnGait) */
  respawn(host: PieceHost) {
    this.lenWas = NaN;
    for (const r of this.runs) {
      r.knock = null;
      const was = r.s.phase;
      respawnGait(r.def, r.set, r.s, host.player.x, this.easy, r.first);
      if (was !== 'wait' && r.s.phase === 'wait') {
        r.feet = FEET.map((_, i) => footStart(r.def, i, r.hind, r.first));
        r.lead = r.def.x;
        r.safe = -1;
        // (THE BEAT STARTS OVER WITH ITS WALKER, and only then: a giant put back to the start of its stretch starts its beat again, so
        //  what moves on it, a frog line, re-forms behind it there, under the respawn's shut iris. A giant that keeps its place on a
        //  respawn (he came back on its stretch) keeps its count: the line keeps its place too, and nothing snaps on screen)
        resetFootBeat(r.beat);
        // (ONE BODY: put back to the start of a later stretch, it stands part of the way along its line of prints: its newest print
        //  is left on the beat, so a frog line re-forms behind it there and not back where the line began, frogLinePiece.ts)
        if (r.prev) r.beat.x = r.def.x - r.def.dir * r.def.stride;
      }
    }
  }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view;
    // (THE SIGN NEAR HIM, over him and over its legs: drawn last on the front layer, below)
    if (layer === 'front') {
      this.drawRuns(ctx, layer, host);
      const H = this.hush(host.player.x);
      if (H.r && H.n > 0) drawHush(ctx, host.player, H.n, H.r.s.phase === 'tell' || H.r.s.phase === 'stamp', host.t);
      return;
    }
    this.drawRuns(ctx, layer, host);
  }

  private drawRuns(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view;
    for (const r of this.runs) {
      if (r.wall && layer === 'world' && r.wall.x < v.x + v.w / v.zoom + 300 && r.wall.x + r.wall.w > v.x - 300) drawWall(ctx, r.wall, r.def.dir, r.s.broke);
      // (NOSE TO NOSE, THE RING: where the hold counts, under its head, while it stands over him and sniffs; lit while he is still at
      //  it and his hold counts. Not before: it comes to him wherever he is)
      const ph = r.s.phase;
      if (r.def.closing?.nose && layer === 'world' && (ph === 'stand' || ph === 'tell' || ph === 'stamp' || ph === 'sniff') && has(r)) {
        const mx = markOf(r.def, r.s);
        if (mx > v.x - 120 && mx < v.x + v.w / v.zoom + 120) drawMark(ctx, mx, r.def.y, noseRoom(r.def), ph === 'stand' && r.s.held > 0 && atNose(r.def, r.s, host.player));
      }
      // (the line of prints its feet land on, those in view: the marks on the floor. The firm one he holds is lit a little)
      if (layer === 'world') {
        const x0 = v.x - 60, x1 = v.x + v.w / v.zoom + 60;
        const over = r.s.phase === 'rest' || r.s.phase === 'gone' || r.s.phase === 'home' || r.s.phase === 'settle' || r.s.phase === 'asleep';
        const held = r.s.last >= 0 && !over ? r.prints[r.s.last].x : NaN;
        for (let k = 0; k < r.used.length; k++) {
          const ux = r.used[k];
          if (ux > x0 && ux < x1) drawPrint(ctx, ux, r.def.y, r.tall * 0.2, r.def.dir, ux === held);
        }
      }
      if (!has(r)) continue;
      // (INTO THE DARK: the dark closes over it as it walks on: all of it, its foot's shadow too, dims away to nothing, eased, so
      //  the frame before it is gone shows nothing of it and nothing pops)
      const dim = darkOf(r.def, r.set, r.s);
      if (dim > 0) { ctx.save(); ctx.globalAlpha *= 1 - dim * dim * (3 - 2 * dim); }
      // (the foot in the air: its shadow on the print it will land on, from `shadow` s before it lands)
      if (layer === 'world') {
        const L = this.landing(r);
        if (L && L.left <= r.set.shadow) drawFootShadow(ctx, L.x, r.def.y, r.tall, 1 - L.left / r.set.shadow);
      }
      const x = gaitX(r.def, r.s);
      // (off the view by more than its own length: not drawn)
      if (x < v.x - 3 * r.tall || x > v.x + v.w / v.zoom + 3 * r.tall) { if (dim > 0) ctx.restore(); continue; }
      drawGait(ctx, layer, r, host.t, host.player.x, host.player.y);
      if (dim > 0) ctx.restore();
    }
  }
}

export const GAIT_PIECE: PieceKind = {
  id: 'gait',
  start(stage: GeneratedStage, host: PieceHost) {
    return stage.gaits?.length ? new GaitPiece(stage.gaits, host.easy, stage, stage.platforms) : null;
  },
};
