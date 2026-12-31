/**
 * touchGestures — turns raw finger events into game intents, with forgiveness built in.
 *
 * There are no on-screen buttons, so one screen has to carry run, jump, duck, punch, kick and mega. The old rules
 * split the screen in half and read every sideways drag on the right half as a kick, so anyone who steered with
 * the "wrong" thumb, or whose thumb drifted across the middle, threw kick after kick. These rules are built around
 * what a thumb is actually doing:
 *
 *   - A FLICK (fast, short) is an attack or a jump. A DRAG (slower, longer) is steering. Speed decides, not the side.
 *   - A touch on the left half steers at once. A touch on the right half waits a beat to see if it is a flick, a
 *     tap or the start of a drag; if it turns out to be a drag it becomes the steering finger.
 *   - Only one finger steers. A second finger is the action finger: tap = punch, flick = kick or jump, hold = mega.
 *   - The steering hand's half has the last word: whoever steers, a thumb there that pushes sideways takes the steering over (takesOver).
 *   - A tap is always a punch (in the air, a jump kick): every jump is the finger moving up (Matt, 2026-10-25, undoing the control test's
 *     tap-jump: a tap had jumped whenever nothing was close enough to hit).
 *   - A tap that lands right after the steering finger was lifted is treated as re-planting the thumb, not a punch.
 *   - Sideways drift while steering never ducks, and a sloppy flick up while steering is forgiven.
 *
 * Jump help (jumpHelp.ts, on by default) adds, for the second jump:
 *   - in the air with a second jump to spare, a short, slow slide up is that jump;
 *   - the steering thumb itself can jump again with a short down-and-up wiggle, so one finger is enough;
 *   - a finger that is not steering and slides up (at any speed) is a jump, where it used to need a fast flick and otherwise did nothing;
 *   - a thumb put down in the air a moment ago (on either half) that goes mostly up is that jump on the same short rise (freshAirFlick);
 *   - a thumb whose flick jumped and that stays on the glass jumps again on a sink and a flick up (airAgain).
 * On a vine, a liana or a trunk, a whole touch that is one quick stroke up and over lets go when it lifts, however far over (vineFlickMs).
 *
 * Pure logic: times are passed in, outputs go to a sink. The unit tests drive it with scripted fingers.
 */

import { BranchThumb, type BranchSide, type BranchWay } from './branchThumb.ts'; // [ENG-W9FIRE]
import { PULL, PullThumb } from './pullThumb.ts'; // [ENG-W9FIRE]
import type { ThumbReader } from './thumbs.ts';

export interface GestureSink {
  move(dir: 'left' | 'right' | 'none'): void;
  duck(on: boolean): void;
  /**
   * a jump. `lean`: the flick behind it leaned 20 degrees or more off straight up, this way (-1 left, 1 right); 0 or unset when it went
   * (nearly) straight up. Off a vine or a trunk he leaps the way it leaned (engine.ts leapDir).
   */
  jumpPress(lean?: -1 | 0 | 1, slant?: -1 | 0 | 1): void;
  jumpRelease(): void;
  /** a punch; `holdMs`: it may still be taken back (punchCancel) for this long, so its swing waits in its wind-up until then */
  punch(holdMs?: number): void;
  /** take back the jab a finger threw as it went down: it moved off too fast to be a tap (CT-17) */
  punchCancel?(): void;
  kick(dir?: -1 | 1): void;
  mega(): void;
  /** hold climbing up (-1), down (1) or stop (0) on a vine or trunk, with no jump and no duck (refined controls) */
  climb?(dir: -1 | 0 | 1): void;
  /** [ENG-W9FIRE] over a branch, or under it (branchThumb.ts) */
  branch?(way: BranchWay): void;
  /** [ENG-W9FIRE] a thumb pulled down where down is as quick as up (pullThumb.ts): he ducks, and gets up by himself */
  pull?(home?: boolean): void;
  /** what a touch just did, and where the finger is (the mark on screen, touchMarks.ts; and a buzz where the phone gives one) */
  feedback(kind: 'jump' | 'duck' | 'punch' | 'kick' | 'mega', x?: number, y?: number): void;
}

export const TUNING = {
  /** px of drag from the anchor before the hero runs */
  moveDead: 16,
  /** the steering anchor follows the finger beyond this, so reversing direction is instant */
  reanchor: 30,
  /** px up / down from the vertical anchor for jump / duck while steering */
  jumpDy: 34,
  duckDy: 42,
  /** a steering thumb's duck must be going down this steeply over its last 150 ms (down / across): 1 is 45 degrees … */
  duckSlant: 1,
  /** … and 2 (63 degrees) while running, when the thumb sweeps about as it turns */
  duckSlantRun: 2,
  /** how far back (ms) that slant is measured: a sweep that ends going straight down is still a sweep */
  duckTrailMs: 300,
  /** a flick must cover this many px … */
  flickPx: 46,
  /** … at no less than this speed (px per ms) to count the moment it happens … */
  flickSpeed: 0.8,
  /** … or this speed if the finger then lifts within `flickLiftMs` (the usual thumb flick: quick out, quick off) */
  flickLiftSpeed: 0.25,
  flickLiftMs: 250,
  /** a thumb that started steering at once (left half) and lifts like a flick must be clearly faster than a nudge to count as a kick */
  steerFlickSpeed: 0.5,
  /** … and be mostly along one axis */
  flickAxis: 1.4,
  /** an undecided finger resolves as a drag (steering) after this long if it has moved */
  decideMs: 210,
  /** movement needed for that */
  dragPx: 18,
  /** a still press up to this long is a tap; one longer that lifts before the mega (holdMs, and no mega thrown) is a tap too (CT-22) */
  tapMs: 400,
  tapPx: 22,
  /** a still finger held this long throws the mega (it was 460: a two-thumb player's resting thumb threw one every rest, CT-7) */
  holdMs: 550,
  /**
   * the action finger's jab starts as it goes down, not when it lifts (a tap waited a median 95 ms for its punch, polish report CT-17);
   * it is taken back if the finger moves more than `jabCancelPx` within `jabCancelMs`: a flick or a swipe. The report asked for 22 px in
   * 60 ms, the jab's wind-up; but phones report a finger's first move 40 to 100 ms after it lands, and replayed, 8% of Steph's second-
   * thumb flicks kept a jab. At 12 px in 100 ms it is 0.5%. The engine holds a touch jab in its wind-up that long (engine.ts jabHold), so a
   * jab taken back never strikes
   */
  jabCancelMs: 100,
  jabCancelPx: 12,
  holdPx: 20,
  /**
   * a tap that begins this soon after the steering finger lifted is the thumb bouncing back onto the glass, not a punch. It was 190 ms,
   * and replaying the control test's fingers through these rules showed it ate one tap in seven: run up to a snake, let go, tap. A
   * thumb that is really put back down to steer stays down, so it is never a tap anyway (2026-10-25)
   */
  replantMs: 50,
  /**
   * a short touch that drifts sideways a little is still a tap, though it nudged a step first: a thumb tap on a phone often slides
   * 15 to 30 px. In the recordings those touches were followed by another tap exactly as often as clean taps were (people mash punch),
   * and two in three of them did nothing (2026-10-25)
   */
  nudgeTapPx: 30,
  /** (ENG-W6MUD) so far a tap may slide where a tap is worth something (slidTap) */
  slidPx: 44, slidFlickMs: 170,
  /** ... and he went along with it for less than this (ms): under two steps of the game */
  slidMs: 60,
  /** ... a thumb that slid under `lieDriftPx` as it landed does not send him off for `lieMs`, and lifted within `lieTapMs` it was a tap: a child's lies there 0.2 to 0.35 s, and he ran 60 to 100 px off with
   *  the thing he was to put down. A push of `lieDriftPx` and more steers at once, as ever */
  lieDriftPx: 30,
  lieMs: 220,
  lieTapMs: 350,
  nudgeTapMs: 250,
  /** a second finger this close to the steering finger is probably the same hand */
  /**
   * (it was 70, and in portrait on a 320-390 px phone a thumb running right slides toward the other one, so its taps vanished: polish
   * report CT-15. The report also asked to ignore a touch by its reported radius; in the testers' recordings almost every touch reports
   * 24 px, near the thumb or not, so the radius tells a palm from a thumb on no phone here and is not used)
   */
  palmPx: 45,
  /**
   * a touch that starts this close to a side edge (px) is ignored until it has moved `edgeMovePx`: the hand gripping the phone, or a
   * contact the screen reports for 8 to 17 ms at its edge (33 in the recordings, each a punch). One that slides in is a thumb (CT-16)
   */
  edgePx: 6,
  edgeMovePx: 8,
  /** a second finger this close (but past palmPx) is taken, but resting there it is the same hand: it never throws the mega (CT-15) */
  nearPx: 70,
  /** the right half starts here (fraction of the width); left of it steers at once */
  splitAt: 0.5,

  /**
   * a thumb on the steering half that pushes this far sideways (px, at least `takeSlant` times as far as up or down) steers, whatever thumb had
   * the steering, once its touch is too old to be a flick (decideMs + 40): takesOver. While the other thumb is running him it takes `takeFromPx`,
   * and so it does for a spent or ignored finger with nobody steering. The push is measured from where the thumb last rested: under `restPx` in
   * its last `restMs` (a slow thumb sticks and slips, a phone stutters: 80 ms took the gaps for rests). So a stroke up that bends over at its end is no push, nor is a gripping hand that creeps 16 px in 25 s (Sasa's, #75203)
   */
  takePx: 16,
  takeFromPx: 30,
  /** a thumb that holds a duck walks him out of it with no less than this (px): a held one drifts, 41 px in 6 s in the recordings (Matt's #16130), and he is under something */
  takeDuckPx: 60,
  takeSlant: 1.2,
  restPx: 4,
  restMs: 160,
  /**
   * THE HAND THAT HOLDS THE PHONE: a finger that has never been further than `gripPx` from the side edge, down for `gripMs` and at rest when another
   * lands. It counts as not there until it pushes itself (grips, wake). In the recordings 6 such fingers held the steering, and the 48 touches after
   * them could not run him: Sally's thumb pushed 160 px and more, four times (#74528)
   */
  gripPx: 32,
  gripMs: 400,

  // ---- jump help ----
  /** a finger that is not steering and slides up this far is a jump, at any speed (it used to need a fast flick, and a slow slide did nothing) */
  slideUpPx: 26,
  /** in the air with a second jump to spare: an upward move this far (mostly up) is that jump … */
  airUpPx: 16,
  /** … and the steering thumb jumps again on this shorter slide, … */
  airJumpDy: 28,
  /** … or on a wiggle: down this far, then up this far, no faster than this (px per ms) */
  pumpDown: 12,
  pumpUp: 20,
  /**
   * (0.1 let a thumb drifting down and back up as it rested be a second jump: 0.25 now, polish report CT-24. The report also asked for a
   * 16 px dip; replaying the testers' touches, that lost seven deliberate double jumps, big second strokes after a 12-13 px dip, and
   * stopped only four more slow ones than the speed alone, so the dip stays 12)
   */
  pumpSpeed: 0.25,
  /** the other thumb's sink-and-flick again (airAgain) must rise at least this fast (px per ms) over its last moments (CT-24) */
  againSpeed: 0.3,
  leanSlant: 0.364,
  /**
   * … and go no more than this far sideways for each px it rises (1.2 is 50 degrees over): a mostly sideways or downward slide on a vine,
   * a liana or a rope steers and never lets go. A thumb pumping a swing left and right bows up at the end of each stroke, and those bows
   * (and a quick sideways stroke, which used to be a leap of its own on a swing) let go of the liana 90 times in Matt's swing-stage test,
   * 2026-10-26: "Jump accidentally a lot when I'm trying to collect petals." Steph's flicks up and forward lean 5 to 41 degrees (p10 to
   * p90), and her quickest ones about 47: 45 degrees lost three of her 48 real let-goes, 50 loses none.
   */
  vineLeapMaxSlant: 1.2,
  /**
   * a leap off a vine is a FRESH flick (polish report CT-3: thumbs and index fingers climb slanted, and slow or bending climbing strokes
   * let go). Over the finger's last `vineFreshMs` it rose more than jumpDy at `vineLeapSpeed` px per ms or faster along its path (and
   * `vineLeapRiseSpeed` up), leaning `vineLeapDeg` or more off straight up; the sideways travel of its last moments is no more than
   * vineLeapMaxSlant of the rise (a pumping stroke that bows up is not a flick); and in the `vineClimbedMs` before it began it was not
   * climbing (rising `vineClimbedPx` or more, slower than a flick): a climb that bends over is still a climb, while a quick flick that
   * starts straight and bends over (most of them, in the recordings) lets go. Anything else climbs.
   * The report asked for 28 degrees at 0.6 px/ms; the players' own let-goes set it lower: Steph's flicks off a liana go 20 to 48 degrees
   * over at 0.5 to 1.8 px/ms, and Matt's deliberate slide 35 degrees at 0.45 (swingSlide.test.ts). What CT-3 needed was the speed and the
   * fresh flick: the old rule let go at 0.23 px/ms
   */
  vineFreshMs: 150,
  vineLeapSpeed: 0.44,
  /** … and it rises at this many px per ms or faster (a flick well over rises slower than it travels: Matt's slide rises at 0.37) */
  vineLeapRiseSpeed: 0.3,
  vineLeapDeg: 21,
  vineClimbedMs: 100,
  /** … "climbing" there is rising this far (px) */
  vineClimbedPx: 8,
  /**
   * on a vine, a liana or a trunk: a whole touch that is one quick stroke up and over, put down and lifted within this long (ms), lets go
   * when it lifts, however far over it leans (only not straight up: leanSlant). Matt's flicks off a liana (control test, 2026-10-26
   * and 27, sideways phone) went 55 to 80 degrees over, e.g. 290 px across and 110 up in 200 ms, and lifted at once: every one was read as
   * pumping the swing (over vineLeapMaxSlant), climbed him to the top of the vine instead, and he was stuck there "flicking wildly"
   * (31 of them in three sessions). A thumb pumping a swing stays on the glass for half a second and more, and turns round.
   */
  vineFlickMs: 480,
  /** … rising at least this far (px) … */
  vineFlickRise: 30,
  /** … and, more up than across, this far in all (px): a child climbs with short quick strokes that lean 20 to 30 degrees, and slipped (REL-52 and the lead, 12-28) */
  vineFlickFar: 48,
  /** … at no less than this speed over the whole touch (px per ms) */
  vineFlickSpeed: 0.4,
  /** a finger lies still while it stays within this (px) for so long (ms); a thumb trembles a px or two as it lies (the lead, 12-28: a resting thumb pulled up and over let go of a vine one time in two) */
  laidPx: 5,
  laidMs: 90,
  /** a slow rise takes hold of the vine he stands before if it went so far (px) in its last duckTrailMs, and slideUpPx in all; for so long (ms) the reader waits for the game to have him on it */
  footPx: 12,
  takesMs: 200,
  /** a second jump that has just fired locks the next for this long (the engine needs a frame to know it was used) */
  airLockMs: 160,
  /**
   * a lone finger on the right half used to wait 210 ms before it could start the run, so every run started from that side lagged by
   * six frames. Now a clearly sideways slide starts the run after this long (and this far), and if the finger then lifts like a flick it
   * is still the kick it always was.
   */
  earlyDragMs: 0,
  earlyDragPx: 16,
  /**
   * the steering thumb's flick up, measured from its last low point (it drifts down the glass while it steers): a rise of jumpDy at this
   * speed (px per ms) or more, that goes up at least this far for each px across (0.6: up to about 59 degrees over), within this long
   */
  riseSpeed: 0.35,
  /** … or, risen as far as jumpDy, at this speed over its last moments: any thumb's */
  slowRise: 0.15,
  riseSlant: 0.6,
  riseMs: 220,
  /** with nothing to kick, a quick flick that rises at least this far for each px across is a jump (0.4: up to about 68 degrees over) */
  flickJumpSlant: 0.4,
  /**
   * one rule at lift for every finger (polish report CT-9: small-phone and sideways thumbs flick 20 to 35 px, and a lone finger needed
   * 41 px, a second 30, the steering thumb 34, so short flicks did nothing or punched): a finger lifting whose last `liftFlickMs` rose
   * `liftFlickPx` or more at `liftFlickSpeed` px per ms or faster, at least `liftFlickSlant` times as far as it travelled sideways, jumped.
   */
  liftFlickMs: 150,
  liftFlickPx: 18,
  liftFlickSpeed: 0.4,
  liftFlickSlant: 1.2,
  /** … and a tap is a touch whose quickest moment stayed under this (px per ms), or that rose less than `tapRisePx` (else it was a flick) */
  tapPeakSpeed: 0.35,
  tapRisePx: 12,
  /** a flick up jumps once it has risen this far, for every finger on the ground (it was 34 to 41 px by finger: CT-9) */
  groundJumpPx: 26,
  /**
   * the intent lock: while the steering thumb is flicking up (rising at least `lockSpeed` px per ms over its last `lockTrailMs`, at least
   * `lockSlant` px up for each px across), and for `lockAfterJumpMs` after its jump, the run keeps its way: no stop, no turn. A thumb's
   * flick arcs back toward the palm, and that arc used to read as a stop or a turn on the very frame he took off (polish report CT-11)
   */
  lockSpeed: 0.3,
  lockSlant: 1.5,
  lockTrailMs: 60,
  lockAfterJumpMs: 120,
  /**
   * A PUSH AFTER A FLICK, AND THE FLICK'S OWN CURL (flies, curls, settles; the lead's rule of 12-24, from the recorded touches): a quick flick bends over by itself as it ends, and most lift within 60 ms of it;
   * one a thumb means goes `overPx` across and is still down `overMs` after the flick is over. Lying still by then (`overStillMs`), it steers; still on its way it may be a slow curl, and steers `overPx` further on, or `overLateMs` after it
   */
  overPx: 30,
  overMs: 150,
  overStillMs: 50,
  overLateMs: 260,
  /**
   * A RUNNING THUMB'S FLICK BENDS HOME AS IT RISES, and he runs on (READ-1's find, 12-24): the commonest move of the game. While it still rises this fast (px per ms), and this much of the way it goes across, it is the
   * flick yet: the lock holds, and a slide home is counted from where the rise ended (and the point after it: `bendMs`, or as long as this phone takes from one to the next, `bendGapMs` at most).
   * The bend goes on over the top in the same curve: what follows the rise is a slide only if it goes `bendMore` times as far as the thumb had bent home by then (and overPx)
   */
  bendRise: 0.15,
  bendSlant: 0.35,
  bendMs: 17,
  bendGapMs: 40,
  bendMore: 1.5,
  /**
   * … or if it is A STROKE OF ITS OWN: then `ownPx` home are enough, and a turn he means is never taken for a bend (the lead, 12-24: it wins over the bend). It begins with a corner (this much faster across than the
   * point before it, and px per ms besides), or after a rest (slower than `creepSpeed`), or it goes home level, more across than up, for longer than the top of a curve does
   */
  bendOn: 1.5,
  bendOnBy: 0.5,
  creepSpeed: 0.1,
  levelMs: 105,
  levelSpeed: 0.2,
  ownPx: 20,
  /** a thumb that bent home creeps on by 10 to 14 px as it comes to rest: this long after the flick its anchor creeps with it */
  creepMs: 600,
  /** a lone finger's rise is a jump at once if it goes this many times as far up as across; a more slanted one is remembered (`due`) till it has been over this long (ms): its lean is known then, and carries him */
  loneSlant: 3,
  dueMs: 40,
  /** (px per ms; one as high as a steering thumb's jump may be this slow) */
  dueSpeed: 0.25,
  /** on a trunk a steer starts only on a stroke this far sideways (px), at least twice as far across as up or down, this quick (px per ms) */
  trunkSidePx: 40,
  trunkSideSpeed: 0.3,
  /** … or a push as far as it takes to walk (moveDead) that has gone on this long (ms): a climbing stroke often begins with a hook to the side, and is up or down by then (sidePush) */
  sideMs: 80,
  /** … and one that lifts before it has: between vines side by side it is the push all the same if it went so far (px), twice as far across as up or down; it is said till a step of the game has heard it, so long at the most (ms); one said before the lift counts here too if no step has come since (liftPush) */
  pushLiftPx: 24,
  pushWaitMs: 400,
  /** … and, while he climbs, one that went this far across in its last moments (px in 150 ms): a thumb held up or down leans slowly, one that pushes goes */
  sideGoPx: 12,
  /** a thumb that landed so lately (ms) and goes to the side means it (between vines side by side) */
  freshMs: 700,
  /** a standing flick leaning this far off straight up (degrees) carries him that way at LEAN_SPEED of a run (Matt, CT-27) */
  slantDeg: 35,
  /** a straight flick up on a vine climbs on this long after its finger lifts (ms): about 55 px, a flick's worth (CT-5) */
  vineFlickClimbMs: 250,
} as const;

/**
 * Touch sensitivity (the menu's slider, polish report CT-28): every distance a move has to cover is divided by it, so at 1.35 a flick,
 * a slide or a duck needs about three quarters of the travel, and at 0.75 a third more. Taps and holds must stay stiller in step. The
 * sizes that belong to the hand, not the move (the palm, the screen edge, beside the steering thumb), stay as they are.
 */
export const SENSITIVITY = { min: 0.75, max: 1.35 };
const DISTANCES = [
  'moveDead', 'reanchor', 'jumpDy', 'duckDy', 'flickPx', 'dragPx', 'tapPx', 'holdPx', 'jabCancelPx', 'nudgeTapPx', 'edgeMovePx', 'slideUpPx',
  'airUpPx', 'airJumpDy', 'pumpDown', 'pumpUp', 'vineClimbedPx', 'vineFlickRise', 'vineFlickFar', 'laidPx', 'footPx', 'earlyDragPx', 'liftFlickPx', 'tapRisePx', 'groundJumpPx',
  'trunkSidePx', 'sideGoPx', 'pushLiftPx', 'overPx', 'ownPx', 'takePx', 'takeFromPx', 'takeDuckPx', 'restPx',
] as const;
const AT_ONE = Object.fromEntries(DISTANCES.map((k) => [k, TUNING[k]])) as Record<(typeof DISTANCES)[number], number>;
let sensitivityNow = 1;
export function applyTouchSensitivity(s: number) {
  const k = Math.max(SENSITIVITY.min, Math.min(SENSITIVITY.max, s));
  if (k === sensitivityNow) return;
  sensitivityNow = k;
  Object.assign(TUNING, Object.fromEntries(DISTANCES.map((d) => [d, AT_ONE[d] / k])));
}

/** what the recogniser may ask the game: is jump help on, and is he in the air with a second jump to spare */
export interface GestureEnv {
  /** the hand that steers (CT-28): a lone first finger on that half of the screen steers at once; Left unless chosen */
  steerHand?(): 'left' | 'right';
  assist(): boolean;
  air(): boolean;
  /** false while a mega punch is still cooling down: a held thumb then waits instead of announcing a punch that cannot happen */
  megaReady?(): boolean;
  /**
   * Refined controls (the control test's answer, 2026-10-23): a sideways flick only kicks when something is there to kick. The recorded
   * testers threw 85 kicks and 80 of them had no animal within 250 px: a steering thumb lifting quickly, or a quick sideways swipe that
   * was meant to start a run (in all 27 of those the finger stayed down afterwards and wanted to run). On a vine or a trunk, vertical
   * slides climb and only a slide up that leans 20 to 50 degrees lets go (onVine, vineSteer); every jump press says which way its flick
   * leaned (GestureSink.jumpPress), and a let-go leaps that way. Unset = the old rules.
   */
  refined?(): boolean;
  /** an animal, the boss or a cage is close enough to kick (asked only when refined) */
  kickNear?(): boolean;
  /**
   * he is on a vine or a trunk (climbing or swinging). With refined controls, straight up and down there always CLIMB: up is never a
   * jump and down is never a duck (Jen's index finger on a vine kept making him jump). Only a diagonal slide up jumps off.
   */
  onVine?(): boolean;
  /**
   * he is on a swinging vine (not a trunk): with refined controls the other thumb's quick sideways flick there lets go and leaps that way
   * (its lean goes with the press). The steering thumb's sideways slides only steer the swing.
   */
  onSwing?(): boolean;
  /**
   * he is hanging from a shimmy rope. With refined controls the steering thumb's sideways slide there only creeps along it: a hop off
   * needs a slide that is clearly up, and a drop a slide that is clearly down (a long sideways creep that drifted used to do both)
   */
  onRope?(): boolean;
  /**
   * he holds a climbable net (net.ts; onVine is true too). With refined controls a slide there climbs ANY way: across as readily as up and
   * down, and both at once (a trunk's guards against a drifting sideways stroke would pin him to straight up and down on a mesh). A quick
   * flick up and over still lets go, as off a trunk
   */
  onNet?(): boolean;
  /** [ENG-W9FIRE] he is on a branch a tap flips him on: on which side, or going to which (branchThumb.ts); null: on none */
  branch?(): BranchSide | null;
  /** [ENG-W9FIRE] nothing comes at him on that side: a thumb that only lies there may be about to steer, and turns him no sooner than it lifts */
  calm?(): boolean;
  /** ... or one glows or comes that will be at him in a while: a press now is about it, however long it is held */
  comes?(): boolean;
  /** where a pull ducks him: a high one is on its way to him */
  ducks?(): boolean;
  /** [ENG-W9FIRE] he is where a pull down is as quick as a flick up (pullThumb.ts) */
  pulls?(): boolean;
  /** ... or (ENG-W5D) as quick as a flick up is anywhere else: wherever he is, but on what he climbs (pullThumb.ts PULL.plain) */
  downs?(): boolean;
  /** he holds a wall of a hall he dug (dugHall.ts): the way on lies round its foot and along its roof as often as up it, so a plain push sideways counts (sidePush) */
  onDug?(): boolean;
  /**
   * he stands on the ground before a vine he could climb, no further beside it than half his width. A stroke that goes more up than across is no run there, and one that rises too slowly for a flick takes hold and
   * climbs (READ-2 and the lead, 12-28: a slow swipe up at a vine's foot did nothing, and a slanted flick was read as a step away from it)
   */
  atVine?(): boolean;
  /** he climbs one of several vines side by side: a plain push takes the next in his other hand, so there too it is told by its way (sidePush); only a quick one was, and of a child's calm pushes six in ten did nothing (ENG-W5D, 12-29) */
  onField?(): 'left' | 'right' | 'both' | null;
  /** he hangs at the top of those vines, where a side pressed takes him out over it: no push that lifts at once (liftPush) */
  fieldTop?(): boolean;
  /** how many steps the game has taken: what is said between two of them and taken back is never heard (liftPush) */
  steps?(): number;
  /** who owns the thumbs now (thumbs.ts), or null: while somebody does, every finger is its and nothing here is said */
  thumbs?(): ThumbReader | null;
  /**
   * he stands inside a bush or fern that hides him from a watcher (1-7's eagle, 3-2's eyes, 4-5's Sovereign). There a slide down hides
   * him even while the thumb is still running: QA's thumb ran into the bush and slid down without lifting, and only a lift and a fresh
   * slide down ducked (2026-10-28). The running duck's stricter slant (meant to keep a rolling thumb from stopping him dead) is off there.
   */
  inCover?(): boolean;
  /** (ENG-W6MUD) a tap is worth something to him here (9-9: he puts down, fits in, knocks): a short touch that slid as it landed, and came to nothing, is that tap (slidTap) */
  tapSlides?(): boolean;
}

type Role = 'mover' | 'pending' | 'action' | 'ignored';

interface Finger {
  /** on a vine: its flick was one in all but its length, then (vineFlick) */
  shortAt?: number;
  /** since when it has steered him, this touch */
  ran?: number;
  id: number;
  role: Role;
  /** (ENG-W6MUD) it slid a little as it landed, and he has not gone yet (lies) */
  waited?: boolean;
  x0: number;
  y0: number;
  x: number;
  y: number;
  t0: number;
  /** steering anchors */
  ax: number;
  ay: number;
  /** a flick, hold or mega already happened: lifting must not also punch */
  consumed: boolean;
  jumped: boolean;
  ducked: boolean;
  /** recent (t,y) samples for the vertical-speed gate */
  hist: { t: number; y: number; x?: number }[];
  /** the last DUCK_TRAIL_MS of the path (a duck must be going down over it, not across: duckDown) */
  trail: { t: number; x: number; y: number }[];
  tapT0: number;
  /** after a jump: the highest the thumb has been, and the lowest since (for the wiggle that jumps again) */
  pk: number;
  tr: number;
  /** began as an undecided finger and took over the steering early: a flick on lifting is still a kick */
  early: boolean;
  /** this finger already threw its mega punch while resting; it may still go on to steer */
  megaDone: boolean;
  /**
   * the low point the thumb last rose from (its y and x, and when the rise began): a steering thumb that drifted down the glass and
   * then flicks up is measured from there, not from where it was planted (riseFrom)
   */
  lowY: number;
  lowX: number;
  riseT0: number;
  /** all the sideways travel since it went down (a pumping stroke turns round; a flick goes one way) */
  sx: number;
  /** it went down while he was in the air with a second jump to spare (he may land before the flick is through) */
  airDown: boolean;
  /** where the thumb sank to after a jump (with tr): a consumed finger's wiggle measures its lean from here */
  trX: number;
  /** it went down beside the steering thumb (nearPx): resting there is the same hand, never a mega */
  nearThumb?: boolean;
  /** it went down at a side edge and has not moved yet (edgePx): ignored until it does */
  edgeWait?: boolean;
  /** when it threw its jab as it went down (CT-17); lifting must not punch again */
  jabT?: number;
  /** its straight flick on a vine is climbing him (CT-5) */
  flickClimb?: boolean;
  /** where it last came to rest: a push sideways is measured from there (takesOver) */
  px: number;
  py: number;
  /** its flick is over: till it has rested once, its arc is that flick's, and no push */
  arc?: boolean;
  /** where it last rested, or its climb began or ended: on a climb a push sideways is told by its way from there (sidePush) */
  /** (ENG-W5D) where and when it last LAY STILL (`laidPx` in `laidMs`), and all its sideways travel by then: a quick stroke is timed from there, not from when the thumb was put down */
  lx: number;
  ly: number;
  rx: number;
  ry: number;
  /** since when it has been a push from there (NaN: it is none) */
  sideT: number;
  /** how far in from its side edge it has been, at the most (px) */
  deep: number;
  /** it holds the phone (grips): the role it had, till it wakes */
  grip?: Role;
  /** where its flick jumped, or ended if it bent as it rose, across; how far the intent lock has taken its steering anchor along since (settles) */
  jx: number;
  drag: number;
  /** where that flick's rise began, across, and where it last rose */
  bx: number;
  tx: number;
  /** how fast it went across then (px per ms) */
  tv: number;
  /** since when, and from where, it goes home level (levelMs); it has begun a stroke of its own after the flick */
  lvT: number;
  lvX: number;
  own?: boolean;
  /** its flick still rises, or did a moment ago: till then (bendRise) */
  upTo: number;
  /** when that flick was over (it no longer rises as fast as one), and where the finger was `overMs` after */
  fe: number;
  ox: number;
  /** a lone finger's flick jumped, and it steers from the same stroke (flies): it is no tap when it lifts, wherever it ends. `curl`: it may be the flick's own bend yet */
  flew?: boolean;
  curl?: boolean;
  /** a slanted rise that is a jump as soon as it is over (loneSlant): when it last rose, how far up and across */
  due?: { t: number; rise: number; across: number };
}

export class TouchGestures {
  private fingers = new Map<number, Finger>();
  private lastMoverUp = -1e9;
  private lastMoverUpX = 0;
  private lastMoverUpY = 0;
  private heldDir: 'left' | 'right' | 'none' = 'none';
  /** (ENG-W6MUD) since when (ms) */
  private dirAt = -Infinity;
  /** ... and after which step of the game (steps): on a slow phone a push can be said and over with none between, however long it lasted by the clock */
  private dirStep = 0;

  private sink: GestureSink;
  private width: () => number;
  private env: GestureEnv | undefined;
  /** the time of the latest event, for the rules that run from inside steer() */
  private now = 0;
  private lastAir = -1e9;

  constructor(sink: GestureSink, width: () => number, env?: GestureEnv) {
    this.sink = sink;
    this.width = width;
    this.env = env;
  }

  /** refined controls are on and he is on a vine or trunk: vertical slides climb */
  private vine(): boolean {
    return !!this.env?.refined?.() && !!this.env.onVine?.();
  }
  /** refined controls are on and he stands before a vine (GestureEnv.atVine) */
  private before(): boolean {
    return !!this.env?.refined?.() && !!this.env.atVine?.();
  }
  /** a slow rise took hold of the vine he stands before: when (it holds till the engine has him on it) */
  private takesAt = -1e9;
  /** refined controls are on and he holds a climbable net */
  private net(): boolean {
    return !!this.env?.refined?.() && !!this.env.onNet?.();
  }
  /** refined controls are on and he is hanging from a rope */
  private rope(): boolean {
    return !!this.env?.refined?.() && !!this.env.onRope?.();
  }
  /**
   * the finger's movement over its last moments (up to ~150 ms): how far across and down, over how long, and `sx`, how far it travelled
   * sideways in all (a thumb pumping left and right turns round at the top of its stroke, so across and back can add up to nothing)
   */
  private recent(f: Finger): { mx: number; my: number; ms: number; sx: number } {
    const h = f.hist;
    let sx = 0;
    for (let i = 1; i < h.length; i++) sx += Math.abs((h[i].x ?? f.x) - (h[i - 1].x ?? f.x));
    sx += Math.abs(f.x - (h[h.length - 1].x ?? f.x));
    return { mx: f.x - (h[0].x ?? f.x), my: f.y - h[0].y, ms: Math.max(1, this.now - h[0].t), sx };
  }
  private climbDir: -1 | 0 | 1 = 0;
  private setClimb(d: -1 | 0 | 1) {
    // (a straight flick's climb is not stopped by the resting steering thumb's wobble: CT-5)
    if (d === 0 && this.flickClimbUntil > this.now) return;
    if (d === this.climbDir) return;
    this.climbDir = d;
    this.sink.climb?.(d);
  }

  /** refined controls are on and nothing is near enough to kick: a sideways flick is a run, not a kick */
  private noKick(): boolean {
    return !!this.env?.refined?.() && !(this.env.kickNear?.() ?? true);
  }

  private assistOn(): boolean {
    return !!this.env && this.env.assist();
  }
  /** in the air with a second jump to spare (and none just used) */
  private canAir(): boolean {
    return !!this.env && this.env.assist() && this.env.air() && this.now - this.lastAir > TUNING.airLockMs;
  }
  /** which way a flick that moved `dx` across while rising `rise` px leans: 0 unless it is 20 degrees or more off straight up */
  /** the lean leanOf last measured was `slantDeg` or more, this way (fireJump passes it on: a standing jump carries him, CT-27) */
  private slantSeen: -1 | 0 | 1 = 0;
  private leanOf(dx: number, rise: number): -1 | 0 | 1 {
    this.slantSeen = Math.abs(dx) >= 4 && Math.abs(dx) >= Math.max(0, rise) * Math.tan((TUNING.slantDeg * Math.PI) / 180) ? (dx < 0 ? -1 : 1) : 0;
    if (Math.abs(dx) < 4 || Math.abs(dx) < Math.max(0, rise) * TUNING.leanSlant) return 0;
    return dx < 0 ? -1 : 1;
  }
  /** a jump the finger asked for: `air` marks it as the second jump, so another cannot fire on its heels; `lean`, which way it leaned */
  /**
   * a flick that began straight up (climbing, CT-5) and bends 20 degrees or more over while still quick, within flickLiftMs of landing,
   * or ends in a fresh flick up and over: a leap after all, that way. A flick is decided once it has risen 26 px, often while its start
   * is still straight
   */
  private flickBend(f: Finger, t: number) {
    const rise = f.y0 - f.y;
    let lean = t - f.t0 <= TUNING.flickLiftMs && rise >= TUNING.groundJumpPx ? this.leanOf(f.x - f.x0, rise) : 0;
    // … or a climbing stroke whose last moments are a fresh flick up and over: the steering thumb's own let-go (vineFlick, CT-3)
    if (!lean) {
      const w = this.vineFlick(f);
      if (w) lean = this.leanOf(w.mx, w.rise);
    }
    if (!lean) return;
    this.flickClimbUntil = NaN;
    this.setClimb(0);
    this.fireJump(f, false, lean);
    f.flickClimb = false;
  }
  /** a straight flick on a vine or trunk climbs until this time (ms; Infinity while its finger is down): CT-5 */
  private flickClimbUntil = NaN;
  /** [ENG-W9FIRE] */
  private readonly bt = new BranchThumb();
  private side(): BranchSide | null { return this.env?.branch?.() ?? null; }
  private says(way: BranchWay | null): boolean { if (way) this.sink.branch?.(way); return !!way; }
  /** a finger lies on the glass whose tap or swipe may yet come (a fire that is at him then waits a moment: firePiece.ts) */
  presses(t: number): boolean { return this.bt.presses(t); }
  private readonly pt = new PullThumb();
  /** so far up is a flick (px); where a pull down is quick, a short quick one up is one too */
  private jumpPx(): number { return this.env?.pulls?.() ? Math.min(PULL.hop, TUNING.groundJumpPx) : TUNING.groundJumpPx; }
  private upSpeed(): number { return this.env?.pulls?.() ? Math.min(PULL.upSpeed, TUNING.riseSpeed) : TUNING.riseSpeed; }
  /** a finger lies where it pulled him down to (pullThumb.ts) */
  pullHeld(): boolean { return this.pt.holds(); }
  /** ... or one is on its way down that may yet be a pull */
  pullBegins(t: number): boolean { return !!this.env?.pulls?.() && this.pt.begins(t); }
  /** where he is, a pull down counts at all; and it is the plain one (PULL.plain) */
  private downAsks(): boolean { return !!this.env?.pulls?.() || this.plain(); }
  private plain(): boolean { return !this.env?.pulls?.() && !!this.env?.refined?.() && !!this.env.downs?.(); }
  /** the finger moved, or lifts: has it pulled? (a thumb that only comes home from its flick up says nothing, but on a lamp road) */
  private pull(f: Finger, x: number, y: number, t: number, lifts = false): boolean {
    // (a thumb that has steered him steers till it lifts: as it turns it goes round in an arc, down and across, and for that moment sends him nowhere. Of 7,169 recorded touches 20 ducked him so; 12-29)
    if (f.role === 'mover' && this.heldDir !== 'none' && f.ran === undefined) f.ran = t;
    // (one leaning stroke down passes the few px that send him aside before it is a pull: it is that one stroke still)
    const one = f.ran !== undefined && t - f.ran < 150 && y - f.y0 >= Math.abs(x - f.x0) * 1.5 && this.straight(f);
    const plain = this.plain(), /* (where a tap is worth something it may slide so far, and is still that tap: slidTap) */ slid = plain && !!this.env?.tapSlides?.() && Math.hypot(x - f.x0, y - f.y0) <= TUNING.slidPx;
    const q = this.pt.move(f.id, x, y, t, f.role !== 'ignored' && !slid && this.downAsks(), f.role === 'mover' && (this.heldDir !== 'none' || (plain && f.ran !== undefined)) && !(plain && one), this.env?.ducks?.() ?? true, plain, lifts);
    if (!q || (plain && q === 'home')) return false;
    this.pulled(f, q === 'home'); return true;
  }
  /** all it went aside in its last moments it went one way, not out and back (as a thumb does that turns him) */
  private straight(f: Finger): boolean {
    let to = 0, k = f.trail.length - 1; const end = f.trail[k];
    // (a px or two is a thumb's tremble)
    for (; k > 0; k--) { const d = Math.abs(f.trail[k].x - f.trail[k - 1].x); if (d >= 2) to += d; }
    const from = f.trail.find((q) => this.now - q.t <= 150) ?? f.trail[0];
    return to <= Math.abs(end.x - f.trail[0].x) + 6 && end.y - from.y >= PULL.plain.lifts;
  }
  /** a finger has pulled him down: that is all it said. It is no tap and holds no mega; a lone one may steer from there, and any may flick up */
  private pulled(f: Finger, home: boolean) {
    f.megaDone = true; if (f.jabT !== undefined) { f.jabT = -1e9; this.sink.punchCancel?.(); }
    if (f.role === 'pending' && !this.mover()) { f.role = 'mover'; f.ax = f.x; f.ay = f.y0; }
    if (!home) this.sink.feedback('duck', f.x, f.y); this.sink.pull?.(home);
  }
  private fireJump(f: Finger, air: boolean, lean: -1 | 0 | 1 = 0) {
    // (it pulled him down a moment ago and only comes back up: that is no flick, till it goes past where it began. On a vine up is up)
    if (this.plain() && !this.vine() && this.pt.goesHome(f.id, f.y, this.now, f.riseT0, this.riseFrom(f).speed)) return;
    // [ENG-W9FIRE] (under a branch any flick up is over it, however it leans: never a hop off into the fire)
    if (this.side() === 'under' || this.bt.spent(f.id)) { if (!this.bt.spent(f.id)) this.says('over'); f.jumped = f.role === 'mover' ? f.jumped : true; f.consumed = f.role !== 'mover' || f.consumed; f.ay = f.lowY = f.y; f.riseT0 = NaN; return; }
    // on a vine or a trunk, straight up always climbs, whichever thumb flicks it (Matt, 2026-10-29, polish report CT-5): a second thumb's
    // straight flick let go and leapt. It climbs while the finger is down and `vineFlickClimbMs` after; leaning 20 degrees or more leaps
    if (this.vine() && lean === 0 && !f.flickClimb) {
      f.consumed = true;
      f.flickClimb = true;
      this.flickClimbUntil = Infinity;
      this.setClimb(-1);
      return;
    }
    f.arc = true;
    if (f.role !== 'mover') f.consumed = true;
    else this.lockUntil = this.now + TUNING.lockAfterJumpMs;
    f.jumped = true;
    f.jx = f.x;
    f.fe = this.now;
    f.upTo = this.now + TUNING.bendMs;
    f.ox = NaN;
    f.drag = 0;
    f.bx = f.lowX;
    f.tx = f.x;
    f.tv = 0;
    f.lvT = NaN;
    f.own = false;
    f.pk = f.y;
    f.tr = f.y;
    f.trX = f.x;
    if (air) this.lastAir = this.now;
    this.sink.feedback('jump', f.x, f.y);
    // (the lean the caller just measured, if it was 35 degrees or more that same way; a sideways flick that jumps is well over)
    const slant = lean !== 0 && this.slantSeen === lean ? lean : 0;
    this.slantSeen = 0;
    this.sink.jumpPress(lean, slant);
    this.flies(f);
  }

  private mover(): Finger | undefined {
    for (const f of this.fingers.values()) if (f.role === 'mover') return f;
    return undefined;
  }
  /** another undecided or action finger is down besides `f` */
  private actorOther(f: Finger): boolean {
    for (const o of this.fingers.values()) if (o !== f && (o.role === 'action' || o.role === 'pending')) return true;
    return false;
  }
  private actor(): Finger | undefined {
    for (const f of this.fingers.values()) if (f.role === 'action' || f.role === 'pending') return f;
    return undefined;
  }

  /** THE THUMBS OWNED (thumbs.ts): the owner, and the fingers that are its. One of its fingers still down once it has let go is nobody's */
  private readonly owned = new Set<number>();
  private owner(): ThumbReader | null { return this.env?.thumbs?.() ?? null; }

  down(id: number, x: number, y: number, t: number) {
    this.now = t;
    const o = this.owner();
    if (o) { this.owned.add(id); o.down(id, x, y, t); return; }
    if (this.fingers.has(id)) return;
    this.pushOver();
    this.takesHold();
    if (this.fingers.size) this.roseFirst();
    const f: Finger = { id, role: 'pending', x0: x, y0: y, x, y, t0: t, lx: x, ly: y, ax: x, ay: y, consumed: false, jumped: false, ducked: false, hist: [{ t, y, x }], trail: [{ t, x, y }], tapT0: t, pk: y, tr: y, early: false, megaDone: false, lowY: y, lowX: x, riseT0: NaN, sx: 0, airDown: this.canAir(), trX: x, jx: x, fe: NaN, upTo: NaN, ox: NaN, drag: 0, bx: x, tx: x, tv: 0, lvT: NaN, lvX: x, px: x, py: y, rx: x, ry: y, sideT: NaN, deep: Math.min(x, this.width() - x) };
    // at a side edge: nothing until it moves (CT-16)
    if (x < TUNING.edgePx || x > this.width() - TUNING.edgePx) {
      f.role = 'ignored';
      f.edgeWait = true;
      this.fingers.set(id, f);
      return;
    }
    for (const o of this.fingers.values()) if (this.grips(o, t)) this.hold(o);
    this.pickRole(f, x, y);
    this.fingers.set(id, f); this.pt.down(id, x, y, t); // [ENG-W9FIRE]
    const side = this.side(), way = this.bt.down(id, x, y, t, f.role === 'action', side, !!this.env?.comes?.()); if (side && f.role === 'action') { f.jabT = -1e9; this.says(way); return; } // [ENG-W9FIRE]
    // the action finger punches as it lands (CT-17); a flick or swipe takes it back within the jab's wind-up (jabMoved)
    if (f.role === 'action') {
      f.jabT = t;
      this.sink.feedback('punch', f.x, f.y);
      this.sink.punch(TUNING.jabCancelMs);
    }
  }

  /** a finger that jabbed as it went down moved off too far, too soon, to be a tap: take the jab back (CT-17) */
  private jabMoved(f: Finger, x: number, y: number, t: number) {
    if (f.jabT === undefined || t - f.jabT > TUNING.jabCancelMs || Math.hypot(x - f.x0, y - f.y0) <= TUNING.jabCancelPx) return;
    f.jabT = undefined;
    this.sink.punchCancel?.();
  }

  /** x is on the steering hand's half of the screen (splitAt from that side: mirrored for Right, CT-28) */
  private steerHalf(x: number): boolean {
    const w = this.width();
    return this.env?.steerHand?.() === 'right' ? x > w * (1 - TUNING.splitAt) : x < w * TUNING.splitAt;
  }

  /** a finger just down (or just off a side edge): steering, an action, undecided, or the same hand as the steering thumb */
  private pickRole(f: Finger, x: number, y: number) {
    f.role = 'pending';
    const m = this.mover();
    if (m) {
      // a second finger: ignore it if it is practically on top of the steering thumb
      const d = Math.hypot(x - m.x, y - m.y);
      if (d < TUNING.palmPx) f.role = 'ignored';
      else if (d < TUNING.nearPx) f.nearThumb = true;
      // (the other half's thumb steers only by the arc of its flick: the steering half's has the steering, as it had when that flick was spent)
      else if (m.flew && this.steerHalf(x) && !this.steerHalf(m.x0)) { this.yields(m, this.now); m.arc = true; f.role = 'mover'; }
      else if (this.actor()) f.role = 'ignored';
      else f.role = 'action';
    } else if (this.actor()) {
      // another undecided finger is down already; a left-side touch takes over steering
      const a = this.actor()!;
      if (this.steerHalf(x)) f.role = 'mover';
      // (the one that is down is the steering hand's, undecided since the other half's thumb lifted: it steers, or this one's taps and flicks were lost)
      else if (this.steerHalf(a.x0) && !a.consumed) { a.role = 'mover'; a.ax = a.x; a.ay = a.y; f.role = 'action'; }
      else f.role = 'ignored';
    } else if (this.steerHalf(x)) {
      f.role = 'mover';
    }
  }

  move(id: number, x: number, y: number, t: number) {
    this.now = t;
    const o = this.owner();
    if (o) {
      if (!this.owned.has(id)) { this.owned.add(id); this.fingers.delete(id); this.restate(); o.down(id, x, y, t, true); }
      o.move(id, x, y, t);
      return;
    }
    if (this.owned.has(id)) return;
    const f = this.fingers.get(id);
    if (!f) return;
    if (f.edgeWait) {
      // it moved off the edge: a thumb after all, taken with all it has done so far (a flick that started at the edge keeps its rise)
      if (Math.hypot(x - f.x0, y - f.y0) < TUNING.edgeMovePx) return;
      f.edgeWait = false;
      this.fingers.delete(id);
      this.pickRole(f, f.x0, f.y0);
      this.fingers.set(id, f);
    }
    this.jabMoved(f, x, y, t);
    // the low point a rise starts from: the thumb going down (or holding) moves it; a rise that dawdles starts again from where it is
    const lastT = f.hist[f.hist.length - 1].t;
    if (y >= f.y || !(t - f.riseT0 <= TUNING.riseMs)) {
      f.lowY = f.y;
      f.lowX = f.x;
      f.riseT0 = y < f.y ? Math.max(lastT, t - 34) : NaN;
    }
    if (y >= f.lowY) {
      f.lowY = y;
      f.lowX = x;
      f.riseT0 = NaN;
    }
    // (nothing reported so long: it lay where it was. A browser keeps a finger's first 15 px to itself, and then hands them over in one)
    if (t - lastT >= TUNING.laidMs) { f.lx = f.x; f.ly = f.y; }
    f.sx += Math.abs(x - f.x);
    f.x = x;
    f.y = y;
    f.hist.push({ t, y, x });
    while (f.hist.length > 2 && t - f.hist[0].t > 150) f.hist.shift();
    const b4 = f.trail[f.trail.length - 1];
    if (f.jumped && t > b4.t && t - f.fe < TUNING.overMs && (b4.y - y) / (t - b4.t) >= TUNING.riseSpeed) { f.fe = t; f.ox = NaN; }
    f.trail.push({ t, x, y });
    if (this.liesNow(f)) { f.lx = x; f.ly = y; }
    if (f.role === 'mover' && f.jumped && !f.curl && t > b4.t && t - f.fe < TUNING.creepMs) this.bendsHome(f, b4, t);
    while (f.trail.length > 2 && t - f.trail[0].t > TUNING.duckTrailMs) f.trail.shift();
    f.deep = Math.max(f.deep, Math.min(x, this.width() - x));
    // [ENG-W9FIRE] (its stroke has been answered over or under: it still steers, and nothing else comes of it)
    this.says(this.bt.move(id, x, y, t, this.side()));
    if (this.bt.spent(id)) { f.ay = f.lowY = f.y; f.lowX = f.x; f.riseT0 = NaN; f.hist = [{ t, y, x }]; f.trail = [{ t, x, y }]; if (f.role === 'pending' && !this.mover()) { f.role = 'mover'; f.ax = f.x; } if (f.role !== 'mover') { f.consumed = true; return; } }
    { const on = f.role !== 'ignored' && this.downAsks(); this.pull(f, x, y, t); if (on && f.role !== 'mover' && (this.plain() ? this.pt.pulled(id) : this.pt.pulls(id))) { f.x0 = x; f.y0 = y; f.t0 = t; f.consumed = false; return; }
      // (a thumb that runs him never holds him down, however far it went: he gets up by himself, and runs on)
      if (on && f.role === 'mover' && this.heldDir !== 'none' && !this.pt.lies(id) && (this.plain() ? this.pt.pulled(id) : this.duckOn || this.pt.pulls(id))) f.ay = f.y; } // [ENG-W9FIRE] (what it does next begins where it is)
    if (f.role === 'mover') this.steer(f);
    else if (f.grip) this.wakes(f, t);
    else if (this.takesOver(f, t)) return;
    else if (f.role === 'pending' || f.role === 'action') {
      // (beside the steering thumb the palm rule's flick still counts: a second thumb flicking up and over from there, 45 to 60 degrees,
      // jumped while the palm rule took it, and the ordinary rules want a flick more upright, CT-15)
      if (f.nearThumb && !f.consumed) this.palmFlick(f, t);
      if (f.flickClimb) this.flickBend(f, t);
      else if (!f.consumed || f.jumped) this.judge(f, t, false);
    } else if (f.role === 'ignored') this.palmFlick(f, t);
  }

  /**
   * the rise of a quick flick up from the thumb's last low point: how far up, how far across, and how fast (px per ms). 0 when it is not
   * rising now.
   */
  private riseFrom(f: Finger): { rise: number; across: number; speed: number } {
    if (!Number.isFinite(f.riseT0)) return { rise: 0, across: 0, speed: 0 };
    const rise = f.lowY - f.y;
    return { rise, across: f.x - f.lowX, speed: rise / Math.max(1, this.now - f.riseT0) };
  }

  /**
   * A finger put down close to the steering thumb is ignored (the same hand's knuckle or palm). But one that flicks up, quick and clear,
   * is a thumb jumping: one-thumb players steer and then flick from right beside where they steer (QA v200, 320 x 782 upright: "a flick
   * with the thumb still steering gets eaten"). A palm never sweeps up 34 px in a quarter of a second.
   */
  private palmFlick(f: Finger, t: number) {
    if (f.consumed || t - f.t0 > TUNING.flickLiftMs) return;
    const dx = f.x - f.x0;
    const rise = f.y0 - f.y;
    if (rise >= TUNING.groundJumpPx && rise >= Math.abs(dx) * TUNING.riseSlant && rise / Math.max(1, t - f.t0) >= TUNING.flickLiftSpeed) {
      f.role = 'action';
      f.consumed = true;
      this.fireJump(f, this.canAir(), this.leanOf(dx, rise));
    }
  }

  up(id: number, x: number, y: number, t: number) {
    this.now = t;
    if (this.owned.delete(id)) { this.owner()?.up(id, t); return; }
    const f = this.fingers.get(id);
    if (!f) return;
    this.pull(f, x, y, t, true); this.pt.gone(id); // [ENG-W9FIRE]
    const spent = this.bt.spent(id); this.says(this.bt.up(id, x, y, t, this.side())); if (spent) { f.ay = f.lowY = y; f.riseT0 = NaN; f.hist = [{ t, y, x }]; f.y0 = y; f.x0 = x; f.jabT = -1e9; } // [ENG-W9FIRE]
    if (f.flickClimb) {
      f.x = x;
      f.y = y;
      this.flickBend(f, t);
    }
    if (f.flickClimb) this.flickClimbUntil = t + TUNING.vineFlickClimbMs;
    this.jabMoved(f, x, y, t);
    f.x = x;
    f.y = y;
    this.fingers.delete(id);
    const push = this.liftPush(f);
    if (push) {
      this.setDir(push);
      this.pushEnds = t + TUNING.pushWaitMs;
      this.pushStep = this.env?.steps?.() ?? 0;
      this.lastMoverUp = t;
      this.lastMoverUpX = f.x;
      this.lastMoverUpY = f.y;
      this.next(t);
      return;
    }
    if (f.role === 'mover') {
      // a last look: a flick whose rise ended as it lifted (BEFORE the release below, so the jump it presses is released too)
      if (!f.jumped && !f.ducked) this.moverFlickOnLift(f, t);
      const travel = Math.hypot(f.x - f.x0, f.y - f.y0);
      // (on a climb a nudge that short is neither a push nor a punch, as it always was)
      const nudge = this.heldDir !== 'none' && !this.still() && travel <= TUNING.nudgeTapPx && t - f.t0 <= TUNING.nudgeTapMs && Math.abs(f.x - f.x0) >= Math.abs(f.y - f.y0);
      const stillTap = !f.jumped && !f.flew && !f.ducked && !f.megaDone && ((this.heldDir === 'none' && travel <= TUNING.tapPx && this.tapLong(f, t)) || nudge) && !this.flickedUp(f);
      const wasReplant = f.tapT0 - this.lastMoverUp < TUNING.replantMs;
      // only a finger that really steered or jumped counts as a "thumb that was just lifted". A finger that merely tapped must not:
      // otherwise every tap in a quick run of taps on the left half would look like a re-plant of the one before, and be eaten
      const wasTap = stillTap, was0 = this.heldDir !== 'none' && t - this.dirAt >= TUNING.slidMs; // (ENG-W6MUD: he had hardly begun to go: that was no step)
      this.setDir('none');
      this.setClimb(0);
      // (only when it was ducking: a "duck off" on every lift filled the play log with duck toggles that never were, QA's 279)
      if (this.duckOn) {
        this.duckOn = false;
        this.sink.duck(false);
      }
      if (f.jumped) this.sink.jumpRelease();
      // a finger that started the run and lifts like a flick was a kick all along: quick, long, sideways, then off the glass. This holds
      // on the left half too, where the run starts at once and a flick used to leave only a stutter (speed decides, not the side)
      const edx = f.x - f.x0;
      const eel = Math.max(1, t - f.t0);
      const flicked = !this.noKick() && !f.jumped && !f.ducked && eel <= TUNING.flickLiftMs && Math.abs(edx) >= TUNING.flickPx && Math.abs(edx) >= Math.abs(f.y - f.y0) && Math.abs(edx) / eel >= (f.early ? TUNING.flickLiftSpeed : TUNING.steerFlickSpeed);
      if (flicked) {
        this.sink.feedback('kick', f.x, f.y);
        this.sink.kick(edx < 0 ? -1 : 1);
      }
      if (stillTap && !wasReplant && f.jabT === undefined) this.tapAct(f);
      else if (!stillTap && !wasReplant && !flicked && (!was0 || (travel < TUNING.lieDriftPx && t - f.t0 <= TUNING.lieTapMs))) this.slidTap(f, t); // (ENG-W6MUD)
      if (!wasTap && !flicked && !f.curl) {
        this.lastMoverUp = t;
        this.lastMoverUpX = f.x;
        this.lastMoverUpY = f.y;
      }
      // a finger that was waiting becomes undecided afresh so it can take over steering
      this.next(t);
      return;
    }
    if (f.role === 'ignored') {
      // (a quick flick up as it lifts is a jump from any finger, CT-9; not an edge contact that never moved)
      const fl = !f.consumed && !f.edgeWait ? this.liftFlick(f) : null;
      if (fl) {
        this.fireJump(f, this.canAir(), fl.lean);
        this.sink.jumpRelease();
      } else if (f.jumped) this.sink.jumpRelease();
      return;
    }
    const was = f.consumed;
    // a last look: a flick that ended before it was judged (BEFORE releasing, so what it presses is released too)
    let acted = !was && this.judge(f, t, true);
    // … and the one rule at lift every finger shares: a quick short flick up is a jump (CT-9)
    if (!was && !acted) {
      const fl = this.liftFlick(f);
      if (fl) {
        this.fireJump(f, this.canAir(), fl.lean);
        acted = true;
      }
    }
    if (f.jumped) this.sink.jumpRelease();
    if (f.ducked) this.sink.duck(false);
    if (was || acted) return;
    const dist = Math.hypot(f.x - f.x0, f.y - f.y0);
    if (dist <= TUNING.tapPx && !f.megaDone && f.jabT === undefined && this.tapLong(f, t) && !this.flickedUp(f)) {
      // re-planting the thumb right after steering is not a punch: only if it began after the lift AND near it
      const replant = f.tapT0 >= this.lastMoverUp && f.tapT0 - this.lastMoverUp < TUNING.replantMs &&
        Math.hypot(f.x0 - this.lastMoverUpX, f.y0 - this.lastMoverUpY) < 100;
      if (replant) return;
      this.tapAct(f);
    } else this.slidTap(f, t); // (ENG-W6MUD)
  }
  /** (ENG-W6MUD) a thumb just landed, where a tap is worth something: it slid a little, and may be one */
  private lies(f: Finger): boolean { return this.now - f.t0 < TUNING.lieMs && Math.hypot(f.x - f.x0, f.y - f.y0) < TUNING.lieDriftPx && !!this.env?.tapSlides?.(); }
  /** (ENG-W6MUD) a short touch that slid 14 to 44 px as it landed and came to nothing: down or slantwise it was no tap, no step and no duck, and where a tap is worth something a thumb that is not
   *  quite still got nothing for it. There it is that tap; flicked up it is the hop it was meant for */
  private slidTap(f: Finger, t: number) {
    if (!this.env?.tapSlides?.() || f.jumped || f.flew || f.ducked || f.megaDone || f.edgeWait || f.jabT !== undefined || t - f.t0 > TUNING.tapMs || Math.hypot(f.x - f.x0, f.y - f.y0) > TUNING.slidPx) return;
    // (a flick lifts at once; a thumb that slid up as it landed lies there)
    if (this.flickedUp(f) && t - f.t0 < TUNING.slidFlickMs) { this.fireJump(f, this.canAir()); this.sink.jumpRelease(); } else this.tapAct(f);
  }

  /**
   * A steering finger lifting: was the whole touch a flick that the moves alone did not catch?
   *  - On a vine, a liana or a trunk: one quick stroke up and over (vineFlickMs) lets go, however far over it leans; straight up still
   *    only climbs.
   *  - In the air with a second jump to spare: a fresh touch that rose airUpPx, mostly up, is the second jump, as it is for any other
   *    finger (judge). The steering thumb needed airJumpDy (28 px) there, and Matt's short second flicks (18 to 27 px up in a tenth of a
   *    second, control test 2026-10-26) did nothing, or punched.
   */
  private moverFlickOnLift(f: Finger, t: number) {
    const dx = f.x - f.x0;
    const rise = f.y0 - f.y;
    const el = Math.max(1, t - f.t0);
    if (this.vine()) {
      if (
        el <= TUNING.vineFlickMs && rise >= TUNING.vineFlickRise && Math.abs(dx) >= rise * TUNING.leanSlant &&
        f.sx <= Math.abs(dx) * 1.3 && Math.hypot(dx, rise) / el >= TUNING.vineFlickSpeed &&
        // (and under 45 degrees over, where climbing strokes lean, the same test as a flick while the finger is down: a short climbing stroke
        // that lifted is a climb, CT-3)
        (Math.abs(dx) >= rise || (this.vineLeans(dx, rise, Math.hypot(dx, rise) / el, rise / el) && this.wentFar(f, Math.hypot(dx, rise))))
      ) {
        this.setClimb(0);
        this.fireJump(f, false, this.leanOf(dx, rise));
      }
      return;
    }
    if (this.freshAirFlick(f, el, dx, rise)) {
      this.fireJump(f, true, this.leanOf(dx, rise));
      return;
    }
    // the one rule at lift every finger shares: a quick short flick up is a jump (CT-9: the steering thumb's 30 px flick only stopped him)
    const fl = this.liftFlick(f);
    if (fl) this.fireJump(f, this.canAir(), fl.lean);
  }

  /** a steering finger put down in the air a moment ago that has risen a second jump's worth, mostly up (not a sideways steer) */
  private freshAirFlick(f: Finger, el: number, dx: number, rise: number): boolean {
    if (f.jumped || el > TUNING.flickLiftMs || this.vine() || this.rope()) return false;
    if (!(this.canAir() || (f.airDown && this.now - this.lastAir > TUNING.airLockMs))) return false;
    return rise >= TUNING.airUpPx && rise >= Math.abs(dx) * 0.85;
  }

  /**
   * a finger (not the steering one) whose flick already jumped and that stays on the glass: sinking back a little and flicking up again
   * is the second jump. It used to be spent until lifted, so a thumb that flicked twice without leaving the glass jumped once.
   */
  private airAgain(f: Finger) {
    if (f.y < f.pk && f.tr - f.pk < TUNING.pumpDown) {
      // still on the way up: the peak follows the thumb
      f.pk = f.y;
      f.tr = f.y;
      f.trX = f.x;
      return;
    }
    if (f.y > f.tr) {
      f.tr = f.y;
      f.trX = f.x;
      return;
    }
    const up = f.tr - f.y;
    // (quick, over its last moments: a thumb resting on the glass that sinks and creeps back up is not flicking, CT-24)
    let r0 = f.hist[0];
    for (let i = f.hist.length - 1; i >= 0; i--) {
      r0 = f.hist[i];
      if (this.now - r0.t >= 60) break;
    }
    const vNow = (r0.y - f.y) / Math.max(1, this.now - r0.t);
    if (this.canAir() && f.tr - f.pk >= TUNING.pumpDown && up >= TUNING.pumpUp && up >= Math.abs(f.x - f.trX) * 0.85 && vNow >= TUNING.againSpeed) {
      this.fireJump(f, true, this.leanOf(f.x - f.trX, up));
    }
  }

  /** a tap: always a punch (the fight turns one in the air into a jump kick) */
  private tapAct(f: Finger) {
    if (this.side()) return; // [ENG-W9FIRE] (it has turned him)
    this.sink.feedback('punch', f.x, f.y);
    this.sink.punch();
  }

  /** a finger that was cancelled (not lifted): let go of what it held, and judge nothing */
  cancelFinger(id: number, t: number) {
    if (this.owned.delete(id)) { this.owner()?.up(id, t); return; }
    const f = this.fingers.get(id);
    if (!f) return;
    this.bt.gone(id); this.pt.gone(id); // [ENG-W9FIRE]
    if (f.flickClimb) this.flickClimbUntil = t + TUNING.vineFlickClimbMs;
    if (f.role === 'mover') this.setClimb(0);
    this.fingers.delete(id);
    if (f.jumped) this.sink.jumpRelease();
    if (f.ducked) this.sink.duck(false);
    if (f.role === 'mover') {
      this.setDir('none');
      this.duckOn = false;
      this.sink.duck(false);
      const a = this.actor();
      this.next(t);
      if (a && !a.consumed) a.tapT0 = t;
    }
  }

  /**
   * every touch the browser still reports (a touchstart's e.touches): a finger not among them lost its lift, and is let go now, so a
   * gripping palm or a lift that never came cannot hold the steering until every finger is up (CT-16)
   */
  keepOnly(ids: number[], t: number) {
    for (const id of [...this.fingers.keys(), ...this.owned]) if (!ids.includes(id)) this.cancelFinger(id, t);
  }

  /**
   * The game dropped every held input (a new stage: InputEngine.clearAll). The fingers stay, a thumb still on the glass is still that
   * thumb, but what they had said is forgotten (silently: the input already dropped it), so the steering thumb's next move says its
   * way again. Forgetting the fingers instead (cancelAll) left a thumb held under the title card dead until it was lifted and put
   * down again (audit A, input slice: the held thumb at the start).
   */
  restate() {
    this.flickClimbUntil = NaN;
    this.climbDir = 0;
    this.heldDir = 'none';
    this.duckOn = false;
    // (a thumb held quite still as the stage starts makes no next move: its push sideways is said again at once. READ-1's push at 1-10 that did nothing: it had landed as the level loaded)
    const m = this.owner() ? undefined : this.mover();
    if (m && !this.vine() && Math.abs(m.x - m.ax) > TUNING.moveDead) this.setDir(m.x > m.ax ? 'right' : 'left');
  }

  /** he vaulted off a climb's top whose side `bare` has no ledge (InputEngine.onBareTop): on a trunk a lean does not steer (trunkSide), and
   *  the lean the climb left is no push once he is off it. The steering anchor comes to the thumb, so only a slide from here on runs him */
  bareTop(bare: -1 | 0 | 1) {
    const m = this.mover();
    if (m && bare && this.heldDir === 'none' && (m.x - m.ax) * bare > 0) m.ax = m.x;
  }

  /** the last finger is up: nothing may stay held. (The page's safety net, and the rig's; a push that has only just been said is left to be heard, and ends by itself) */
  allUp() {
    if (!Number.isNaN(this.pushEnds) && !this.fingers.size && !this.owned.size) return;
    this.cancelAll();
  }
  cancelAll() {
    this.pushEnds = NaN;
    for (const id of this.owned) this.owner()?.up(id, this.now);
    this.owned.clear();
    this.flickClimbUntil = NaN;
    this.setClimb(0);
    for (const f of this.fingers.values()) {
      if (f.jumped) this.sink.jumpRelease();
    }
    this.fingers.clear();
    this.bt.clear(); this.pt.clear(); // [ENG-W9FIRE]
    this.setDir('none');
    this.duckOn = false;
    this.sink.duck(false);
    this.sink.jumpRelease();
  }

  /** call a few times a second while any finger is down: drives holds and undecided fingers that stopped moving */
  tick(t: number) {
    this.now = t;
    if (!this.env?.calm?.()) this.says(this.bt.tick(t, this.side())); // [ENG-W9FIRE]
    if (t >= this.pushEnds || (this.env?.steps?.() ?? 0) > this.pushStep) this.pushOver();
    this.takesHold();
    const o = this.owner();
    if (o?.wantsOld && this.fingers.size) { const lie = [...this.fingers.values()]; this.fingers.clear(); this.restate(); for (const f of lie) { this.owned.add(f.id); o.down(f.id, f.x, f.y, t, true); } }
    // a straight flick's climb has run its course (a steering thumb still climbing says so again on its next move)
    if (t >= this.flickClimbUntil) {
      this.flickClimbUntil = NaN;
      this.setClimb(0);
    }
    for (const f of this.fingers.values()) {
      if (f.grip) { this.wakes(f, t); continue; }
      // (a thumb that slid back under the lock and lies still makes no move to say it: it is said as the lock ends)
      if (f.waited && !this.lies(f)) { f.waited = false; if (f.role === 'mover') this.steer(f); } // (ENG-W6MUD: it stays, so it was a push)
      if (f.role === 'mover' && (f.curl || (f.drag && t >= this.lockUntil)) && !this.vine() && !this.rope()) { this.steer(f); continue; }

      if (f.role !== 'mover' && this.takesOver(f, t)) continue;
      if (f.role === 'pending' || f.role === 'action') this.judge(f, t, false);
      if (f.role !== 'mover') continue;
      // (a push that stopped before it had gone on long enough: its thumb makes no more moves to say so)
      if (this.heldDir === 'none' && !Number.isNaN(f.sideT) && this.still() && this.sidePush(f)) { f.ax = f.x - Math.sign(f.x - f.rx) * Math.min(TUNING.reanchor, Math.abs(f.x - f.rx)); this.setDir(f.x > f.rx ? 'right' : 'left'); }
      if (this.restedNow(f) && (Number.isNaN(f.sideT) || this.heldDir !== 'none' || this.climbDir !== 0)) {
        // (where it was that long ago: the first px of a push are in here too)
        let k = f.trail.length - 1;
        while (k > 0 && t - f.trail[k].t < TUNING.restMs) k--;
        f.rx = f.trail[k].x; f.ry = f.trail[k].y; f.sideT = NaN;
      }
    }
  }

  /**
   * THE STEERING HAND'S THUMB IS NEVER DEAD (DIRECT-63's find, 2026-12-24, in every level). A lone thumb on the other half that rested and then slid UP had
   * become the steering one (judge's last rule), and the thumb put down to steer after it got the punching job for as long as it stayed on the
   * glass: he stood, though it pushed. So whoever steers, a thumb that went down on the steering half and pushes sideways takes the steering
   * over; so does one there that is spent or was ignored, with nobody steering. Not before it is too old for a flick, a kick or a leap; never
   * from a thumb of the same half that does more than rest; and not from a thumb that is climbing him. A flick bends over as it ends, and that arc is no push: Matt runs
   * with his right thumb and flicks with his left, which stays on the glass, and he would have turned round in the air (his recordings, #28175)
   */
  private takesOver(f: Finger, t: number): boolean {
    if (f.edgeWait) return false;
    const m = this.mover(), far = Math.abs(f.x - f.px);
    if (far < (f.ducked ? TUNING.takeDuckPx : m && this.heldDir === 'none' ? TUNING.takePx : TUNING.takeFromPx) || far < Math.abs(f.y - f.py) * TUNING.takeSlant || f.arc) {
      if (this.restedNow(f)) { f.px = f.x; f.py = f.y; f.arc = false; }
      return false;
    }
    if (t - f.t0 <= TUNING.decideMs + 40) return false;
    const mine = this.steerHalf(f.x0);
    // (nobody steers: any that is spent or was ignored, on either half, a lone thumb whose flick jumped and that stays too; `judge` has the undecided. Two of one half: from a thumb that
    // only rests. The steering half's: from any but a climbing one. The other half's: only from the hand that holds the phone)
    if (!(!m ? f.role !== 'pending' || f.consumed : mine === this.steerHalf(m.x0) ? this.idle(m) : mine ? this.climbDir === 0 : this.grips(m, t))) return false;
    // (one that only rests, or holds the phone, counts as not there from now on, till it pushes itself: were it the punching one, it would shut the next finger out)
    if (m && (mine === this.steerHalf(m.x0) || !mine)) this.hold(m);
    else if (m) this.yields(m, t);
    if (f.flickClimb) { f.flickClimb = false; this.flickClimbUntil = NaN; }
    if (f.ducked) { f.ducked = false; this.sink.duck(false); }
    f.role = 'mover';
    f.ax = f.px;
    f.y0 = f.y;
    // (a jump it still holds stays held: its anchor lies as far under it as a steering thumb's after its own flick)
    f.ay = f.jumped ? f.y + TUNING.jumpDy : f.y;
    this.steer(f);
    return true;
  }
  /**
   * UP AND OVER IN ONE STROKE, FROM ANYWHERE (READ-1's find, 12-24). A lone finger of the other half whose flick jumped was spent till it lifted: he jumped straight up, and a push that came with the flick was never
   * heard, however long it was held. It has the steering now from its jump on, as one of the steering half always had; only which way it goes waits (`curl`) till it is a push and not the flick's own curl (overPx).
   * The steering half's thumb takes it all the same as it lands (pickRole)
   */
  private flies(f: Finger) {
    if (f.role !== 'pending' || !this.fingers.has(f.id) || this.mover() || this.vine() || this.rope() || this.actorOther(f)) return;
    f.role = 'mover';
    f.consumed = false;
    f.flew = f.curl = true;
    f.ax = f.x0;
    f.ay = f.lowY;
  }
  /** still the curl of its flick, for all one can tell: it sends him no way yet */
  private curls(f: Finger, t: number): boolean {
    return !this.vine() && !this.rope() && (Math.abs(f.x - f.x0) < TUNING.overPx || this.unproved(f, t));
  }
  /** a running thumb slid back under the lock (settles): it may be the curl of its flick, on its way off the glass. He runs on till it is a push */
  private bends(f: Finger, t: number): boolean {
    return t - f.fe < TUNING.overMs || (this.slidHome(f) && this.unproved(f, t));
  }
  /** a running thumb that has just flicked moves (from `b4`): is it the flick's bend yet, or a stroke of its own (bendRise, ownPx)? `jx` is where a slide home is counted from */
  private bendsHome(f: Finger, b4: { t: number; x: number; y: number }, t: number) {
    const s = this.heldDir === 'right' ? 1 : this.heldDir === 'left' ? -1 : 0, ms = Math.min(TUNING.bendGapMs, t - b4.t), home = (b4.x - f.x) * s, across = Math.abs(home), up = b4.y - f.y;
    if (s === 0) return;
    // (a thumb that lies still tells nothing: a gap in its points is a rest, and what comes after it a stroke of its own)
    if (t - b4.t > TUNING.bendGapMs && !f.own && (f.jx - b4.x) * s < TUNING.ownPx) { f.own = true; f.jx = b4.x; f.lvT = NaN; }
    if (!(home > up && home >= ms * TUNING.levelSpeed)) f.lvT = NaN;
    else if (Number.isNaN(f.lvT)) { f.lvT = b4.t; f.lvX = b4.x; }
    if (t - f.lvT >= TUNING.levelMs) {
      if (!f.own) { f.own = true; f.jx = f.lvX; }
    } else if (up >= Math.max(ms * TUNING.bendRise, across * TUNING.bendSlant) && !f.own) {
      f.jx = f.tx = f.x;
      f.tv = across / ms;
      f.upTo = t + Math.max(TUNING.bendMs, Math.min(TUNING.bendGapMs, ms));
    } else if (t <= f.upTo && !f.own) {
      if (across / ms > f.tv * TUNING.bendOn + TUNING.bendOnBy) f.own = true;
      else f.jx = f.x;
    } else if (across < ms * TUNING.levelSpeed && this.creeps(f, t) && !this.slidHome(f)) {
      f.own = true;
      f.jx = f.x;
      f.ax += f.x - b4.x;
    }
  }
  /** it moves, these last 40 ms, no faster than a thumb that comes to rest (creepSpeed) */
  private creeps(f: Finger, t: number): boolean {
    const tr = f.trail;
    let k = tr.length - 1;
    while (k > 0 && t - tr[k].t < 40) k--;
    return Math.abs(f.x - tr[k].x) < 40 * TUNING.creepSpeed;
  }
  /** since its flick's rise ended the thumb went home by a slide of its own, not by the rest of the flick's bend (bendMore) */
  private slidHome(f: Finger): boolean {
    const s = this.heldDir === 'right' ? 1 : this.heldDir === 'left' ? -1 : 0;
    return (f.jx - f.x) * s >= (f.own ? TUNING.ownPx : Math.max(TUNING.overPx, (f.bx - f.tx) * s * TUNING.bendMore)) && s !== 0;
  }
  /** a finger well over after its flick: is it too early to call it a push (overMs, overStillMs, overLateMs)? */
  private unproved(f: Finger, t: number): boolean {
    if (t - f.fe < TUNING.overMs) return true;
    if (Number.isNaN(f.ox)) f.ox = f.x;
    return t - f.fe < TUNING.overLateMs && Math.abs(f.x - f.ox) < TUNING.overPx && !this.calmNow(f, t);
  }
  /** it has hardly moved these last `overStillMs` */
  private calmNow(f: Finger, t: number): boolean {
    const tr = f.trail;
    let d = 0;
    for (let k = tr.length - 1; k > 0 && t - tr[k].t <= TUNING.overStillMs; k--) d += Math.hypot(tr[k].x - tr[k - 1].x, tr[k].y - tr[k - 1].y);
    return d < TUNING.restPx;
  }
  /** the steering finger is off the glass: one that waits is undecided afresh; or steers at once, if it pushes already. (A lazy flick had made the jumping thumb the steering one; the other hand's thumb
   *  came down and pushed, the jumping one lifted, and that push was forgotten: it held left and he stood, as long as it stayed. By real touches on 8-8's toy, ENG-W6LIGHTS) */
  private next(t: number) {
    const a = this.actor();
    if (!a || a.consumed) return;
    if (this.pushes(a)) { a.role = 'mover'; a.ax = a.px; a.ay = a.y0 = a.y; this.steer(a); return; }
    a.role = 'pending';
    a.x0 = a.x;
    a.y0 = a.y;
    a.t0 = t;
  }
  /** it goes sideways from where it last rested, as far as it takes to walk, and that is no flick's arc */
  private pushes(f: Finger): boolean { const far = Math.abs(f.x - f.px); return far > TUNING.moveDead && far >= Math.abs(f.y - f.py) * TUNING.takeSlant && !f.arc && !f.edgeWait && !this.vine(); }
  /** a second finger lands: one that went up till now and is not decided yet was a flick, however lazy (alone it might have been about to steer, and was waited for; and the jump was lost) */
  private roseFirst() {
    if (this.vine() || this.rope() || this.mover()) return;
    for (const f of this.fingers.values()) {
      const rise = f.lowY - f.y;
      if (f.role !== 'pending' || f.consumed || !(rise >= this.jumpPx()) || rise < Math.abs(f.x - f.lowX) * TUNING.riseSlant || rise / Math.max(1, f.trail[f.trail.length - 1].t - f.riseT0) < TUNING.riseSpeed) continue;
      f.consumed = true;
      this.fireJump(f, this.canAir(), this.leanOf(f.x - f.lowX, rise));
    }
  }
  /** the steering thumb only rests: it runs him nowhere, and holds no duck and no climb (a jump it may hold: that goes on till it lifts) */
  private idle(m: Finger): boolean { return this.heldDir === 'none' && this.climbDir === 0 && !this.duckOn && this.restedNow(m); }
  /** it is the hand that holds the phone (gripPx) */
  private grips(f: Finger, t: number): boolean {
    return !f.grip && !f.edgeWait && f.role !== 'ignored' && f.deep <= TUNING.gripPx && t - f.t0 >= TUNING.gripMs && !f.ducked && !f.flickClimb && (f.role === 'mover' ? this.idle(f) : this.restedNow(f));
  }
  private hold(f: Finger) { f.grip = f.role; f.role = 'ignored'; f.px = f.x; f.py = f.y; }
  /** it was a thumb after all: it moves off from where it rested as far as a steer takes. It is what it was, as if it had never been away; a steering thumb of the other half gives way to it */
  private wakes(f: Finger, t: number) {
    const m = this.mover();
    if (Math.max(Math.abs(f.x - f.px), Math.abs(f.y - f.py)) < TUNING.moveDead) { if (this.restedNow(f)) { f.px = f.x; f.py = f.y; } return; }
    const was = f.grip, mine = this.steerHalf(f.x0);
    if (was === 'mover' && m && (!mine || (this.steerHalf(m.x0) && !this.idle(m)))) return;
    f.grip = undefined;
    f.x0 = f.px;
    f.y0 = f.py;
    if (was === 'mover') {
      if (m) this.yields(m, t);
      f.role = 'mover';
      f.ax = f.px;
      f.ay = f.jumped ? f.py + TUNING.jumpDy : f.py;
      this.steer(f);
      return;
    }
    f.consumed = f.jumped;
    f.megaDone = true;
    f.role = m ? 'action' : 'pending';
    f.t0 = t;
    f.jabT = -1e9;
    this.judge(f, t, false);
  }
  /** the thumb that steered is the other hand's again: what it holds it keeps till it lifts (a jump), its next flick counts from here, and it has neither tapped nor rested */
  private yields(m: Finger, t: number) {
    if (this.duckOn) { this.duckOn = false; this.sink.duck(false); }
    m.role = 'action';
    m.consumed = m.jumped;
    m.x0 = m.x;
    m.y0 = m.y;
    m.t0 = t;
    m.jabT = -1e9;
    m.megaDone = true;
  }

  get active(): boolean {
    return this.fingers.size > 0 || this.flickClimbUntil > this.now || !Number.isNaN(this.pushEnds);
  }

  /** where the steering thumb is anchored, and the way it runs him (-1 left, 0 standing, 1 right): the ring on screen (CT-14) */
  steerMark(): { x: number; y: number; dir: -1 | 0 | 1 } | null {
    const m = this.mover();
    if (!m) return null;
    return { x: m.ax, y: m.ay, dir: this.heldDir === 'left' ? -1 : this.heldDir === 'right' ? 1 : 0 };
  }
  /** the finger that steers, and where it is now, across (css px); null: none does. It may send him no way; `lean`: the way it is over all the same (0: none). A thumb that lay still while a piece had
   *  the thumbs leans, and is not heard till it moves a px: its push is as old as any (freshThumb.ts) */
  steerFinger(): { id: number; x: number; lean: -1 | 0 | 1 } | null {
    const m = this.mover();
    if (!m) return null;
    const d = m.x - m.ax;
    return { id: m.id, x: m.x, lean: this.vine() || Math.abs(d) <= TUNING.moveDead ? 0 : d > 0 ? 1 : -1 };
  }

  // ───────────────────────────── steering ─────────────────────────────

  /** on a trunk: the finger's last moments are a fresh, clearly sideways stroke (trunkSidePx, twice as far across as up or down, quick) */
  private trunkSide(f: Finger): boolean {
    const { mx, my, ms } = this.recent(f);
    return Math.abs(mx) >= TUNING.trunkSidePx && Math.abs(mx) >= 2 * Math.abs(my) && Math.abs(mx) / ms >= TUNING.trunkSideSpeed;
  }

  /** the steering thumb's run keeps its way until then (its jump a moment ago: the intent lock) */
  private lockUntil = -1e9;
  /** the steering thumb is flicking up right now (the intent lock): quick, and mostly up, over its last moments */
  private flickingUp(f: Finger): boolean {
    let r0 = f.hist[f.hist.length - 1];
    for (let i = f.hist.length - 1; i >= 0; i--) {
      if (this.now - f.hist[i].t > TUNING.lockTrailMs) break;
      r0 = f.hist[i];
    }
    const rise = r0.y - f.y;
    const el = this.now - r0.t;
    return el > 0 && rise >= 6 && rise / el >= TUNING.lockSpeed && rise >= Math.abs(f.x - (r0.x ?? f.x)) * TUNING.lockSlant;
  }

  /** this very point makes its rise a jump (steer's `quick`): it holds the run's way as the ones after it do, or he was told to stop, and to jump, in one breath */
  private leaps(f: Finger): boolean {
    const q = this.riseFrom(f);
    return !this.duckOn && q.rise >= this.jumpPx() && q.speed >= this.upSpeed() && q.rise >= Math.abs(q.across) * TUNING.riseSlant;
  }
  /** the lock is over: an arc is forgiven, the anchor stays where it came along to; a slide back past overPx counts whole, from where the anchor was. The new `dx` */
  private settles(f: Finger, dx: number): number {
    const drag = f.drag;
    f.drag = 0;
    if (!this.slidHome(f)) return dx;
    f.ax = Math.max(f.x - TUNING.reanchor, Math.min(f.x + TUNING.reanchor, f.ax - drag));
    return f.x - f.ax;
  }
  /**
   * ON A WALL HE DUG A PUSH IS TOLD BY ITS WAY, NOT BY ITS LENGTH OR HASTE (READ-1 on 7-6's claw wall, 12-24: 60 px to the side, held, did nothing; only a quick 40 px did). As far
   * as it takes to walk (moveDead), and twice as far across as up or down, from where the thumb last rested or its climb began or ended: a climbing stroke that leans is none
   */
  private sidePush(f: Finger): boolean {
    const far = Math.abs(f.x - f.rx);
    if (!(far > TUNING.moveDead && far >= 2 * Math.abs(f.y - f.ry))) { f.sideT = NaN; return false; }
    if (Number.isNaN(f.sideT)) f.sideT = this.now;
    if (this.now - f.sideT < TUNING.sideMs) return false;
    if (this.climbDir === 0) return true;
    const { mx, my } = this.recent(f);
    return Math.abs(mx) >= TUNING.sideGoPx && Math.abs(mx) >= 2 * Math.abs(my);
  }
  /** a push to the side that lifts as soon as it is made, between vines side by side and towards one (ENG-W5D; the lead's own thumb on 1-4, 12-31: 60 px in a tenth of a second was a push or nothing, as the page's clock
   *  fell, and 32 px in two tenths never one). Which way, if this was one. One that has pushed already in this touch, climbed, or lay there first is none; one said only just now is said on, or no step of the game would hear it */
  private liftPush(f: Finger): 'left' | 'right' | null {
    if ((f.role !== 'mover' && f.role !== 'pending') || this.mover() || this.climbDir !== 0 || (this.dirAt >= f.t0 && (this.heldDir === 'none' || (this.env?.steps?.() ?? 0) > this.dirStep)) || f.jumped || f.flew || f.ducked || f.megaDone || f.flickClimb || this.now - f.t0 >= TUNING.freshMs) return null;
    const on = this.vine() && !this.env?.fieldTop?.() ? this.env?.onField?.() : null, dx = f.x - f.x0, way = dx > 0 ? 'right' : 'left';
    if (this.heldDir !== 'none' && this.heldDir !== way) return null;
    return on && (on === 'both' || on === way) && Math.abs(dx) >= TUNING.pushLiftPx && Math.abs(dx) >= 2 * Math.abs(f.y - f.y0) ? way : null;
  }
  /** till when that push is said at the most, and the game's step it was said after */
  private pushEnds = NaN;
  private pushStep = 0;
  private pushOver() { if (Number.isNaN(this.pushEnds)) return; this.pushEnds = NaN; if (!this.mover()) this.setDir('none'); }
  private rests(f: Finger) { f.rx = f.x; f.ry = f.y; f.sideT = NaN; }
  /** he holds a wall he dug, and ONLY there is a push told so: on a tree, a vine or a liana a resting thumb that rolls 18 px must not drop him (READ-1 on 5-2 and 1-5; the lead, 12-24), they keep trunkSide's distances */
  private still(): boolean {
    if (!this.vine()) return false; if (this.env?.onDug?.()) return true;
    // (and between vines side by side, of a thumb that has just landed: it pushes. One that lies there and rolls does not mean the next vine)
    const on = this.env?.onField?.(), m = on ? this.mover() : undefined, to = m ? m.x - (Number.isNaN(m.rx) ? m.x0 : m.rx) : 0;
    // (towards a side with no vine it is read as on any trunk)
    return !!m && (on === 'both' || !to || on === (to > 0 ? 'right' : 'left')) && (this.heldDir !== 'none' || this.now - m.t0 < TUNING.freshMs);
  }

  private setDir(d: 'left' | 'right' | 'none') {
    if (d === this.heldDir) return;
    this.heldDir = d; this.dirAt = this.now; /* (ENG-W6MUD) */ this.dirStep = this.env?.steps?.() ?? 0;
    this.sink.move(d);
  }

  /** the slanted rise of a lone finger is over: its jump, with the lean it had */
  private pays(f: Finger): boolean {
    const d = f.due;
    f.due = undefined;
    if (!d || f.jumped || this.env?.air() || this.vine() || this.rope() || this.now - d.t > TUNING.decideMs) return false;
    this.fireJump(f, false, this.leanOf(d.across, d.rise));
    return true;
  }
  private steer(f: Finger) {
    let dx = f.x - f.ax;
    if (dx > TUNING.reanchor) {
      f.ax = f.x - TUNING.reanchor;
      dx = TUNING.reanchor;
    } else if (dx < -TUNING.reanchor) {
      f.ax = f.x + TUNING.reanchor;
      dx = -TUNING.reanchor;
    }
    // hysteresis: starting needs the full dead zone, stopping needs the finger well back inside it
    const stop = TUNING.moveDead * 0.6;
    // on a trunk a steer (which, held, hops him off) starts only on a fresh, clearly sideways stroke: a climbing stroke drifts sideways
    // too, and that steer dropped him off the trunk the moment the thumb stopped (CT-4)
    // (the curl of the flick that brought him here is no push off it: unproved)
    const bent = !!f.flew && this.heldDir === 'none' && this.now - f.fe < TUNING.overMs;
    if (bent) f.sideT = NaN;
    const still = this.still(), was = this.heldDir;
    if (still && !bent && this.sidePush(f)) {
      if (this.heldDir === 'none') { f.ax = f.rx; dx = Math.max(-TUNING.reanchor, Math.min(TUNING.reanchor, f.x - f.rx)); }
    } else if (this.vine() && !this.env?.onSwing?.() && (bent || (!this.net() && !this.trunkSide(f)))) {
      if (this.heldDir === 'none') dx = Math.max(-TUNING.moveDead, Math.min(TUNING.moveDead, dx));
      else if ((this.heldDir === 'right' ? -dx : dx) > TUNING.moveDead) dx = 0;
    }
    // the intent lock: a running thumb flicking up (or that has just jumped) keeps the run's way; the anchor comes along, so the thumb's arc
    // back toward the palm is not read as a stop or a turn once the lock ends either
    // (not on a vine or a rope: there a flick up and over is a let-go, and it goes the way it leans, CT-21)
    if (this.heldDir !== 'none' && !this.vine() && !this.rope() && (this.now < this.lockUntil || (f.jumped ? this.now <= f.upTo : this.leaps(f)) || (f.drag !== 0 && this.bends(f, this.now)) || this.flickingUp(f))) {
      const s = this.heldDir === 'right' ? 1 : -1;
      if (dx * s < TUNING.moveDead) {
        const ax0 = f.ax;
        f.ax = f.x - s * TUNING.moveDead;
        f.drag += f.ax - ax0;
        dx = s * TUNING.moveDead;
      }
    } else if (f.drag) {
      // (he took hold of something meanwhile: a climb reads its thumb its own way, from here)
      if (this.vine() || this.rope()) f.drag = 0;
      else dx = this.settles(f, dx);
    }
    if (f.curl) f.curl = this.curls(f, this.now);
    // (before a vine: more up than across is no run; and a slow rise climbs)
    const foot = this.heldDir === 'none' && !this.vine() && !this.duckOn && this.before() ? this.rises(f) : 0;
    if (foot) dx = Math.max(-TUNING.moveDead, Math.min(TUNING.moveDead, dx));
    // (a quick one is the flick it always was: a hop, and into the vine)
    if (foot === 2 && !f.jumped && this.riseFrom(f).speed < TUNING.riseSpeed) {
      this.takesAt = this.now;
      f.ax = f.x;
      f.ay = f.y + TUNING.slideUpPx;
      this.setClimb(-1);
      return;
    }
    if (f.curl) this.setDir('none');
    else if (this.heldDir === 'none' && this.lies(f)) f.waited = true; // (ENG-W6MUD)
    else if (this.heldDir === 'none') this.setDir(dx > TUNING.moveDead ? 'right' : dx < -TUNING.moveDead ? 'left' : 'none');
    else if (this.heldDir === 'right') this.setDir(dx < stop ? (dx < -TUNING.moveDead ? 'left' : 'none') : 'right');
    else this.setDir(dx > -stop ? (dx > TUNING.moveDead ? 'right' : 'none') : 'left');
    // (a thumb that comes back from a push has stopped him, and turns him no sooner than it would on the ground)
    if (still && was !== 'none' && this.heldDir === 'none') { f.rx = f.ax; f.ry = f.y; f.sideT = NaN; }

    if (this.vine()) {
      this.vineSteer(f);
      return;
    }
    if (this.climbDir !== 0 && this.now - this.takesAt < TUNING.takesMs) return; // (he takes hold: the game has him on it a step from now)
    if (this.climbDir !== 0) this.setClimb(0); // off the vine now (at the top, or let go): the climb is over
    // vertical: the anchor drifts after the finger so a slow slide down or up never piles up into a jump or duck
    let dy = f.y - f.ay;
    if (dy > 70) {
      f.ay = f.y - 70;
      dy = 70;
    } else if (dy < -70) {
      f.ay = f.y + 70;
      dy = -70;
    }
    // sideways drift while steering hard should not duck: it needs to be clearly downward. A thumb that is running
    // tends to roll downward on the glass, and a duck stops the hero dead, so while running it takes a bigger, more
    // downward push to duck, and once ducking, easing the thumb back up or out sideways lets the hero run again.
    const running = this.heldDir !== 'none';
    const startDy = running ? TUNING.duckDy * 1.45 : TUNING.duckDy;
    // on a rope a duck is letting go: it takes a thumb that is moving clearly down now, not one creeping along that has drifted low
    const rope = this.rope();
    const rc = rope ? this.recent(f) : null;
    const ropeDown = !rc || (rc.my > 0 && rc.my >= rc.sx);
    // (and the thumb must be going down, not across: `dx` above is held to the steering anchor's 30 px, so a long diagonal swipe,
    // turning round, read as "more down than sideways" and ducked. Replaying Cheddarbob's fingers (iPhone 393x658, one finger): his
    // duck-ons came from swipes down and across as he turned, 138 px left and 115 down. Over the last 300 ms a duck now has to be
    // mostly down: steeper than 45 degrees standing, than 63 degrees while running. The sideways part is all the sideways travel in that
    // time, so a thumb that ran one way and swept back the other, ending about where it was, is not "straight down")
    let across = 0;
    for (let i = 1; i < f.trail.length; i++) across += Math.abs(f.trail[i].x - f.trail[i - 1].x);
    const downNow = f.y - f.trail[0].y >= across * (running ? TUNING.duckSlantRun : TUNING.duckSlant);
    const cover = !!this.env?.inCover?.();
    const wantDuck = this.duckOn
      ? dy > TUNING.duckDy * 0.6 && !(running && Math.abs(dx) > dy && !cover)
      : cover
        ? dy > TUNING.duckDy * 0.8 && dy > Math.abs(dx) * 0.6
        : dy > startDy && dy > Math.abs(dx) * (running ? 1 : 0.6) && ropeDown && downNow;
    if (wantDuck !== this.duckOn) {
      this.duckOn = wantDuck;
      this.sink.duck(wantDuck);
      // hysteresis: out of a duck, the next one needs a fresh slide down from here, so a thumb wobbling about the line never flickers
      // him up and down (the anchor was where the thumb first went down, and a small slide back down crossed it again)
      if (!wantDuck) f.ay = f.y;
    }
    // a jump needs an upward SPEED (or a really long push): a thumb that slowly creeps up while running, or comes back
    // from a deep duck, is not a jump
    const h0 = f.hist[0];
    const vUp = f.hist.length > 1 ? (h0.y - f.y) / Math.max(1, f.hist[f.hist.length - 1].t - h0.t) : 0;
    const dyJ = f.y - Math.min(f.ay, f.y0); // after a deep duck the anchor sits low: coming back to where the thumb landed is not a jump
    // in the air with a second jump to spare, a shorter slide is enough
    const air = this.canAir();
    const jdy = air ? TUNING.airJumpDy : TUNING.jumpDy;
    // (and a thumb put down in the air a moment ago that goes mostly up is a flick: the same short rise as any other finger's)
    if (this.freshAirFlick(f, this.now - f.t0, f.x - f.x0, f.y0 - f.y)) {
      this.fireJump(f, true, this.leanOf(f.x - f.x0, f.y0 - f.y));
      return;
    }
    // (on a rope a jump is letting go: the thumb must be moving clearly up now, not sweeping along it with a bow in the stroke)
    const ropeUp = !rc || (rc.my < 0 && rc.sx <= -rc.my * TUNING.vineLeapMaxSlant);
    // (and a quick flick up from wherever the thumb has drifted to is a jump too: a thumb steering for a while rolls down the glass,
    // and its flick up then never got back above where it was planted, so the jump was eaten, QA v200 at 5-3's steps)
    const q = this.riseFrom(f);
    const pulls = this.duckOn && !!this.env?.pulls?.(); // [ENG-W9FIRE] (up from a duck as quick as down)
    const quick = !f.jumped && (!this.duckOn || pulls) && q.rise >= (air ? jdy : this.jumpPx()) && q.speed >= this.upSpeed() && q.rise >= Math.abs(q.across) * TUNING.riseSlant && ropeUp;
    if (dyJ < -jdy && !f.jumped && (vUp >= TUNING.slowRise || dyJ < -jdy * 2) && ropeUp) {
      // (with the lean of its rise, as the quick flick below: a hop off a rope or a let-go goes the way it leaned, CT-21)
      this.fireJump(f, air, q.rise > 0 ? this.leanOf(q.across, q.rise) : 0);
    } else if (quick) {
      // (the anchor moves down to the low point, so the thumb held up there keeps the jump held, and the wiggle for the second works)
      f.ay = f.lowY; if (pulls) { this.duckOn = false; this.sink.duck(false); } // [ENG-W9FIRE]
      this.fireJump(f, air, this.leanOf(q.across, q.rise));
    } else if (dy > -TUNING.jumpDy * 0.4 && f.jumped) {
      f.jumped = false;
      this.sink.jumpRelease();
    } else if (f.jumped && this.assistOn()) {
      // one finger can jump twice: after a jump the thumb tracks its peak and the lowest it sank since, and a short wiggle
      // (down a little, then up a little) in the air is the second jump
      // the speed up over the last moments only: over 150 ms the way down is still in the sum, and a wiggle looks as if it went nowhere
      let r0 = f.hist[0];
      for (let i = f.hist.length - 1; i >= 0; i--) {
        r0 = f.hist[i];
        if (this.now - r0.t >= 60) break;
      }
      const vNow = (r0.y - f.y) / Math.max(1, this.now - r0.t);
      if (air && f.tr - f.pk >= TUNING.pumpDown && f.y < f.tr - TUNING.pumpUp && vNow >= TUNING.pumpSpeed) {
        this.lastAir = this.now;
        f.pk = f.y;
        f.tr = f.y;
        this.sink.feedback('jump', f.x, f.y);
        this.sink.jumpPress();
      } else if (f.y < f.pk && f.tr - f.pk < TUNING.pumpDown) {
        // still on the way up (not yet sunk): the peak follows the thumb
        f.pk = f.y;
        f.tr = f.y;
      } else if (f.y > f.tr) f.tr = f.y;
    }
  }
  /** its stroke since it last lay still goes more up than across (1), and has risen far enough, on and on, to be meant (2): a thumb that creeps as it rests does neither */
  private rises(f: Finger): 0 | 1 | 2 {
    const rise = f.ly - f.y, over = Math.abs(f.x - f.lx), t0 = f.trail[0];
    if (rise < 6 || rise < over) return 0;
    // (well over, it is a leap from there: slantDeg)
    return rise >= TUNING.slideUpPx && rise * Math.tan((TUNING.slantDeg * Math.PI) / 180) > over && t0.y - f.y >= TUNING.footPx ? 2 : 1;
  }
  private duckOn = false;
  private wasStill = false;
  /** as he takes hold, what a thumb did till then was no push on the climb (it may be the very one that brought him) */
  private takesHold() {
    const still = this.still();
    if (still && !this.wasStill) for (const f of this.fingers.values()) this.rests(f);
    this.wasStill = still;
  }

  /**
   * On a vine or trunk (refined): the finger is a joystick for climbing. Above where it was planted = climb up, below = climb down, held
   * as long as it stays there; the anchor follows the finger so moving back the other way turns round at once. A quick slide up that
   * leans over by 20 to 50 degrees is a jump, the way Pokey leaves a vine (near-vertical always climbs), and he leaps the way it leans,
   * whatever the steer was a moment before (the end of a pump to the right, then a flick up and left: left). Sideways is steering, on a trunk
   * and on a swinging liana alike: a slide left or right pumps the swing, however quick, and never lets go (it used to be a leap on a
   * swing when it was quick, and Matt's thumb, pumping for petals, let go of the liana again and again, 2026-10-26).
   */
  private vineSteer(f: Finger) {
    if (this.duckOn) {
      this.duckOn = false;
      this.sink.duck(false);
    }
    let dy = f.y - f.ay;
    const reach = 40;
    if (dy > reach) {
      f.ay = f.y - reach;
      dy = reach;
    } else if (dy < -reach) {
      f.ay = f.y + reach;
      dy = -reach;
    }
    // a fresh, quick flick up and over (not straight up, not mostly sideways) jumps off (vineFreshMs and the rest: CT-3)
    // (the slant is also measured on all the sideways travel in the last moments, so a pumping stroke that turns round as it bows up is not a flick)
    const w = f.jumped ? null : this.vineFlick(f);
    if (w) {
      this.setClimb(0);
      this.fireJump(f, false, this.leanOf(w.mx, w.rise));
      return;
    }
    if (f.jumped && dy > -TUNING.jumpDy * 0.4) {
      f.jumped = false;
      this.sink.jumpRelease();
    }
    const climb = dy < -16 ? -1 : dy > 16 ? 1 : 0;
    // on a trunk a climb that starts re-centres the sideways anchor: a climbing stroke a little off vertical used to leave a steer held
    // after it (it only lets go well back inside the dead zone), and a held steer with no climb hopped him off the trunk (CT-4)
    if (climb !== 0 && this.climbDir === 0 && !this.env?.onSwing?.() && !this.net()) {
      f.ax = f.x;
      this.setDir('none');
    }
    if (climb !== this.climbDir) this.rests(f);
    this.setClimb(climb);
  }

  /** the finger's flick as it lifts (CT-9): its last liftFlickMs rose enough, quick enough and mostly up; the lean it had, or null */
  private liftFlick(f: Finger): { lean: -1 | 0 | 1 } | null {
    // (not on a vine or a rope, where letting go has its own rules; nor on the heels of a second jump: airLockMs)
    if (this.vine() || this.rope() || this.now - this.lastAir <= TUNING.airLockMs) return null;
    const tr = f.trail;
    let lo = -1;
    for (let k = tr.length - 1; k >= 0 && this.now - tr[k].t <= TUNING.liftFlickMs; k--) if (lo < 0 || tr[k].y >= tr[lo].y) lo = k;
    if (lo < 0) return null;
    const rise = tr[lo].y - f.y;
    let sx = 0;
    for (let k = lo + 1; k < tr.length; k++) sx += Math.abs(tr[k].x - tr[k - 1].x);
    sx += Math.abs(f.x - tr[tr.length - 1].x);
    const el = Math.max(8, this.now - tr[lo].t);
    if (rise < TUNING.liftFlickPx || rise / el < TUNING.liftFlickSpeed || rise < sx * TUNING.liftFlickSlant) return null;
    return { lean: this.leanOf(f.x - tr[lo].x, rise) };
  }
  /** a press short enough to be a tap: up to tapMs, or longer while no mega has been thrown and the hold has not run out (CT-22) */
  private tapLong(f: Finger, t: number): boolean {
    return t - f.tapT0 <= TUNING.tapMs || t - f.tapT0 < TUNING.holdMs;
  }

  /** the finger is at rest right now: under 6 px of travel in its last 50 ms (a flick just starting is no hold: CT-7) */
  private stillNow(f: Finger): boolean {
    let d = 0;
    const tr = f.trail;
    for (let k = tr.length - 1; k > 0 && this.now - tr[k - 1].t <= 50; k--) d += Math.hypot(tr[k].x - tr[k - 1].x, tr[k].y - tr[k - 1].y);
    return d < 6;
  }

  /** it rests: under restPx in all its moves reported these last restMs (a phone may report a quick sweep in two points far apart: the whole last step counts) */
  private restedNow(f: Finger): boolean {
    let d = 0;
    const tr = f.trail;
    for (let k = tr.length - 1; k > 0 && this.now - tr[k].t <= TUNING.restMs; k--) d += Math.hypot(tr[k].x - tr[k - 1].x, tr[k].y - tr[k - 1].y);
    return d < TUNING.restPx;
  }

  /** it has lain within laidPx for the last laidMs, however it trembled */
  private liesNow(f: Finger): boolean {
    const tr = f.trail;
    for (let k = tr.length - 1; k >= 0; k--) {
      if (Math.abs(tr[k].x - f.x) > TUNING.laidPx || Math.abs(tr[k].y - f.y) > TUNING.laidPx) return false;
      if (this.now - tr[k].t >= TUNING.laidMs) return true;
    }
    return false;
  }

  /** the touch was quick and rose: not a tap (CT-9: an 18 px flick used to punch) */
  private flickedUp(f: Finger): boolean {
    let peak = 0;
    let minY = f.y0;
    const tr = f.trail;
    for (let k = 1; k < tr.length; k++) {
      minY = Math.min(minY, tr[k].y);
      const dt = tr[k].t - tr[k - 1].t;
      if (dt >= 4) peak = Math.max(peak, Math.hypot(tr[k].x - tr[k - 1].x, tr[k].y - tr[k - 1].y) / dt);
    }
    minY = Math.min(minY, f.y);
    return peak >= TUNING.tapPeakSpeed && f.y0 - minY >= TUNING.tapRisePx;
  }

  /** (of a longer touch the last quick bit may be shorter.) Refused for that alone, it is asked again a moment on: shortAt */
  private wentFar(f: Finger, stroke: number): boolean {
    if (Math.max(stroke, Math.hypot(f.x - f.x0, f.y - f.y0)) >= TUNING.vineFlickFar) return true;
    f.shortAt = this.now; return false;
  }
  /** a flick off a vine that went `across` while rising `rise`, `speed` px per ms along its path, leans far enough over to let go (CT-3's buckets) */
  private vineLeans(across: number, rise: number, speed: number, riseSpeed = Infinity): boolean {
    if (speed < TUNING.vineLeapSpeed || riseSpeed < TUNING.vineLeapRiseSpeed) return false;
    return Math.abs(across) >= rise * Math.tan((TUNING.vineLeapDeg * Math.PI) / 180);
  }
  /**
   * a fresh flick up and over that lets go of the vine: from some point of its path in the last `vineFreshMs` to now (a quick flick that
   * starts straight and bends over is judged on its bend), how far up and across. Null when there is none.
   */
  private vineFlick(f: Finger): { rise: number; mx: number } | null {
    const tr = f.trail;
    // (a flick over in all but its length a moment ago: now it is long enough, and leans still)
    if (f.shortAt !== undefined && this.now - f.shortAt <= TUNING.vineFreshMs) {
      const rise = f.y0 - f.y, mx = f.x - f.x0;
      if (Math.hypot(mx, rise) >= TUNING.vineFlickFar && Math.abs(mx) >= rise * Math.tan((TUNING.vineLeapDeg * Math.PI) / 180)) return { rise, mx };
    }
    // (all the sideways travel of its last ~150 ms against all its rise then: a stroke pumping the swing that bows up at its end is no flick,
    // however a piece of it reads; the old rule's guard)
    const rc = this.recent(f);
    if (rc.sx > -rc.my * TUNING.vineLeapMaxSlant) return null;
    let sx = 0;
    for (let i = tr.length - 2; i >= 0 && this.now - tr[i].t <= TUNING.vineFreshMs; i--) {
      sx += Math.abs(tr[i + 1].x - tr[i].x);
      const rise = tr[i].y - f.y;
      const mx = f.x - tr[i].x;
      const ms = Math.max(1, this.now - tr[i].t);
      if (rise > TUNING.jumpDy && this.vineLeans(mx, rise, Math.hypot(mx, rise) / ms, rise / ms) && sx <= rise * TUNING.vineLeapMaxSlant && !this.climbedBefore(f, tr[i].t) && this.wentFar(f, Math.hypot(mx, rise))) {
        return { rise, mx };
      }
    }
    return null;
  }
  /** in the `vineClimbedMs` before `t0` the finger was climbing: rising, slower than a flick moves (a climb that bends over, not a fresh flick) */
  private climbedBefore(f: Finger, t0: number): boolean {
    const tr = f.trail;
    // (from where this quick stroke began: back from t0 while the finger was moving as fast as a flick)
    let s = tr.length - 1;
    while (s > 0 && tr[s].t > t0) s--;
    while (s > 0 && Math.hypot(tr[s].x - tr[s - 1].x, tr[s].y - tr[s - 1].y) / Math.max(1, tr[s].t - tr[s - 1].t) >= TUNING.vineLeapSpeed) s--;
    t0 = tr[s].t;
    let a = -1, b = -1;
    for (let k = 0; k < tr.length; k++) {
      if (a < 0 && tr[k].t >= t0 - TUNING.vineClimbedMs) a = k;
      if (tr[k].t <= t0) b = k;
    }
    if (a < 0 || b <= a) return false;
    const rise = tr[a].y - tr[b].y;
    return rise >= TUNING.vineClimbedPx && Math.hypot(tr[b].x - tr[a].x, rise) / Math.max(1, tr[b].t - tr[a].t) < TUNING.vineLeapSpeed;
  }

  // ───────────────────────────── flicks, taps, holds, and undecided fingers ─────────────────────────────

  /** returns true if the finger did something this call */
  private judge(f: Finger, t: number, lifting: boolean): boolean {
    if (f.consumed) {
      if (f.jumped && !lifting) this.airAgain(f);
      return false;
    }
    const dx = f.x - f.x0;
    const dy = f.y - f.y0;
    const el = Math.max(1, t - f.t0);
    const ax = Math.abs(dx);
    const ay = Math.abs(dy);

    // on a vine or trunk (refined): a lone finger that moves takes over at once as the climbing finger; nothing vertical is a jump or duck
    if (this.vine() && !lifting && f.role === 'pending' && !this.mover() && Math.hypot(dx, dy) >= 12) {
      f.role = 'mover';
      f.ax = f.x0;
      f.ay = f.y0;
      this.steer(f);
      return true;
    }
    // a flick is fast: recognised at once if it is very fast, or when the finger lifts soon after a quick sweep
    const window = lifting ? TUNING.flickLiftMs : TUNING.decideMs + 40;
    if (el <= window) {
      const sp = lifting ? TUNING.flickLiftSpeed : TUNING.flickSpeed;
      const upish = dy < 0 && ay >= ax * 0.85;
      if (ay >= (upish ? this.jumpPx() : TUNING.flickPx * 0.9) && (upish || (dy > 0 && ay >= ax)) && ay / el >= sp * 0.75) {
        f.consumed = true;
        if (dy < 0) {
          this.fireJump(f, this.canAir(), this.leanOf(dx, -dy));
        } else {
          f.ducked = true;
          f.arc = true;
          this.sink.feedback('duck', f.x, f.y);
          this.sink.duck(true);
        }
        return true;
      }
      if (ax >= TUNING.flickPx && !upish && ax >= ay && ax / el >= sp) {
        if (this.noKick()) {
          // on a swinging vine, the other thumb's quick sideways flick lets go and leaps the way it was flicked
          if (this.vine() && this.env?.onSwing?.() && f.role === 'action') {
            f.consumed = true;
            this.slantSeen = dx < 0 ? -1 : 1;
            this.fireJump(f, false, dx < 0 ? -1 : 1);
            return true;
          }
          // nothing to kick, and the flick rises as it goes: the other thumb's flick up and well over is a jump (a flick 55 degrees over
          // did nothing at all, QA v200: "a flick must always jump")
          if (f.role === 'action' && !this.vine() && dy < 0 && ay >= 24 && ay >= ax * TUNING.flickJumpSlant) {
            f.consumed = true;
            this.slantSeen = dx < 0 ? -1 : 1;
            this.fireJump(f, this.canAir(), dx < 0 ? -1 : 1);
            return true;
          }
          // nothing to kick: a lone finger flicking sideways wants to run that way, so it steers from where it began
          if (f.role === 'pending' && !this.mover() && !lifting) {
            f.role = 'mover';
            f.early = true;
            f.ax = f.x0;
            f.ay = f.y0;
            this.steer(f);
            return true;
          }
          return false;
        }
        f.consumed = true;
        this.sink.feedback('kick', f.x, f.y);
        this.sink.kick(dx < 0 ? -1 : 1);
        return true;
      }
    }

    // jump help: a finger that is not steering and goes UP is a jump, fast or not. In the air with a second jump to spare a short move
    // is enough; on the ground it takes a proper slide (a slow slide up by a second finger used to do nothing at all)
    if (dy < 0 && this.assistOn()) {
      const air = this.canAir();
      // on the ground only for a finger beside a steering thumb: a lone finger that slides up slowly is about to steer, and takes that path
      if ((air || f.role === 'action') && ay >= (air ? TUNING.airUpPx : TUNING.slideUpPx) && ay >= ax * 0.85) {
        this.fireJump(f, air, this.leanOf(dx, -dy));
        return true;
      }
    }

    // the punching thumb's flick up, on the ground, whatever jump help says (it is for the second jump, jumpHelp.ts): as quick as the steering thumb's own (steer: a rise of
    // groundJumpPx at riseSpeed). With help off, as it is unless chosen, one slower than flickSpeed that stayed on the glass did nothing at all: 90 px up in 170 ms (ENG-W5JOIN's lost flick)
    // (and one that rested there undecided before the steering thumb landed is the punching one too)
    // (and a lone one, that nobody can tell yet from one about to steer: it does both. It was waited for, and one that went over at once ran and never jumped, READ-1; clearly up only: a slanted one is `due`. With something near enough to kick nothing is: a kick's stroke rises too, as it begins)
    if (!lifting && !this.env?.air() && !this.vine() && !this.rope()) {
      const q = this.riseFrom(f), lone = f.role === 'pending' && !this.mover();
      // (the other thumb of one that steers: as high, and as slow, as that one's own flick may be; steer's jumpDy. READ-2 and the lead, 12-28: it was asked for twice the haste, and four flicks in ten were lost)
      const high = !lone && q.rise >= TUNING.jumpDy && this.recent(f).my / this.recent(f).ms <= -TUNING.slowRise;
      const up = high || (q.rise >= this.jumpPx() && q.speed >= this.upSpeed()), over = Math.abs(q.across);
      if (up && q.rise >= over * (lone ? TUNING.loneSlant : TUNING.riseSlant)) {
        this.fireJump(f, false, this.leanOf(q.across, q.rise));
        return true;
      }
      // (creeping on by a pixel or two is not rising)
      if (lone && (f.due ? q.rise - f.due.rise > (this.now - f.due.t) * 0.06 : up || (q.rise >= TUNING.jumpDy && q.speed >= TUNING.dueSpeed)) && q.rise >= over * 0.85 && this.noKick()) f.due = { t: this.now, rise: q.rise, across: q.across };
      if (lone && f.due && this.now - f.due.t >= TUNING.dueMs && this.pays(f)) return true;
    }

    if (lifting) return false;

    // a lone undecided finger that is clearly sliding sideways steers at once, anywhere on the screen: the moment it has slid moveDead
    // (16 px), as a finger on the steering half does (polish report CT-8, step 2; it waited 60 ms and 18 px, and before step 1 with Jump
    // help off 210 ms). Only mostly sideways: a stroke going up or down is still judged as a flick first, so it is never misread as a run
    if (f.role === 'pending' && !this.mover() && el >= TUNING.earlyDragMs && ax >= TUNING.earlyDragPx && ax >= ay * 1.2 && !this.actorOther(f)) {
      f.role = 'mover';
      f.early = true;
      f.ax = f.x0;
      f.ay = f.y0;
      this.steer(f);
      return true;
    }

    // undecided and now clearly a drag: this finger steers (only a pending one, and only if nobody else does)
    if (f.role === 'pending' && el > TUNING.decideMs && Math.hypot(dx, dy) > TUNING.dragPx && !this.mover()) {
      f.role = 'mover';
      f.ax = f.x0;
      f.ay = f.y0;
      this.steer(f);
      return true;
    }
    // a long drag by an action finger while steering is going on elsewhere is just a wobble: let it be
    // a still finger held down: mega (but not while the last one is still cooling down: the thumb waits, and it goes off the moment it can)
    // (nor by a second finger of the hand that holds the phone, at the same edge)
    if (!f.megaDone && !f.nearThumb && el >= TUNING.holdMs && !(f.deep <= TUNING.gripPx && [...this.fingers.values()].some((o) => o.grip && o.x0 < this.width() / 2 === f.x0 < this.width() / 2)) && Math.hypot(dx, dy) <= TUNING.holdPx && this.stillNow(f)) {
      if ((this.env?.megaReady && !this.env.megaReady()) || this.side() /* [ENG-W9FIRE] (there it is a tap that lasts) */) return false;
      f.megaDone = true;
      // the mega never uses the finger up: a thumb that was only resting can still steer if it slides, and still jump if it flicks (a
      // second thumb used to be spent until lifted, so the flick after a rest did nothing: CT-7)
      this.sink.feedback('mega', f.x, f.y);
      this.sink.mega();
      return true;
    }
    return false;
  }
}
