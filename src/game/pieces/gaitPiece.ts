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
 *   ONE BODY (GaitDef.after): the stretches of one body are one giant on the screen: the stretch that has it now is the one drawn and
 *                  framed (`has`); a stretch still waiting for its body shows nothing, its body lies or stands where the one before left it
 * It never hurts him (no `hurts`): it is no hunter. Drawn by gaitDraw.ts. No stage id, world number, seed or x.
 */
import type { GeneratedStage } from '../stageGenerator.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { FOOT_HALF, GAIT_REST, HERO_DRAWN, bodyAfter, bodyBefore, footOfStart, gaitX, lying, newGait, printsOf, respawnGait, setOf, stepGait, strideNow, tallOf, travelOf, usedPrints, walking, type GaitDef, type GaitEvent, type GaitHero, type GaitLink, type GaitPrint, type GaitSet, type GaitState } from '../gait.ts';
import { claimFootBeat, resetFootBeat, type FootBeat } from '../footBeat.ts';
import { STILLNESS, moving, type StillBody } from '../stillness.ts';
import { drawFootShadow, drawGait, drawPrint, drawWall, FEET, footOffset, footStart, hindOf, newLook, type GaitLook } from '../gaitDraw.ts';
import { sound } from '../audio.ts';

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
}

/** does this stretch have the body now? One body, one giant on the screen: a stretch waiting for the body of the one before it has
 *  none yet, and one whose next stretch has set off has handed it on */
export const has = (r: Pick<GaitRun, 's' | 'prev' | 'next'>): boolean => r.s.phase !== 'gone' && !(r.prev && r.s.phase === 'wait') && !(r.next && r.next.s.phase !== 'wait');

/** where its hindmost foot stands (world x: the rearmost of its four, the way it walks). Every print behind it is one it has left */
export const rearmost = (r: Pick<GaitRun, 'feet' | 'def'>): number => (r.def.dir > 0 ? Math.min(r.feet[0], r.feet[1], r.feet[2], r.feet[3]) : Math.max(r.feet[0], r.feet[1], r.feet[2], r.feet[3]));

/** the foot in the air: the print it will land on (world x), how long until it lands (s), and its sole's half width (px) */
export interface GaitLanding { x: number; left: number; half: number }
/** the view frames it while he is within this of it, end to end (px) */
const FRAME_NEAR = 520;
/** how far past a sole's edge his MIDDLE may be and still be under it (px): the foot must come down on his body, not brush his arm */
export const HERO_CORE = 10;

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
      return { def, beat, set: setOf(def, easy), s, prints: printsOf(def), tall, hind, feet: FEET.map((_, i) => footStart(def, i, hind, first)), look: newLook(), stampAt: -Infinity, sparedAt: -Infinity, trod: 0, safe: -1, lead: def.x, used: usedPrints(def, follows ? 0 : hind + (4 + (def.trail ?? 0)) * def.stride, def.closing ? def.closing.steps + def.closing.out : 0), knock: null, wall: wp ? { x: wp.x, y: wp.y, w: wp.width, h: wp.height } : null, first, prev: null, next: null, link: {}, follow: 0 };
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
  /** the foot `r` has in the air now, or null when all four are down (one record, written in place: read it before the next ask) */
  landing(r: GaitRun): GaitLanding | null {
    if (!walking(r.s)) return null;
    const i = r.s.foot % FEET.length, L = this.landed, stride = strideNow(r.def, r.set, r.s);
    // (a foot taking no stride, a half-step's or one marking time, comes down on its own print)
    L.x = stride > 0 ? gaitX(r.def, r.s) + r.def.dir * stride + footOffset(r.def, i, r.hind) : r.feet[i];
    L.left = Math.max(0, r.set.stepS - r.s.t);
    L.half = FOOT_HALF * r.tall;
    return L;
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
    // (each beat's standing read is written again below, from the one giant of its name whose stretch he is on)
    for (const b of this.beats) { b.walking = false; b.next = Infinity; b.every = 0; }
    for (const r of this.runs) {
      const F = r.beat;
      stepGait(r.def, r.set, r.s, h, dt, r.prints, this.out, r.link);
      for (const ev of this.out) {
        switch (ev.kind) {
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
            // (THE FALLING FOOT: its shadow showed on this print; under it as it lands, his feet on its floor, he is knocked back to
            //  the last firm print the foot is not on. Never a heart)
            //  (not in its closing: nothing is taken at the end of the story)
            const p = host.player, reach = FOOT_HALF * r.tall + HERO_CORE;
            if (!r.knock && !r.def.closing && Math.abs(p.x - r.feet[i]) <= reach && Math.abs(p.y - r.def.y) <= 40) {
              r.knock = { at: host.t + KNOCK_S, to: r.safe >= 0 ? r.prints[r.safe] : r.s.entry };
              r.trod += 1;
            }
            F.x = r.feet[i];
            if (ev.weight < 2 && this.near(ev.x, host)) { sound.playLand(ev.weight < 1 ? 0.5 : 0.9); host.shake(SHAKE.step); }
            break;
          }
          case 'spared':
            F.flashes += 1;
            r.sparedAt = host.t;
            sound.playRockWarn();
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
          if (b?.kind === 'look' || ph === 'tell' || ph === 'stamp' || ph === 'stand' || ph === 'sniff') {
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
        host.setBack(r.knock.to.x, r.knock.to.y);
        r.knock = null;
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
    for (const r of this.runs) {
      if (r.wall && layer === 'world' && r.wall.x < v.x + v.w / v.zoom + 300 && r.wall.x + r.wall.w > v.x - 300) drawWall(ctx, r.wall, r.def.dir, r.s.broke);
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
      // (the foot in the air: its shadow on the print it will land on, from `shadow` s before it lands)
      if (layer === 'world') {
        const L = this.landing(r);
        if (L && L.left <= r.set.shadow) drawFootShadow(ctx, L.x, r.def.y, r.tall, 1 - L.left / r.set.shadow);
      }
      const x = gaitX(r.def, r.s);
      // (off the view by more than its own length: not drawn)
      if (x < v.x - 3 * r.tall || x > v.x + v.w / v.zoom + 3 * r.tall) continue;
      drawGait(ctx, layer, r, host.t, host.player.x);
    }
  }
}

export const GAIT_PIECE: PieceKind = {
  id: 'gait',
  start(stage: GeneratedStage, host: PieceHost) {
    return stage.gaits?.length ? new GaitPiece(stage.gaits, host.easy, stage, stage.platforms) : null;
  },
};
