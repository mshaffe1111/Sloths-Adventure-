/**
 * gait — a giant that WALKS ON A SCRIPT and listens when it stops (the rule a stage is built on: move while it moves, be still when
 * it stops; a stage says it in its own words, and the giant's data may have it said again, GaitDef.remind). Gentle and blind: it never hunts and never chases (it is no predators/core.ts hunter); it walks its
 * own way whatever he does. What it does to him is one thing: when it hears him move in a stop, it turns its head (the tell), stamps,
 * and the quake knocks him back to the last firm print he passed. Never a heart.
 *
 * THE SCRIPT (GaitBeat, a list a setting): it walks `steps` footfalls, then stops for that beat's own time (a short sniff, a long
 * listen, a look back along the path; a beat marked `half` is the half-step: a foot lifts as if to walk and comes straight back down
 * on its own print, no ground gained, and it stops again where a walk was due: the rhythm breaking).
 * The list runs round and round. Past `far` px it marks time: its feet still fall, in place, so the rhythm never ends while he is on
 * its stretch (standing still until it has gone is no way through).
 *
 * A STOP, second by second (GaitSet):
 *   the last foot lands ......... the stop begins (the head has been lifting for `announce` s: the stop is announced)
 *   + grace ..................... the listen window OPENS. A move he began before this is never punished: a walk has the grace to come to
 *                                 rest (flown: gaitFlight.test.ts), a jump that lands inside the grace has SETTLE to stop sliding,
 *                                 and a jump or fall still in the air is forgiven until he lands and has had the grace again
 *   ... listening ............... a move it hears is a MISS: the stretch's first is spared (`spare`: a rumble, the threads flash);
 *                                 after that the head turns for `tell` s (never under TELL_MIN), then the stamp
 *   end - shut .................. the window SHUTS: a move that jumps the walk by a few frames is not heard, so a stop that is ending
 *                                 never punishes; a tell begun inside the window holds the stop until its stamp has landed, so a
 *                                 stamp never lands while it walks
 *   the first foot lifts ........ it walks (he may move from the lift, `stepS` before the foot lands)
 *
 * THE CLOSING (GaitClosing): the script run once, then it STANDS. He holds still `hold` s (a move only starts the count again: nothing
 * is taken at the end of the story), it lowers its head and sniffs, walks off, and its last footfall is a stamp that breaks the wall
 * piece it is pointed at; it walks on out and is gone.
 *
 * NOSE TO NOSE (GaitClosing.nose): the closing where it comes from BEHIND him, and IT COMES TO HIM (ENG-33R; Matt, 12-07, stuck
 * against the wall: a new player knows no place to wait). It walks no script: from where it sets off it walks on toward him, and
 * wherever he is, from its `from` to the wall's face, it stands with a front foot a stride short of him and its head over him (its
 * MARK, markOf: one stride past its lead, midway between the front foot down and the next place a front foot lands; its last one or two
 * steps are cut to fit him, comeOn). The sign shows as its head comes up over him. The hold counts only while he is still AT its mark,
 * and once he has been still there for the grace it LISTENS: a move is a miss as in any stop (the stretch's first spared; then the
 * tell, the stamp in place and back to the last firm print). If he goes on ahead of its nose it comes on to him again, its head up;
 * behind its nose (it does not walk back) nothing counts and no sign shows until he comes forward under it. Held, it lowers its nose
 * to him, then walks on OVER him, every foot on the one line of prints its stand set (none comes down within its reach of him), and
 * the front foot that comes down within a stride of its wall is its stamp: as near the wall's face as leaves him clear (offPace), so
 * by the wall it may stamp with him under its belly. A falling foot counts as on any stretch only as it comes to him (the piece:
 * its shadow first); from its sniff on its feet tread no one: he walks as it walks on over him and out (the lead's ruling, ENG-33R).
 *
 * THE REST (GaitDef.sleeps): a stretch that ends in sleep. When he is past it, it walks on to its path's end with no more stops (it
 * hears nothing now), settles down over GAIT_REST.lie s and sleeps there: scenery he may pass, it does nothing to him. Unset, a giant
 * whose stretch is over stands where it is, as it always did.
 *
 * ONE BODY, SEVERAL STRETCHES (GaitDef.after): a stretch may be walked by the body of the stretch before it. That body walks to its
 * path's end, sleeps or stands there, and when he comes to the next stretch it gets up (GAIT_REST.rise s, less if it was still lying
 * down; he may move) and walks on from where it is, the foot that was next to lift lifting first, on the same one line of prints. One beat, one body on the screen.
 *
 * IT KEEPS TO HIM (KEEP_IN; the lead's bar for 3-3, 12-07: "it never leaves him"): on its script, walking the way he goes and ahead of
 * him, it never walks on while the whole of it is out of his view. It stands, all four feet down, its head turned back along its path
 * to him, NOT listening (a stand, not a stop: he may move), and walks on once enough of it is back in his view. And while none of its
 * body is in his view it hears nothing (no miss, no stamp; outOfView: GaitLink.unseen and .shown, the piece measures them with the
 * engine's own view for every giant): a stop he comes up on has the announce and the grace again before it listens.
 *
 * THE SIGN NEAR HIM (hushOf): what is on HIS screen, by him, says whether it walks or has stopped to listen, its head in view or not.
 * The drawer draws it over him; an honest bot reads the same number.
 *
 * THE RULE SAID AGAIN (GaitDef.remind, REMIND): after his 2nd put-back on one stretch, then every 3rd more, the guide says the
 * stretch's line (the piece, PieceHost.say: on every help setting).
 *
 * THE DARK (GaitDef.fromDark, intoDark): one creature walking a circle is laid as several bodies, and only one of them is ever there.
 * A body that comes OUT OF THE DARK is nothing at all until he comes to its stretch, then walks in from past the edge of the view; one
 * that goes INTO THE DARK walks on past its stretch and its path's end and is gone for good the step the whole of it is out of the
 * view. Nothing ever appears or goes on the screen. The piece tells the script what the view shows (GaitLink).
 *
 * Its footfalls are the beat other pieces read (footBeat.ts, by the name its data gives). Pure (no canvas, no engine): pieces/gaitPiece.ts runs it on the piece
 * hook. No stage id, world number, seed or x: a stage's data says where it walks.
 */

export type GaitSetting = 'normal' | 'easy';

/** the shortest head-turn before a stamp (s): the fairness floor, both settings (checkGait) */
export const TELL_MIN = 0.5;
/** s a landing has to come to rest before it can be heard (flown, gaitFlight.test.ts: he is at rest within 3 frames of lifting his
 *  thumb or of landing, both settings; a jump begun a few frames before a stop landed 2 frames before the window opened, still sliding,
 *  and was heard: J4 and J6 of the jump sweep on Normal) */
export const SETTLE = 0.2;
/** Pokey's DRAWN standing height (world px): the inventory's measure of every piece (art/inventory.ts pokeyUnits; heroSprite.ts
 *  HERO_UNITS x HERO_SPRITE_SCALE; gaitDraw.test.ts holds this to both) */
export const HERO_DRAWN = 89.1;
/** how tall a giant with no `tall` of its own stands (px): FIVE times his drawn height (3-3.md; Matt's "to scale with Pokey") */
export const TALL_UNSET = 5 * HERO_DRAWN;
/** how tall this giant stands (px) */
export const tallOf = (def: Pick<GaitDef, 'tall'>): number => def.tall ?? TALL_UNSET;
/** the shortest a foot's shadow shows on its print before it lands (s), both settings: the fairness floor of a falling foot */
export const SHADOW_MIN = 0.6;
/** the shortest time from a foot's lift to its landing (s): its shadow shows SHADOW_MIN before it lands, so a step is never shorter */
export const STEP_MIN = SHADOW_MIN;
/** a foot's sole, half its width, as a share of how tall the giant stands: under it as it lands, he is knocked back */
export const FOOT_HALF = 0.06;
/** the rest: s it takes to settle down into sleep, s to get up again, and how tall it lies as a share of how tall it stands */
export const GAIT_REST = { lie: 1.6, rise: 1.4, low: 0.62 } as const;

export type StopKind = 'sniff' | 'listen' | 'look';

/** IT KEEPS TO HIM: it walks on again once this share of how tall it stands of its body (from its hindmost foot) is back in his view
 *  (GaitLink.shown: its hind legs and its rump), so he sees what he follows and it does not stop and go at the view's edge */
export const KEEP_IN = 0.45;
/** THE RULE SAID AGAIN: the put-back on one stretch the line is said after first, and every how many more (2, 5, 8, ...) */
export const REMIND = { first: 2, every: 3 } as const;
/** is the line said after this put-back (counted from 1, on one stretch)? */
export const remindsOn = (n: number): boolean => n >= REMIND.first && (n - REMIND.first) % REMIND.every === 0;

/** one beat of the script: `steps` footfalls, then a stop of `stop` s (0: none, it walks straight on into the next beat) */
export interface GaitBeat {
  steps: number;
  stop: number;
  /** what the stop looks like (the body's drawer; the camera eases out on a 'look'): a short sniff, a long listen, a look back */
  kind?: StopKind;
  /** the half-step: this beat's feet lift and come back down on their own prints, half as hard, no ground gained (the rhythm
   *  breaks: a step that is not one, and a stop where a walk was due). Its prints stay the one fixed line */
  half?: true;
}

/** one setting's numbers. Easy is never harder (checkGait) */
export interface GaitSet {
  /** s from a foot's lift to its landing: the time between its footfalls */
  stepS: number;
  /** s before a stop begins that its head starts to lift (the stop is announced; never longer than a step) */
  announce: number;
  /** s after a stop begins before it listens */
  grace: number;
  /** s its head is turned toward him before the stamp */
  tell: number;
  /** s before a stop's end the listen window shuts */
  shut: number;
  /** misses spared on this stretch before one costs (a rumble; the beat's `flashes`) */
  spare: number;
  /** s before a foot lands that its shadow shows on its print (never over a step; never under SHADOW_MIN) */
  shadow: number;
  /** s it stands after a stamp before the stop goes on, and the least it then listens (once he has had the grace again): a stop that
   *  holds for a stamp always listens again after it, so a thumb held down is stamped again and never walks on */
  after: number;
  beats: readonly GaitBeat[];
  /** the closing's hold (s he must be still while it stands) */
  hold?: number;
}

export interface GaitPrint { x: number; y: number }

/** the closing: after the script, run once (see the file's head) */
export interface GaitClosing {
  /** s its head is down, sniffing, after his hold */
  sniff: number;
  /** footfalls from where it stands at its path's end to the wall: the last one is the stamp that breaks it. NOSE TO NOSE: with its
   *  `x` and `far` it only says where the wall's stamp lands (wallLead); the footfalls are as many as its stand over him leaves */
  steps: number;
  /** the wall piece its last stamp breaks: that platform's id */
  wall: number;
  /** footfalls it walks on past the wall before it is gone */
  out: number;
  /** NOSE TO NOSE (the file's head): it comes from behind him and he waits ahead of it, at the mark (noseMark), under its nose.
   *  Unset: he holds anywhere on its stretch and a move only starts the count again, as it always was */
  nose?: true;
}

/** one giant on one stretch of a stage (GeneratedStage.gaits) */
export interface GaitDef {
  id: number;
  /** the name of the footfall beat it writes (footBeat.ts: a thread or a frog laid with the same name moves on its steps). The giants
   *  of one stage that are one creature, a stretch each, share a name */
  beat: string;
  /** where its lead foot stands as the stretch starts, the y of the floor it walks, and the way it walks */
  x: number;
  y: number;
  dir: 1 | -1;
  /** px its body moves each footfall, and how far it walks before it marks time (px) */
  stride: number;
  far: number;
  /** how tall it stands (px). Unset: five times his drawn height (TALL_UNSET; painted art brings its own drawn size) */
  tall?: number;
  /** HIS stretch, the way he travels it: it sets off when he first comes past `from`, and its script ends when he is past `to` */
  from: number;
  to: number;
  /** he is heard only with his feet in this band of height (y of the top, y of the bottom): unset, at any height. A ledge over the
   *  band is a safe place to watch it from */
  band?: readonly [number, number];
  /** the firm prints he is knocked back to, each a respawn point once he has passed it. Unset: every `firmEvery`th (2nd) of the
   *  prints its feet land on along his stretch (a front foot lands on every second stride's place, and a hind foot after it on the
   *  same print), at the giant's floor */
  prints?: readonly GaitPrint[];
  firmEvery?: number;
  /** it WALKED IN: this many strides of its prints lie on the floor behind the stance it starts in (a whole number, 0 unset). The
   *  marks that lead him to it, and the seats of a frog line behind it (frogLine.ts: the frogs live in the prints) */
  trail?: number;
  normal: GaitSet;
  easy: GaitSet;
  closing?: GaitClosing;
  /** its stretch ends in SLEEP: past it, it walks on to its path's end, lies down and sleeps there (the file's head). Never with a
   *  closing (that giant walks off and is gone). Unset: it stands where it is when its stretch is over */
  sleeps?: true;
  /** ONE BODY: this stretch is walked by the body of the gait with this id, after that one's stretch (the file's head; gaitsFaults
   *  holds the two to one line of prints). Unset: a body of its own */
  after?: number;
  /** OUT OF THE DARK: until he comes to its stretch it is not there at all (nothing of it is drawn, it lays no print, hears nothing,
   *  no foot of it falls). Then it WALKS IN from past the edge of the view: from `x`, or, where `x` would show, from a whole number of
   *  FOUR strides further back along its own line (GaitLink.back: it walks in to `x` with no stop, and its script starts there). It
   *  hears nothing until some of it is in view, and it waits while another body of its beat is about. Never `after`, never a `trail` */
  fromDark?: true;
  /** THE RULE SAID AGAIN (REMIND): the line the guide says after his 2nd put-back on this stretch, and every 3rd more. Unset: none */
  remind?: string;
  /** INTO THE DARK: past its stretch it walks on to its path's end with no more stops (it hears nothing now), and from there THE DARK
   *  CLOSES OVER IT as it walks on: it dims away over DARK_S, then it is GONE for good (darkOf; out of the view it is gone at once).
   *  On a closing: the same after its `out` footfalls. Never with `sleeps` or a stretch after it (gaitsFaults). Unset: it stands */
  intoDark?: true;
}

/**
 * wait   before he has come to its stretch: it stands
 * walk   a foot is in the air; he may move
 * stop   stopped (grace, listening, shut: the file's head)
 * tell   it heard him: its head is turned toward him
 * stamp  the stamp has landed and he is back on a print; it stands a moment
 * rest   he is past its stretch: it stands and hears nothing
 * home   he is past its stretch and it sleeps there or another stretch follows: it walks on to its path's end, hearing nothing
 * settle it is lying down (GAIT_REST.lie s); asleep: it sleeps, until the stretch after this one wakes its body
 * rise   the body it takes over was asleep: it is getting up (GAIT_REST.rise s; he may move), then it walks
 * stand, sniff, off, gone: the closing
 */
export type GaitPhase = 'wait' | 'walk' | 'stop' | 'tell' | 'stamp' | 'rest' | 'home' | 'settle' | 'asleep' | 'rise' | 'stand' | 'sniff' | 'off' | 'gone';

export interface GaitState {
  phase: GaitPhase;
  /** s into the phase */
  t: number;
  /** which beat of the script it is on (counted on past the list's end: the list runs round) */
  beat: number;
  /** footfalls landed in this walk, and in all */
  step: number;
  feet: number;
  /** which of its four feet is next to lift (counted up: mod 4, the drawer's order): every footfall but a half-step's moves it on, so
   *  the foot of a half-step lifts again for the real step after it */
  foot: number;
  /** px its lead foot has moved from `x`, along its way */
  moved: number;
  /** this stop's length (s), and s into it the listen window opens (moved on by a spared miss, a landing, a stamp) */
  stopLen: number;
  listenFrom: number;
  /** whether a move was in the air when the window opened: null until it opens; true while that jump or fall is still in the air */
  carried: boolean | null;
  /** he was in the air on the step before (a landing is told by it) */
  air: boolean;
  /** misses still to be spared on this stretch */
  spares: number;
  /** the last firm print he passed (an index into printsOf; -1: none yet) and where he stood when the stretch began */
  last: number;
  entry: GaitPrint;
  /** the closing: s he has been still while it stands, and whether its wall is broken */
  held: number;
  broke: boolean;
  /** NOSE TO NOSE, its walk off: it STANDS for him (NOSE_KEEP: he has fallen too far behind its hindmost foot), all four feet
   *  down, and `fresh`: a step of its walk off has just begun (the one moment it may stand instead). Unset: it walks */
  kept?: boolean;
  fresh?: boolean;
  /** IT KEEPS TO HIM (KEEP_IN): a step of its script's walk has just begun (`lifts`: the one moment it may stand for him instead), and
   *  it has just walked on after standing for him (`unkept`: its head swings back from him through that step). While it stands for
   *  him (`kept`, above) `t` counts the s it has stood */
  lifts?: boolean;
  unkept?: boolean;
  /** NOSE TO NOSE, IT COMES TO HIM (comeOn, offPace): the stride of the step in the air (px; its last steps to him and its stamp at the
   *  wall may be shorter or longer than a stride), the footfalls it means to take to stand over him (0: none planned), whether it has
   *  stood for him (from then its head stays up as it comes on to him), and the footfall of its walk off that is its stamp at the wall
   *  (every closing: unset until it is known) */
  pace?: number;
  come?: number;
  over?: boolean;
  wallAt?: number;
  /** NOSE TO NOSE: s it has been in his view coming to him (its head lifts over the announce as it comes into view: comeUp); in its
   *  walk off before its stamp, how far its head has come up for him gone on ahead of its nose, in s (up and down over the announce) */
  eye?: number;
  /** NOSE TO NOSE, its walk off: s it has stood for its follower this time (NOSE_KEEP: never longer than the closing's hold) */
  stood?: number;
  /** A FOOT THAT GAINS NO GROUND NEVER WAITS FOR HIM (stepGait's walk): this step is a STILL step: the foot due would come down on its
   *  own print (a half-step's, or one marking time) and he could be under it before it is down (GaitLink.nearing), so it does not lift:
   *  all four feet stand, and the step passes on its own clock (the script goes on; marking time, the next foot takes the next step) */
  still?: boolean;
  /** this step's foot, lifted to come down on its own print, found him under it (GaitLink.under: he was set down there, by a put-back
   *  or a respawn): it takes a WHOLE step instead, a stride on as any step of its walk, its shadow showing its full lead there first */
  whole?: boolean;
  /** HE OBEYED (ENG-33V; the lead's ruling, 8:36 PM 12-08, ENG-33R's for the closing carried to every giant that walks toward him): no miss
   *  was heard in its last stop (`stopMiss`: its misses as that stop began). Unset: it has not stopped yet on his stretch. A walk on that
   *  follows a stop he moved in treads as it always did */
  obeyed?: boolean;
  stopMiss?: number;
  /** ONE WHO OBEYS IS NEVER TROD: it stopped with the walk's last foot raised over him (held at HOLD_U of its step); it finishes that
   *  step when it walks again */
  up?: boolean;
  /** (the walk's last foot, he standing under it: drawn held high until its stop begins on time, then `up`) */
  upNext?: boolean;
  /** ONE WHO OBEYS IS NEVER TROD: s this step's foot has been held up for him standing (a pause under it): a step's time at most */
  paused?: number;
  /** counted for the tests and the recorder */
  misses: number;
  sparedN: number;
  stamps: number;
}

/** what the gait reads of him on a step */
export interface GaitHero {
  x: number;
  /** his feet */
  y: number;
  grounded: boolean;
  /** in the air: not on the ground and holding nothing (a jump, a fall) */
  airborne: boolean;
  /** moving, as stillness.ts reads it (stillness.ts `moving`): at a walk or more, climbing, creeping along a rope, or in the air */
  moving: boolean;
}

export type GaitEvent =
  | { kind: 'start' }
  /** a foot lands. `step`: a foot of its walk came down on its print (false: the tell's stamp, in place) */
  | { kind: 'footfall'; x: number; weight: number; step: boolean }
  | { kind: 'stop'; stop: StopKind }
  | { kind: 'spared' }
  | { kind: 'tell' }
  | { kind: 'stamp'; x: number; to: GaitPrint }
  | { kind: 'print'; at: GaitPrint }
  | { kind: 'stir' }
  | { kind: 'sniff' }
  | { kind: 'break'; wall: number; x: number }
  /** its script is over (he is past its stretch); it begins to lie down; the body it takes over begins to get up */
  | { kind: 'end' }
  | { kind: 'lie' }
  | { kind: 'wake' }
  /** NOSE TO NOSE, unseen: it has kept up with him, `by` px further on along its way, every foot with it (comeOn) */
  | { kind: 'catch'; by: number };

/** what a stretch is told of the stretches its body shares (ONE BODY; the piece makes one a giant, once): the state of the stretch
 *  before it, and whether another follows it */
export interface GaitLink {
  prev?: GaitState;
  next?: boolean;
  /** THE DARK (GaitDef.fromDark, intoDark; the piece says these each step, for those giants alone): the whole of what is drawn of it
   *  is outside the view now; another body of its beat is still about; and how far back along its line it must set off from to walk
   *  in from past the view's edge (px, a whole number of FOUR strides, so its feet stand at `x` as they would have; 0: from `x`) */
  unseen?: boolean;
  held?: boolean;
  back?: number;
  /** IT KEEPS TO HIM (the piece says it each step, for every giant, with `unseen`): how much of its body, from its hindmost foot to
   *  its head's reach, is in the view (px) */
  shown?: number;
  /** NOSE TO NOSE (the piece says it each step, for that closing alone): how far behind its hindmost foot his middle will be once
   *  the step it is about to take is down (px, the way it walks; under 0: he is ahead of that foot) */
  behind?: number;
  /** NOSE TO NOSE (the piece, each step, that closing alone): how far on it could stand and the whole of its drawn box still be out
   *  of the view behind him (px, the way it walks; under 0: some of it is in the view, or it is ahead) */
  ahead?: number;
  /** A FOOT THAT GAINS NO GROUND NEVER COMES DOWN ON HIM, AND NEVER WAITS FOR HIM (the piece says these each step, every giant, of the
   *  foot that is next to lift or is in the air: gait.ts reads them only where that foot comes down on its own print): he is within its
   *  reach of that foot's print, on its floor (`under`); he is, or could be at his top speed, within its reach of it before a step's
   *  time is out, at any height (`nearing`) */
  under?: boolean;
  nearing?: boolean;
  /** ONE WHO OBEYS IS NEVER TROD (the piece says it each step, every giant; gait.ts reads it only for one that walks TOWARD him): he is
   *  within its reach of the print the foot in the air comes down on a whole stride on, on its floor: where it would tread him */
  lands?: boolean;
}

/** a step's float sum may fall a hair short of a boundary: every boundary is read with this much give */
const EPS = 1e-9;

export const setOf = (def: GaitDef, easy: boolean): GaitSet => (easy ? def.easy : def.normal);

/** (`foot`: which of its four feet lifts first, footOfStart: a body that walked a stretch before this one goes on with the next foot) */
export const newGait = (def: GaitDef, easy: boolean, foot = 0): GaitState => ({
  phase: 'wait', t: 0, beat: 0, step: 0, feet: 0, foot, moved: 0, stopLen: 0, listenFrom: 0, carried: null, spares: setOf(def, easy).spare, air: false,
  last: -1, entry: { x: def.from, y: def.y }, held: 0, broke: false, misses: 0, sparedN: 0, stamps: 0,
});

/** the way HE travels its stretch */
export const travelOf = (def: GaitDef): 1 | -1 => (def.to >= def.from ? 1 : -1);
/** how far along its stretch a place is, the way he travels it (px; under 0 before it, over its length past it) */
export const along = (def: GaitDef, x: number): number => (x - def.from) * travelOf(def);
export const stretchLen = (def: GaitDef): number => Math.abs(def.to - def.from);

/** where its lead foot stands */
export const gaitX = (def: GaitDef, s: GaitState): number => def.x + def.dir * s.moved;

/** the stride the foot in the air is taking (px): none on a half-step and once it marks time (it comes down on its own print),
 *  0 when no foot is in the air */
export function strideNow(def: GaitDef, set: GaitSet, s: GaitState): number {
  if (s.phase === 'off') return s.pace ?? def.stride;
  if (s.phase === 'home') return def.intoDark ? def.stride : Math.min(def.stride, Math.max(0, def.far - s.moved));
  if (s.phase !== 'walk') return 0;
  if (def.closing?.nose) return s.pace ?? def.stride;
  if (walkingIn(s)) return def.stride;
  // (a still step: no foot is in the air. A whole step: the foot that found him under it walks on, a stride, as any step)
  if (s.still) return 0;
  if (s.whole) return def.stride;
  const b = set.beats.length ? set.beats[s.beat % set.beats.length] : undefined;
  return b?.half ? 0 : Math.min(def.stride, Math.max(0, def.far - s.moved));
}

/** the beat it is on (the list runs round; a closing's runs once) */
export const beatOfGait = (set: GaitSet, s: GaitState): GaitBeat | undefined => (set.beats.length ? set.beats[s.beat % set.beats.length] : undefined);

/** OUT OF THE DARK: is it still walking in to where its stretch starts (GaitDef.fromDark, set off from further back: `moved` under 0)?
 *  A plain walk, a footfall every step, no stop: its script starts at its `x`, as the row says, wherever it set off from */
export const walkingIn = (s: Pick<GaitState, 'phase' | 'moved'>): boolean => s.phase === 'walk' && s.moved < -EPS;

/** INTO THE DARK: s the dark takes to close over one that walks off (it dims from whole to nothing as it walks on) */
export const DARK_S = 1.8;
/** the footfalls its walk into the dark takes at most, on either setting (it is gone as the dark closes, part way through the last) */
export const darkStrides = (def: Pick<GaitDef, 'normal' | 'easy'>): number => Math.ceil(DARK_S / Math.min(def.normal.stepS, def.easy.stepS) - EPS);
/**
 * how far the dark has closed over it (0: whole .. 1: gone): for one that goes INTO THE DARK, from its path's end as it walks on
 * past its stretch, or from a closing's `out`th footfall as it walks off; DARK_S from start to end. 0 for every other giant
 */
export function darkOf(def: GaitDef, set: GaitSet, s: Pick<GaitState, 'phase' | 't' | 'moved' | 'step' | 'wallAt'>): number {
  if (!def.intoDark) return 0;
  if (s.phase === 'gone') return 1;
  const on = s.phase === 'home' ? ((s.moved - def.far) / def.stride) * set.stepS + s.t
    : s.phase === 'off' && def.closing && s.wallAt !== undefined ? (s.step - s.wallAt - def.closing.out) * set.stepS + s.t : 0;
  return Math.min(1, Math.max(0, on / DARK_S));
}
/**
 * where the lead foot of one that walks off stands at the last (world x): a closing's, past its wall and its `out` footfalls; one
 * that goes into the dark, past its path's end; both, the footfalls the dark takes to close. Undefined: it stands or sleeps
 */
export function walkOffEnd(def: GaitDef): number | undefined {
  if (!def.closing && !def.intoDark) return undefined;
  const n = (def.closing ? def.closing.steps + def.closing.out : 0) + (def.intoDark ? darkStrides(def) : 0);
  // (NOSE TO NOSE: its stamp's foot comes down within a stride and a half past the wall's place, offPace)
  return def.x + def.dir * (def.far + n * def.stride + (def.closing?.nose ? 1.5 * def.stride : 0));
}

/** is it walking (a foot in the air)? */
/** (a nose-to-nose closing standing for its follower has no foot in the air: NOSE_KEEP; nor has a still step, GaitState.still) */
export const walking = (s: GaitState): boolean => (s.phase === 'walk' || s.phase === 'off' || s.phase === 'home') && !s.kept && !s.still;

/** how far down it lies (0 standing .. 1 lying asleep): eased, down over GAIT_REST.lie s and up over GAIT_REST.rise s */
export function lying(s: Pick<GaitState, 'phase' | 't'>): number {
  const ease = (u: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, u)));
  return s.phase === 'asleep' ? 1 : s.phase === 'settle' ? ease(s.t / GAIT_REST.lie) : s.phase === 'rise' ? 1 - ease(s.t / GAIT_REST.rise) : 0;
}

/** the stretch whose body this one takes over, and the one that takes over this one's (ONE BODY), among a stage's giants */
export const bodyBefore = (defs: readonly GaitDef[], def: GaitDef): GaitDef | undefined => (def.after === undefined ? undefined : defs.find((d) => d.id === def.after && d !== def));
export const bodyAfter = (defs: readonly GaitDef[], def: GaitDef): GaitDef | undefined => defs.find((d) => d.after === def.id && d !== def);
/** which of its four feet lifts first on this stretch (0 for a body of its own): the stretch before left its stance a foot on for
 *  every stride it walked, so the next to lift is the rearmost, as in any walk */
export function footOfStart(defs: readonly GaitDef[], def: GaitDef): number {
  let n = 0;
  for (let d = bodyBefore(defs, def), guard = 0; d && guard < defs.length; d = bodyBefore(defs, d), guard++) n += Math.round(d.far / d.stride);
  return ((n % 4) + 4) % 4;
}

/**
 * the firm prints of a stretch, in the order he passes them: the def's own, or every `firmEvery`th (2nd) of the prints its feet land
 * on that lies on his stretch, at the giant's floor
 */
export function printsOf(def: GaitDef): GaitPrint[] {
  const len = stretchLen(def);
  let list: GaitPrint[];
  if (def.prints) list = def.prints.map((p) => ({ x: p.x, y: p.y }));
  else {
    list = [];
    // (its feet land on the odd strides' places, behind where its lead stands as well as ahead: the line of prints runs the whole
    //  stretch. From the first of them on his stretch, every `firmEvery`th)
    const every = 2 * Math.max(1, def.firmEvery ?? 2), kEnd = Math.round(def.far / def.stride);
    let k = -Math.ceil(Math.abs(def.x - def.from) / def.stride) - 1;
    if (Math.abs(k % 2) !== 1) k -= 1;
    while (k <= kEnd && (along(def, def.x + def.dir * k * def.stride) < 0 || along(def, def.x + def.dir * k * def.stride) > len)) k += 2;
    for (; k <= kEnd; k += every) list.push({ x: def.x + def.dir * k * def.stride, y: def.y });
  }
  return list.filter((p) => along(def, p.x) >= 0 && along(def, p.x) <= len).sort((a, b) => along(def, a.x) - along(def, b.x));
}

/**
 * every print its feet land on along its way (world x, in the order it walks them): a front foot lands on every second stride's
 * place and a hind foot after it on the same print, so this one line is all the ground a foot ever comes down on. From the stance it
 * starts in (`back` px behind its lead: its body's length and a foot's step) to its path's end and `on` strides past it (a closing's
 * walk off)
 */
export function usedPrints(def: Pick<GaitDef, 'x' | 'dir' | 'stride' | 'far'>, back: number, on = 0): number[] {
  const out: number[] = [];
  const k0 = -Math.ceil(back / def.stride), k1 = Math.round(def.far / def.stride) + on;
  for (let k = k0; k <= k1; k++) if (Math.abs(k % 2) === 1) out.push(def.x + def.dir * k * def.stride);
  return out;
}

/** ONE WHO OBEYS IS NEVER TROD: how far through its step a foot held up for him stands (gaitDraw.ts gaitLook: sin(pi * 0.6) = 0.95 of its
 *  lift's height, 65% of the way to its print); a foot already further on when he comes is held where it is */
export const HOLD_U = 0.6;
/** on its script's walk, walking TOWARD him (its way against the way he travels its stretch): never a closing, never walking in */
export const towardHim = (def: GaitDef, s: GaitState): boolean => !def.closing && def.dir !== travelOf(def) && !walkingIn(s);

/**
 * HE KEEPS BEHIND IT (the piece, GaitPiece.keepBehind; ENG-33V): where he stands short of its hindmost foot (`rear`, its foot's middle;
 * `gap` px short of it), or null: the way is open. Only one that walks the way he goes and has its path still to walk holds him: up and
 * on its script, getting up, or on its walk home to its bed; never a closing, never one walking in out of the dark, and not past its
 * path's end (marking time there, the way under it is open). Over its back (a ledge higher than it is tall) he passes; a jump
 * does not carry him over its hind legs. By Dot's rule: when it walks,
 * he walks after it; when it stops, he is stopped behind it. Never ahead of it and out of its sight, where it hears nothing
 */
export function behindOf(def: GaitDef, s: GaitState, rear: number, gap: number, y: number): number | null {
  if (def.closing || def.dir !== travelOf(def) || walkingIn(s)) return null;
  const ph = s.phase;
  if (ph !== 'walk' && ph !== 'stop' && ph !== 'tell' && ph !== 'stamp' && ph !== 'stand' && ph !== 'rise' && ph !== 'home') return null;
  if (s.moved >= def.far - EPS) return null;
  if (y < def.y - tallOf(def)) return null;
  return rear - def.dir * gap;
}

/** is the listen window open at `t` s into a stop of `len`? (grace .. len - shut; a stop too short for a window never listens) */
export const listening = (set: GaitSet, s: GaitState): boolean => s.phase === 'stop' && s.carried !== true && s.t >= s.listenFrom - EPS && s.t < s.stopLen - set.shut - EPS;

/** how far its head has lifted for the stop that is coming or on (0 low .. 1 up): the announce, for the drawer and an honest bot */
export function headUp(set: GaitSet, s: GaitState): number {
  if (s.phase === 'stop' || s.phase === 'tell' || s.phase === 'stamp' || s.phase === 'stand') return 1;
  // (a still step, GaitState.still, is a step of its script like any other: a stop that is coming is announced through it)
  if (s.phase !== 'walk' || walkingIn(s) || s.kept) return 0;
  const b = beatOfGait(set, s);
  if (!b || !(b.stop > 0)) return 0;
  // (s until this walk's last foot lands)
  const left = (b.steps - s.step) * set.stepS - s.t;
  return set.announce > 0 && left < set.announce ? 1 - left / set.announce : 0;
}

/** the least stop left after a stamp (s): the grace again, `after` s of listening, and the shut. (With only `after` left, Easy's
 *  1.2 s was shorter than its grace and its shut together: the stop never listened again, and a held thumb walked out after one stamp:
 *  flown on the toy row) */
export const afterStamp = (set: GaitSet): number => set.grace + set.after + set.shut;

/** he is on its stretch, at a height it hears */
function onStretch(def: GaitDef, h: GaitHero): boolean {
  const a = along(def, h.x);
  if (a < 0 || a > stretchLen(def)) return false;
  return !def.band || (h.y >= def.band[0] && h.y <= def.band[1]);
}

function beginStop(set: GaitSet, s: GaitState, len: number, t: number): void {
  s.phase = 'stop';
  s.t = t;
  s.stopLen = len;
  s.listenFrom = set.grace;
  s.carried = null;
}

/** a foot lands: its place moves a stride on (none on a half-step, none once it marks time), and the beat is told. It never takes ground
 *  back: a whole step taken past its path's end (GaitState.whole) stays taken, and it marks time there (capped back to `far`, its body
 *  jumped a stride back and its next foot came down two strides from where its shadow showed, ENG-33U) */
function footfall(def: GaitDef, s: GaitState, out: GaitEvent[], weight: number, stride: number, cap: number): void {
  s.moved = Math.max(s.moved, Math.min(cap, s.moved + stride));
  s.step += 1;
  s.feet += 1;
  if (weight !== 0.5) s.foot += 1;
  out.push({ kind: 'footfall', x: gaitX(def, s), weight, step: true });
}

/** the print a stamp knocks him back to: the last firm one he passed, or where he stood when the stretch began */
export const knockTo = (def: GaitDef, s: GaitState, prints: readonly GaitPrint[]): GaitPrint => (s.last >= 0 ? prints[s.last] : s.entry);

/**
 * One fixed step. Writes what happened into `out` (emptied first; nothing is made on a quiet step). `prints` is printsOf(def), made
 * once by the caller.
 */
export function stepGait(def: GaitDef, set: GaitSet, s: GaitState, h: GaitHero, dt: number, prints: readonly GaitPrint[], out: GaitEvent[], link?: GaitLink): void {
  out.length = 0;
  advance(def, set, s, h, dt, prints, out, link);
  s.air = h.airborne;
}

/** at its path's end with its script over: it lies down to sleep, or stands */
function bedDown(def: GaitDef, s: GaitState, out: GaitEvent[]): void {
  s.t = 0;
  if (def.sleeps) { s.phase = 'settle'; out.push({ kind: 'lie' }); } else s.phase = 'rest';
}

/** its script is over and it has somewhere to be (it sleeps, or another stretch takes its body on): it walks to its path's end, a
 *  footfall every step and no stop, then lies down or stands; settling, it is asleep GAIT_REST.lie s on */
function bed(def: GaitDef, set: GaitSet, s: GaitState, dt: number, out: GaitEvent[], link?: GaitLink): void {
  // (INTO THE DARK: it walks on past its path's end as the dark closes over it, and is gone for good when it has closed; the step
  //  the whole of it is out of the view it is gone at once. Followed and kept in view, it used to walk on for ever)
  if (def.intoDark && s.phase === 'home' && (link?.unseen || darkOf(def, set, s) >= 1)) { s.phase = 'gone'; s.t = 0; return; }
  s.t += dt;
  if (s.phase === 'settle') {
    if (s.t >= GAIT_REST.lie - EPS) { s.phase = 'asleep'; s.t = 0; }
    return;
  }
  while (s.phase === 'home' && s.t >= set.stepS - EPS) {
    s.t -= set.stepS;
    footfall(def, s, out, 1, def.stride, def.intoDark ? Infinity : def.far);
    if (!def.intoDark && s.moved >= def.far - EPS) bedDown(def, s, out);
  }
}

function advance(def: GaitDef, set: GaitSet, s: GaitState, h: GaitHero, dt: number, prints: readonly GaitPrint[], out: GaitEvent[], link?: GaitLink): void {
  if (s.phase === 'gone' || s.phase === 'rest' || s.phase === 'asleep') return;
  // (INTO THE DARK, a closing's walk off: gone when the dark has closed over it)
  if (s.phase === 'off' && def.intoDark && darkOf(def, set, s) >= 1) { s.phase = 'gone'; s.t = 0; out.push({ kind: 'end' }); return; }
  if (s.phase === 'home' || s.phase === 'settle') { bed(def, set, s, dt, out, link); return; }
  const a = along(def, h.x);
  if (s.phase === 'wait') {
    if (a < 0) return;
    // (ONE BODY: its body is not there to set off until the stretch before is over and it has walked to that path's end. Asleep
    //  there it gets up; still lying down, it gets up from as far down as it has got: he never has to wait for it to fall asleep)
    const prev = link?.prev;
    if (prev && prev.phase !== 'rest' && prev.phase !== 'asleep' && prev.phase !== 'settle') return;
    // (OUT OF THE DARK: one creature, one body: it does not come while another body of its beat is still about; and it sets off from
    //  past the view's edge, a whole number of four strides back along its own line of prints)
    if (def.fromDark) {
      if (link?.held) return;
      s.moved = -(link?.back ?? 0);
    }
    s.entry = { x: h.x, y: h.grounded ? h.y : def.y };
    out.push({ kind: 'start' });
    if (prev && prev.phase !== 'rest') {
      s.phase = 'rise';
      s.t = prev.phase === 'settle' ? GAIT_REST.rise * (1 - Math.min(1, prev.t / GAIT_REST.lie)) : 0;
      out.push({ kind: 'wake' });
    } else if (set.beats.length || def.closing?.nose) { s.phase = 'walk'; s.t = 0; s.step = 0; s.lifts = true; } else { s.phase = 'stand'; s.t = 0; s.held = 0; }
  }
  // (the firm prints he has passed, standing: each is where a stamp puts him back, and a respawn point. A print is never won inside a
  //  stop: one passed there counts only once the giant walks again, so a stamp always puts him back where he stood when the stop began
  //  or before it. Without that, a thumb held down through every stop was knocked back less far than it ran between stamps, and walked
  //  the stretch: flown on the toy row, 4 stamps and out in 13.8 s)
  if (h.grounded && s.phase !== 'stop' && s.phase !== 'tell' && s.phase !== 'stamp') while (s.last + 1 < prints.length && along(def, prints[s.last + 1].x) <= a) out.push({ kind: 'print', at: prints[++s.last] });
  // (past its stretch: the script is over. A closing has no way past: its wall stands at the end until the stamp)
  // (NO FOOT LANDS ON A PRINT WHOSE SHADOW HAS NOT SHOWN ITS FULL LEAD: a half-step's foot in the air, its shadow on its own print,
  //  comes down there first; the walk on then starts with a whole step. Turned into the walk on in the air it came down a stride on,
  //  on a print whose shadow had shown for as little as a frame: 30 of 12,748 footfalls, Normal, the pass of `to` swept)
  const goesOn = !!(def.sleeps || link?.next || def.intoDark);
  if (!def.closing && a > stretchLen(def) && !(goesOn && s.phase === 'walk' && !walkingIn(s) && beatOfGait(set, s)?.half)) {
    out.push({ kind: 'end' });
    if (goesOn) {
      // (a foot in the air comes down first; one that is not walking lifts its first foot now)
      const stepping = s.phase === 'walk';
      s.phase = 'home';
      s.step = 0;
      s.carried = null;
      if (!stepping) { s.t = 0; if (!def.intoDark && s.moved >= def.far - EPS) bedDown(def, s, out); }
    } else {
      s.phase = 'rest';
      s.t = 0;
    }
    return;
  }
  s.t += dt;
  switch (s.phase) {
    case 'rise':
      if (s.t >= GAIT_REST.rise - EPS) {
        const over = s.t - GAIT_REST.rise;
        if (set.beats.length || def.closing?.nose) { s.phase = 'walk'; s.t = over; s.step = 0; s.lifts = true; } else { s.phase = 'stand'; s.t = 0; s.held = 0; }
      }
      break;
    case 'walk': {
      // (NOSE TO NOSE: no script, it comes to him)
      if (def.closing?.nose) { comeOn(def, set, s, h, out, dt, link); break; }
      // (IT KEEPS TO HIM: asked as a step of its script begins, and each step while it stands for him)
      if (s.kept || s.lifts) {
        s.lifts = false;
        if (keeps(def, s, h, link)) {
          if (!s.kept) { s.kept = true; s.t = 0; }
          break;
        }
        if (s.kept) { s.kept = false; s.unkept = true; s.t = 0; }
        // (a step begins. A FOOT THAT GAINS NO GROUND NEVER COMES DOWN ON HIM, AND NEVER WAITS FOR HIM: where the foot due would come
        //  down on its own print (a half-step, or marking time at its path's end) and he is, or could be at his top speed, within its
        //  reach of that print before the step is out, it does not lift: a STILL step, all four feet down, on the step's own clock.
        //  ENG-33R kept that foot where it was and held the step's clock while he was in its reach: the careful player who stood a pace
        //  behind its hind foot at the half-step, as still as Dot's rule asks, saw it stop dead and stood, and both waited for good, 6
        //  of 32 runs of 3-3 on Normal (ENG-33U))
        s.whole = false;
        s.paused = 0;
        s.upNext = false;
        s.still = !walkingIn(s) && strideNow(def, set, s) === 0 && !!link?.nearing;

      }
      // (lifted, it found him under it all the same (he was set down there): it never comes down on him, and never waits: it takes a
      //  whole step instead, a stride on, and its shadow shows its full lead on that print before it lands)
      if (!s.still && !s.whole && !walkingIn(s) && !!link?.under && strideNow(def, set, s) === 0) {
        s.whole = true;
        s.t = Math.min(s.t, set.stepS - set.shadow);
      }
      // (ONE WHO OBEYS IS NEVER TROD: walking TOWARD him, the foot in the air is due down a stride on, within its reach of him, and he is
      //  walking on through as it walks, having heard Dot's rule (no miss in its last stop), or will be before it is down: it HOLDS, up
      //  (HOLD_U of its step, high in its lift), until he is clear of its print, and comes down then. Never for one who stands there: a foot never waits for him without
      //  end (ENG-33U). It came down on the bare new player who set off as its stop ended, 3 times running on 3-3's under stretch, ENG-33V)
      //  A pause under it (a child's, half a second) is waited out too, for no more than a step's time in all (`paused`): never longer
      //  He stands under the walk's LAST foot (he froze for the stop its head announces): it STOPS NOW WITH THAT FOOT RAISED (`up`), held
      //  high, and the foot finishes its step when it walks again: down on its print then, or held again while he walks on through. A bare
      //  new child shuffled into the edge of a landing as the announce came, froze there, and the foot came down on him (ENG-33V)
      const hb = beatOfGait(set, s);
      if (towardHim(def, s) && s.obeyed !== false && !!link?.lands && !s.still && !s.whole && strideNow(def, set, s) > 0 && s.t > HOLD_U * set.stepS) {
        // (the stop keeps its own time, the head's announce with it: the foot is drawn held high (`upNext`, gaitDraw.ts) until then)
        if (!h.moving && hb && hb.stop > 0 && s.step + 1 >= hb.steps) s.upNext = true;
        else if (h.moving || (s.paused ?? 0) < set.stepS) {
          if (!h.moving) s.paused = (s.paused ?? 0) + dt;
          s.t = Math.min(s.t, Math.max(HOLD_U * set.stepS, s.t - dt));
        }
      }
      while (s.phase === 'walk' && s.t >= set.stepS - EPS) {
        // (OUT OF THE DARK, walking in: a footfall every step and no stop, until it stands where its stretch starts)
        if (walkingIn(s)) { s.t -= set.stepS; footfall(def, s, out, 1, def.stride, 0); s.step = 0; continue; }

        const b = beatOfGait(set, s)!;
        if (s.upNext && !!link?.lands && !h.moving) {
          s.upNext = false;
          s.up = true;
          s.step = 0;
          s.unkept = false;
          beginStop(set, s, b.stop, s.t - set.stepS);
          s.stopMiss = s.misses;
          out.push({ kind: 'stop', stop: b.kind ?? 'listen' });
          break;
        }
        s.upNext = false;
        s.t -= set.stepS;
        s.unkept = false;
        // (a still step lands nothing: the script counts it. Marking time, the next foot takes the next step; a half-step's foot is
        //  still the one that lifts for the walk on after it, a whole step a stride on)
        if (s.still) { s.step += 1; if (!b.half) s.foot += 1; }
        else if (s.whole) footfall(def, s, out, 1, def.stride, Infinity);
        else footfall(def, s, out, b.half ? 0.5 : 1, b.half ? 0 : def.stride, def.far);
        s.still = false;
        s.whole = false;
        if (s.step < b.steps) { s.lifts = true; continue; }
        s.step = 0;
        if (b.stop > 0) {
          beginStop(set, s, b.stop, s.t);
          // (HE OBEYED counts from here: a stamp in it, and the stop it goes on with after the stamp, are still this stop)
          s.stopMiss = s.misses;
          out.push({ kind: 'stop', stop: b.kind ?? 'listen' });
        } else nextBeat(def, set, s, s.t);
      }
      break;
    }
    case 'stop': {
      // (a landing before the window opens, from a jump begun before or inside the grace: he has SETTLE to come to rest)
      if (s.carried === null && s.air && !h.airborne) s.listenFrom = Math.max(s.listenFrom, s.t + SETTLE);
      if (s.carried === null && s.t >= s.listenFrom - EPS) s.carried = h.airborne;
      if (s.carried) {
        // (the jump or fall he was in when the window opened: forgiven until he lands, and then he has the grace again)
        if (!h.airborne) { s.carried = false; s.listenFrom = s.t + set.grace; }
      } else if (s.carried === false && s.t >= s.listenFrom - EPS && s.t < s.stopLen - set.shut - EPS && h.moving && onStretch(def, h) && !outOfView(link)) {
        s.misses += 1;
        if (s.spares > 0) {
          s.spares -= 1;
          s.sparedN += 1;
          s.listenFrom = s.t + set.grace;
          out.push({ kind: 'spared' });
        } else {
          // (the stop holds for the tell and the stamp, and what is left of it after them always has a listen window: afterStamp)
          s.stopLen = Math.max(s.stopLen - s.t, afterStamp(set));
          s.phase = 'tell';
          s.t = 0;
          out.push({ kind: 'tell' });
          break;
        }
      }
      if (s.t >= s.stopLen - EPS) { s.obeyed = s.misses === s.stopMiss; nextBeat(def, set, s, s.t - s.stopLen); }
      break;
    }
    case 'tell':
      // (the whole of it has gone out of his view as its head turned: it has lost him, and no stamp lands from off his screen. It stands
      //  on in its stop, and he has the announce and the grace again before it listens: below)
      if (outOfView(link) && !closingOn(def, set, s)) { beginStop(set, s, s.stopLen, 0); break; }
      if (s.t >= set.tell - EPS) {
        s.stamps += 1;
        s.phase = 'stamp';
        s.t = 0;
        out.push({ kind: 'footfall', x: gaitX(def, s), weight: 2, step: false });
        out.push({ kind: 'stamp', x: gaitX(def, s), to: knockTo(def, s, prints) });
      }
      break;
    case 'stamp':
      // (a stamp in its closing's stand: it stands again, and his hold starts over when he is back at the mark)
      if (s.t >= set.after - EPS) { if (closingOn(def, set, s)) { s.phase = 'stand'; s.t = 0; s.held = 0; } else beginStop(set, s, s.stopLen, 0); }
      break;
    case 'stand': {
      if (def.closing!.nose) {
        // (NOSE TO NOSE: the hold counts only while he is still AT its mark, with some of it in the view. Coming to the mark he is
        //  not heard: the count has not begun. Once he has been still there for the grace it listens, and a move is a miss)
        //  (a jump at the mark is a move too: in the air over it he is still "at" it, and heard)
        const ahead = aheadOf(def, s, h.x), onFloor = h.grounded && Math.abs(h.y - def.y) <= 40;
        const over = !h.grounded && frontDown(s) && Math.abs(ahead) <= noseRoom(def);
        if (!(atNose(def, s, h) || over) || link?.unseen) {
          // (BEHIND ITS NOSE IT DOES NOT WAIT FOR HIM FOR GOOD: it does not walk back, and he is still on its floor behind its nose (under
          //  its belly, at its feet, behind it) with some of it in his view: his stillness counts as the hold. It hears nothing there
          //  and shows no sign; held, it sniffs and walks on over him. The careful player who came back under its belly and stood, as
          //  Dot's rule asks of one that has stopped, waited with it for good, ENG-33U)
          if (onFloor && !outOfView(link) && !GAIT_PLANT.fixedNose && ahead < 0 && !h.moving) s.held += dt;
          else {
            // (a step off the mark is a move: it was heard on the step he began it, below)
            if (s.held > 0) out.push({ kind: 'stir' });
            s.held = 0;
            // (IT COMES TO HIM: he is on ahead of its nose, or its last foot down was a hind foot's: it comes on over him again, its head
            //  up. Behind its nose it does not walk back: he comes forward under it, or holds still where he is, above)
            if (onFloor && !outOfView(link) && !GAIT_PLANT.fixedNose && ahead > (frontDown(s) ? noseRoom(def) : 0)) { s.phase = 'walk'; s.t = 0; s.step = 0; s.lifts = true; }
          }
        } else if (!h.moving && h.grounded) s.held += dt;
        else if (s.held < set.grace - EPS) {
          if (s.held > 0) out.push({ kind: 'stir' });
          s.held = 0;
        } else {
          s.misses += 1;
          s.held = 0;
          if (s.spares > 0) {
            s.spares -= 1;
            s.sparedN += 1;
            out.push({ kind: 'spared' });
          } else {
            s.phase = 'tell';
            s.t = 0;
            out.push({ kind: 'tell' });
            break;
          }
        }
        if (s.phase === 'stand' && s.held >= (set.hold ?? 0) - EPS) { s.phase = 'sniff'; s.t = 0; out.push({ kind: 'sniff' }); }
        break;
      }
      // (the closing's hold: he is still while it stands. A move takes nothing: the count starts again. Out of the dark, it counts
      //  only while some of it is in the view: he holds still for a giant he can see)
      if (h.moving) {
        if (s.held > 0) out.push({ kind: 'stir' });
        s.held = 0;
      } else if (onStretch(def, h) && !link?.unseen) s.held += dt;
      if (s.held >= (set.hold ?? 0) - EPS) {
        s.phase = 'sniff';
        s.t = 0;
        out.push({ kind: 'sniff' });
      }
      break;
    }
    case 'sniff':
      if (s.t >= def.closing!.sniff - EPS) { s.phase = 'off'; s.t = 0; s.step = 0; s.wallAt = undefined; s.eye = 0; offPace(def, s, h); }
      break;
    case 'off': {
      const c = def.closing!;
      // (NOSE TO NOSE, before its stamp: he has gone on ahead of its nose and stands there, still (at the wall it has still to break,
      //  most often): its head comes up for him, eased, and down again once he moves or its nose is past him; THE SIGN with it, hushOf.
      //  Only for one standing: up for one walking on, it stopped a child under its legs and its feet came down on him)
      if (c.nose && !s.broke) s.eye = Math.max(0, Math.min(set.announce, (s.eye ?? 0) + (aheadOf(def, s, h.x) > noseRoom(def) && !h.moving && h.grounded ? dt : -dt)));
      // (NOSE TO NOSE, it keeps to its follower: NOSE_KEEP. Asked as a step begins, and each step while it stands for him. From its
      //  stamp on: before it, it walks on to its wall whatever he does. It comes to him wherever he waits, and one who waited further
      //  back than its old mark, still where he was, had it stand for him short of the wall for good, the wall unbroken, ENG-33R)
      if (c.nose && s.broke && (s.kept || s.fresh)) {
        s.fresh = false;
        // (and it never stands for him for good: a stand lasts the closing's hold at most, then it takes the step. One who stood still
        //  400 px back, as Dot's rule asks of one that has stopped, waited with it for good, ENG-33U)
        //  (counted in `stood`: its step's clock stays at the step's start while it stands, as the dark reads it)
        if (!s.kept) s.stood = 0;
        if ((s.wallAt === undefined || s.step < s.wallAt + c.out) && (link?.behind ?? -Infinity) > NOSE_KEEP && (s.stood ?? 0) < (set.hold ?? 0) - EPS) { s.kept = true; s.stood = (s.stood ?? 0) + dt; s.t = 0; break; }
        if (s.kept) { s.kept = false; s.t = 0; }
      }
      while (s.phase === 'off' && s.t >= set.stepS - EPS) {
        s.t -= set.stepS;
        s.fresh = true;
        // (its stamp: the footfall offPace named for a nose closing; any other, its `steps`th)
        const last = !s.broke && (c.nose ? s.step + 1 === s.wallAt : s.step + 1 === c.steps);
        footfall(def, s, out, last ? 2 : 1, s.pace ?? def.stride, Infinity);
        if (last) {
          s.broke = true;
          s.wallAt = s.step;
          out.push({ kind: 'break', wall: c.wall, x: gaitX(def, s) });
        }
        offPace(def, s, h);
        // (INTO THE DARK: past its `out` footfalls it walks on as the dark closes over it (above), or until it is out of the view)
        if (s.wallAt !== undefined && s.broke && s.step >= s.wallAt + c.out && !(def.intoDark && !link?.unseen)) { s.phase = 'gone'; s.t = 0; out.push({ kind: 'end' }); }
      }
      break;
    }
  }
  // (THE DARK: while the whole of it is out of the view it hears nothing, and when some of it comes into the view in a stop he has
  //  what a stop he watched begin gives him, the announce and the grace, before it listens. A stop that began this step too)
  if (outOfView(link) && s.phase === 'stop') s.listenFrom = Math.max(s.listenFrom, s.t + set.announce + set.grace);
}

/** NOSE TO NOSE, THE OLD FIXED MARK (world x): one stride past where its lead stood when it walked its script to its path's end.
 *  IT COMES TO HIM now, so this place means nothing in the game: the plant alone (GAIT_PLANT.fixedNose) stands it there */
export const noseMark = (def: Pick<GaitDef, 'x' | 'dir' | 'far' | 'stride'>): number => def.x + def.dir * (def.far + def.stride);
/** (the test's plant only, never set by the game: tools/inspect/gaitBare.test.ts) the closing as it was before ENG-33R: a nose closing
 *  walks to its old fixed stand (noseMark) whatever he does, and never comes on to him */
export const GAIT_PLANT = { fixedNose: false };
/** NOSE TO NOSE: where its lead comes down for the stamp that breaks its wall (world x): `steps` strides past its path's end, as the
 *  level laid it */
export const wallLead = (def: Pick<GaitDef, 'x' | 'dir' | 'far' | 'stride' | 'closing'>): number => def.x + def.dir * (def.far + (def.closing?.steps ?? 0) * def.stride);
/** was its last foot down a FRONT foot's (gaitDraw.ts FEET: the even ones)? Only then is the place a stride past its lead midway
 *  between the front foot down and where the next front foot comes down: its mark */
export const frontDown = (s: Pick<GaitState, 'foot'>): boolean => ((s.foot % 4) + 4) % 4 % 2 === 1;
/** NOSE TO NOSE: its MARK (world x), where its head hangs: a stride past its lead, or, as its last step to him is in the air, a stride
 *  past where that foot comes down */
export const markOf = (def: Pick<GaitDef, 'x' | 'dir' | 'stride' | 'closing'>, s: Pick<GaitState, 'phase' | 'moved' | 'pace'>): number =>
  def.x + def.dir * (s.moved + (s.phase === 'walk' ? s.pace ?? 0 : 0) + def.stride);
/** how far ahead of its mark he is, the way it walks (px; under 0: behind it) */
export const aheadOf = (def: GaitDef, s: GaitState, x: number): number => (x - (gaitX(def, s) + def.dir * def.stride)) * def.dir;
/** how far from the mark his middle may be and still be under its nose (px): clear of the print either side by a sole's half width,
 *  the piece's HERO_CORE and 2 px to spare (gaitNose.test.ts holds this to the piece's own reach) */
export const noseRoom = (def: Pick<GaitDef, 'stride' | 'tall'>): number => def.stride - FOOT_HALF * tallOf(def) - 12;
/**
 * NOSE TO NOSE, IT KEEPS TO ITS FOLLOWER (the lead's ruling, 12-07): its walk off is the end of the story and he follows it out, so
 * it does not out-walk him, once its stamp has broken the wall (ENG-33R: before that it walks on to the wall, wherever he waited). Where its next step would leave its hindmost foot more than this far ahead of his middle (px), it does
 * not take the step: it stands, all four feet down, its head forward, hearing nothing (a walk off never listens, so nothing can
 * stamp), and walks on when he has closed the gap. Only the timing changes: every footfall, its stamp at the wall, its `out` and
 * the dark are where the level laid them; once the dark has begun to close over it (its `out`th footfall) it walks on whatever he
 * does. A child's thumb walks in fits (about 64 px/s over a long follow; it walks off at a stride a footfall, some 93): unkept, he
 * was 600 to 770 px behind it when the story's last line was said, and an upright view shows 590 px ahead of him at its widest.
 * 400 leaves its hind legs and rump well inside that view
 */
export const NOSE_KEEP = 400;
/** the least room a mark may have (px): he comes to rest within it from a run (flown, gaitNose.test.ts) */
export const NOSE_ROOM_MIN = 24;
/** is he at its mark as it stands: its last foot down a front foot's, his feet on its floor, his middle within the room */
export const atNose = (def: GaitDef, s: GaitState, h: Pick<GaitHero, 'x' | 'y' | 'grounded'>): boolean =>
  h.grounded && frontDown(s) && Math.abs(h.y - def.y) <= 40 && Math.abs(aheadOf(def, s, h.x)) <= noseRoom(def);
/** its script is over: it is in its closing (the stand, and a tell and a stamp that began there). A nose closing has no script */
const closingOn = (def: GaitDef, set: GaitSet, s: GaitState): boolean => !!def.closing && (!!def.closing.nose || s.beat >= set.beats.length);
/** IT COMES TO HIM: a step a front foot lifts for may be no longer than this many strides (its last step to him) */
export const COME_LONG = 1.25;

/**
 * NOSE TO NOSE, IT COMES TO HIM: its walk toward him, a footfall every step and no stop, from wherever it set off. As each step
 * begins it plans the rest from where he is now (comePlan); it stands when its head is over him
 */
function comeOn(def: GaitDef, set: GaitSet, s: GaitState, h: GaitHero, out: GaitEvent[], dt: number, link?: GaitLink): void {
  if (!outOfView(link)) s.eye = (s.eye ?? 0) + dt;
  if (s.lifts) {
    s.lifts = false;
    keepUp(def, s, out, link);
    if (comePlan(def, s, h)) return;
  }
  while (s.phase === 'walk' && s.t >= set.stepS - EPS) {
    s.t -= set.stepS;
    footfall(def, s, out, 1, s.pace ?? def.stride, Infinity);
    keepUp(def, s, out, link);
    if (comePlan(def, s, h)) return;
  }
}

/**
 * NOSE TO NOSE, IT KEEPS UP WITH HIM UNSEEN: coming to him, as a step begins it is never further behind than the edge of the view he
 * is in now: as far on as the whole of its drawn box can stand and still be out of the view, it is there (every foot with it: the line
 * its feet come down on is set by its stand over him, comePlan). Nothing appears or goes on the screen: it is never in view as it
 * moves on. He runs on at three times its walk: it walked in 13 s behind him to the wall, and the bare player stood there till the
 * harness took him on, ENG-33R
 */
function keepUp(def: GaitDef, s: GaitState, out: GaitEvent[], link?: GaitLink): void {
  if (!link?.unseen || GAIT_PLANT.fixedNose) return;
  const by = Math.floor(link.ahead ?? 0);
  if (by < 1) return;
  s.moved += by;
  out.push({ kind: 'catch', by });
}

/**
 * the step it is about to take toward him (s.pace) and how many it means to take (s.come); true: it stands now. It stands when its
 * last foot down is a front foot's and he is within its mark's room (its head over him), or when he is behind where its head can come
 * to (it never walks back: he comes forward under it). Else the fewest footfalls, the last a front foot's, of no more than COME_LONG
 * strides each: full strides until the last two, which share what is left, so its front foot comes down exactly a stride short of him
 */
function comePlan(def: GaitDef, s: GaitState, h: GaitHero): boolean {
  const d = def.dir, st = def.stride, room = noseRoom(def), front = frontDown(s);
  const T = GAIT_PLANT.fixedNose ? def.x + d * def.far : h.x - d * st;
  const D = (T - gaitX(def, s)) * d;
  if ((front && Math.abs(D) <= room) || (front ? D < -room : D <= EPS)) {
    s.phase = 'stand';
    s.t = 0;
    s.held = 0;
    s.over = true;
    s.come = 0;
    s.pace = undefined;
    return true;
  }
  // (the fewest footfalls with a front foot's last: the 1st, 3rd, ... when a front foot lifts next)
  let m = front ? 2 : 1;
  while (D / m > COME_LONG * st + EPS) m += 2;
  s.come = m;
  s.pace = m <= 2 ? D / m : st;
  return false;
}

/**
 * NOSE TO NOSE, its walk off until its stamp: each step a stride, taken up to half a stride shorter or longer only as it must be.
 * Every foot comes down on the one line of prints its steps set, and wherever he is, still, from its tail's end to past its next foot,
 * that line keeps him within its mark's room of the middle between two of its prints (no foot within its reach of him: he may have
 * gone on ahead of its nose and stopped anywhere). The front foot that comes down within a stride of its wall is its STAMP (s.wallAt),
 * as near the wall's face (wallLead) as that lets it. From its stamp on, and any other closing: a stride, its `steps`th the stamp
 */
function offPace(def: GaitDef, s: GaitState, h: GaitHero): void {
  s.pace = def.stride;
  if (!def.closing?.nose || s.broke) return;
  const d = def.dir, st = def.stride, lead = gaitX(def, s), room = noseRoom(def), front = !frontDown(s);
  // (the line of prints its next foot sets: the place the next FRONT foot comes down; middles a stride past each, every 2 strides)
  const base = lead + d * (front ? st : 2 * st);
  const rel = (h.x - (base + d * st)) * d, e = rel - 2 * st * Math.round(rel / (2 * st));
  let lo = -st / 2, hi = st / 2, want = 0;
  // (only where a foot of its may yet come down near him: from its tail's end to a stride past its next foot. There the line is set
  //  with him midway between two of its prints, a stride from each, as near as half a stride's change lets it: set only just clear
  //  of him, a foot came down 39 px from a child who then took a step and was under it)
  // (its hindmost foot stands at most a body's length (gaitDraw.ts hindOf: an odd number of strides near 1.1 of how tall it stands) and
  //  two strides behind its lead; no foot ever comes down behind it again)
  const tall = tallOf(def), hind = (2 * Math.max(0, Math.round(((1.1 * tall) / st - 1) / 2)) + 1) * st;
  const reach = (h.x - lead) * d, near = reach > -(hind + 2 * st + FOOT_HALF * tall + 12) && reach < st * 2 + room;
  if (near) { lo = Math.max(lo, e - room); hi = Math.min(hi, e + room); want = Math.min(st / 2, Math.max(-st / 2, e)); }
  // (its stamp: a front foot that comes down within a stride of the wall: at the wall's face, unless he is under it, by the wall: then
  //  where it keeps him midway, a stride from him, just past the face. Nudged to the face, it came down 42 px from him and on the
  //  phone its claws were over his toes, ENG-33R's stills)
  if (s.wallAt === undefined && front && (lead + d * st - wallLead(def)) * d >= -st - EPS) {
    s.wallAt = s.step + 1;
    if (!near || (wallLead(def) - h.x) * d > 2 * st) want = (wallLead(def) - (lead + d * st)) * d;
  }
  s.pace = st + (lo <= hi ? Math.min(hi, Math.max(lo, want)) : Math.min(st / 2, Math.max(-st / 2, e)));
}

/** NOSE TO NOSE: how far its head has come up (0 .. 1): it comes to stand over him and listen, so its head lifts over the announce as
 *  it comes into his view, and stays up (THE SIGN: he is still from the moment he sees it coming, wherever he is, and it comes to him
 *  there; at the wall the bare player had waited 9 s with no sign, sideways, for it to walk in from the view's edge, ENG-33R). 0 while
 *  the whole of it is out of his view (hushOf) */
function comeUp(set: GaitSet, s: GaitState): number {
  if (s.over) return 1;
  return set.announce > 0 ? Math.min(1, (s.eye ?? 0) / set.announce) : (s.eye ?? 0) > 0 ? 1 : 0;
}
/** how far its head has lifted (0 low .. 1 up), the drawer's pose and THE SIGN's: a stop announced (headUp), or a nose closing coming
 *  up over him (comeUp) */
export const headOf = (def: GaitDef, set: GaitSet, s: GaitState): number =>
  !def.closing?.nose ? headUp(set, s)
    : s.phase === 'walk' ? comeUp(set, s)
    : s.phase === 'off' && !s.broke ? (set.announce > 0 ? Math.min(1, (s.eye ?? 0) / set.announce) : 0)
    : headUp(set, s);
/** NOSE TO NOSE: is it listening now (he has been still at the mark for the grace: a move from here is a miss)? */
export const noseHears = (def: GaitDef, set: GaitSet, s: GaitState): boolean => !!def.closing?.nose && s.phase === 'stand' && s.held >= set.grace - EPS;

/** the stop is over (or the beat had none): the next beat's walk, its first foot lifting; a closing's script, run once, ends in its stand */
function nextBeat(def: GaitDef, set: GaitSet, s: GaitState, t: number): void {
  s.beat += 1;
  s.step = 0;
  s.carried = null;
  if (def.closing && s.beat >= set.beats.length) { s.phase = 'stand'; s.t = 0; s.held = 0; return; }
  s.phase = 'walk';
  s.t = t;
  s.lifts = true;
  // (a foot it stopped with raised for him finishes its step first: no new lift, its clock from where it was held)
  if (s.up) { s.up = false; s.lifts = false; s.t = HOLD_U * set.stepS + t; }
}

/**
 * OUT OF HIS VIEW, as hearing and keeping read it: the whole of its drawn box (`unseen`), or the whole of its BODY, its hindmost foot to
 * its head's reach (`shown` 0: what is left in view is its box's padding and at most the tip of its tail, nothing a player sees)
 */
export const outOfView = (link?: GaitLink): boolean => !!link?.unseen || (link?.shown !== undefined && link.shown <= 0);

/**
 * IT KEEPS TO HIM (the file's head; KEEP_IN): does it stand for him now? On its script's walk (not walking in out of the dark), the way
 * he travels, ahead of him: once the whole of it is out of his view it stands, and it walks on once KEEP_IN of it is back in the view
 */
function keeps(def: GaitDef, s: GaitState, h: GaitHero, link?: GaitLink): boolean {
  if (!link || walkingIn(s) || def.dir !== travelOf(def) || (gaitX(def, s) - h.x) * def.dir <= 0) return false;
  return s.kept ? (link.shown ?? Infinity) < KEEP_IN * tallOf(def) : outOfView(link);
}

/**
 * THE SIGN NEAR HIM (0 none .. 1 whole): it has stopped to listen, or is about to. It comes up as its head lifts to announce a stop
 * (headUp; a nose closing's as it comes up over him, comeUp), is whole through the stop, its tell and its stamp, and through a
 * closing's stand while he must hold (a nose closing's: `x`, where he is, under its nose); none while it walks,
 * while it stands for him (it is not listening), while the whole of it is out of his view (it hears nothing then) and in every phase
 * that hears nothing. The drawer draws it over him (gaitDraw.ts drawHush); a bot that knows the rule reads this one number
 */
export function hushOf(def: GaitDef, set: GaitSet, s: GaitState, link?: GaitLink, x?: number): number {
  if (outOfView(link) || s.kept) return 0;
  switch (s.phase) {
    case 'stop': case 'tell': case 'stamp': return 1;
    // (NOSE TO NOSE: only where the hold counts, under its nose: behind it, under its belly, it hears nothing and waits for him)
    case 'stand': return !def.closing ? 0 : def.closing.nose && x !== undefined && !(frontDown(s) && Math.abs(aheadOf(def, s, x)) <= noseRoom(def)) ? 0 : 1;
    // (NOSE TO NOSE: it still stands over him as it sniffs him: the sign goes as its first foot lifts to walk on)
    case 'sniff': return def.closing?.nose ? 1 : 0;
    // (NOSE TO NOSE, its walk on before its stamp: if he has gone on ahead of its nose and stands there it comes on to him, and over
    //  him (offPace): the sign shows until he moves or its nose is past him. He had run on ahead to the wall it had still to break and
    //  waited there with none)
    case 'off': return def.closing?.nose ? headOf(def, set, s) : 0;
    case 'walk': return headOf(def, set, s);
    default: return 0;
  }
}

/**
 * He is back at a flag or a print after a lost heart or life. Before its stretch: it is put back as the stretch starts (a closing's
 * broken wall stays broken, and it stays gone). On its stretch: it stands a moment as after a stamp, so nothing is heard before he has
 * had the grace again.
 */
export function respawnGait(def: GaitDef, set: GaitSet, s: GaitState, heroX: number, easy: boolean, foot = 0): void {
  // (its script over, it keeps to its bed: walking there, lying down or asleep, whatever he lost)
  if (s.phase === 'gone' || s.phase === 'rest' || s.phase === 'wait' || s.phase === 'home' || s.phase === 'settle' || s.phase === 'asleep' || s.broke) return;
  if (along(def, heroX) < 0) {
    const spares = s.spares, counts = { misses: s.misses, sparedN: s.sparedN, stamps: s.stamps };
    Object.assign(s, newGait(def, easy, foot), { spares, kept: false, fresh: false, lifts: false, unkept: false, pace: undefined, come: undefined, over: undefined, wallAt: undefined, eye: undefined, still: false, whole: false, stood: 0, obeyed: undefined, stopMiss: undefined, up: false, upNext: false, paused: 0 }, counts);
    return;
  }
  // (in its closing's stand, a tell or a stamp begun there: it stands, and his hold starts over)
  if (closingOn(def, set, s) && (s.phase === 'stand' || s.phase === 'tell' || s.phase === 'stamp')) { s.phase = 'stand'; s.t = 0; s.held = 0; return; }
  if (s.phase === 'stop' || s.phase === 'tell' || s.phase === 'stamp') {
    s.stopLen = Math.max(s.phase === 'stop' ? s.stopLen - s.t : s.stopLen, afterStamp(set));
    beginStop(set, s, s.stopLen, 0);
  }
}

/**
 * What is wrong with a gait, in words (none: a stage may lay it). The fairness rules live here: the tell is never under TELL_MIN, a
 * foot is in the air at least STEP_MIN, every stop that listens has a real window, and Easy is never harder.
 */
export function checkGait(def: GaitDef): string[] {
  const bad: string[] = [];
  const say = (m: string) => bad.push(`gait ${def.id}: ${m}`);
  if (!(def.stride > 0)) say('stride must be above 0');
  // (one foot's own step is four strides: over how tall it stands, no leg reaches it and it walks on crossed sticks: seen on the first stills)
  const tall = tallOf(def);
  if (4 * def.stride > tall) say(`a foot's own step is ${4 * def.stride} px (four strides), over how tall it stands (${tall} px): a shorter stride, quicker steps or a taller giant`);
  if (!(def.far >= 0)) say('far must be 0 or more');
  if (def.stride > 0 && Math.abs(def.far / def.stride - Math.round(def.far / def.stride)) > 1e-9) say(`far (${def.far}) is not a whole number of strides (${def.stride}): its last foot would land off its line of prints`);
  if (def.trail !== undefined && !(Number.isInteger(def.trail) && def.trail >= 0)) say(`trail (${def.trail}) is a whole number of strides, 0 or more`);
  if (def.from === def.to) say('its stretch has no length');
  if (!def.beat) say('it names no beat (footBeat.ts)');
  if (def.band && !(def.band[0] < def.band[1])) say('band is top then bottom (y grows downward)');
  if (def.sleeps && def.closing) say('it sleeps and it has a closing: a closing\'s giant walks off and is gone, it never lies down');
  if (def.after !== undefined && (!Number.isInteger(def.after) || def.after === def.id)) say(`after (${def.after}) is the id of the stretch its body walked before this one, never its own`);
  if (def.fromDark && def.after !== undefined) say('it comes out of the dark and it is `after` another stretch: that body is already there, it gets up where it lay down');
  if (def.fromDark && def.trail) say('it comes out of the dark and it has a `trail`: no print lies on the floor before its foot has laid it');
  if (def.intoDark && def.sleeps) say('it goes into the dark and it sleeps: one that walks off and is gone never lies down');
  for (const name of ['normal', 'easy'] as const) {
    const g = def[name];
    if (!(g.stepS >= STEP_MIN)) say(`${name}: a step takes ${g.stepS} s, under ${STEP_MIN} (its foot's shadow shows that long before it lands)`);
    if (!(g.tell >= TELL_MIN)) say(`${name}: the tell is ${g.tell} s, under ${TELL_MIN}`);
    if (!(g.shadow >= SHADOW_MIN && g.shadow <= g.stepS)) say(`${name}: a foot's shadow shows ${g.shadow} s, outside ${SHADOW_MIN}..one step (${g.stepS} s)`);
    if (!(g.grace > 0)) say(`${name}: grace must be above 0`);
    if (!(g.shut >= 0)) say(`${name}: shut must be 0 or more`);
    if (!(g.after > 0)) say(`${name}: after must be above 0`);
    if (!(g.announce >= 0 && g.announce <= g.stepS)) say(`${name}: the announce is ${g.announce} s, outside 0..one step (${g.stepS} s)`);
    if (!Number.isInteger(g.spare) || g.spare < 0) say(`${name}: spare must be a whole number, 0 or more`);
    if (!g.beats.length && !def.closing) say(`${name}: no beats and no closing`);
    g.beats.forEach((b, i) => {
      if (!Number.isInteger(b.steps) || b.steps < 1) say(`${name}: beat ${i} needs 1 or more steps`);
      if (!(b.stop >= 0)) say(`${name}: beat ${i}'s stop must be 0 or more`);
      // (a stop that listens has a window a tenth of a second or more: a stop with none would teach him it never hears)
      if (b.stop > 0 && b.stop < g.grace + g.shut + 0.1) say(`${name}: beat ${i}'s stop of ${b.stop} s has no listen window (grace ${g.grace} + shut ${g.shut})`);
    });
    if (def.closing && !(g.hold !== undefined && g.hold > 0)) say(`${name}: a closing needs its hold`);
  }
  const n = def.normal, e = def.easy;
  if (e.stepS < n.stepS) say('Easy steps faster than Normal');
  if (e.grace < n.grace) say('Easy has less grace than Normal');
  if (e.tell < n.tell) say('Easy has a shorter tell than Normal');
  if (e.announce < n.announce) say('Easy announces a stop later than Normal');
  if (e.shut < n.shut) say('Easy shuts its window later than Normal');
  if (e.shadow < n.shadow) say('Easy shows a foot\'s shadow later than Normal');
  if (e.spare < n.spare) say('Easy spares fewer misses than Normal');
  if (e.beats.some((b) => b.half)) say('Easy has a half-step (its rhythm is steady)');
  if ((e.hold ?? 0) > (n.hold ?? 0)) say('Easy holds longer than Normal');
  if (def.closing) {
    const c = def.closing;
    if (!Number.isInteger(c.steps) || c.steps < 1) say('closing: 1 or more steps to the wall');
    if (!Number.isInteger(c.out) || c.out < 0) say('closing: out must be a whole number, 0 or more');
    if (!(c.sniff > 0)) say('closing: sniff must be above 0');
    if (c.nose) {
      // (NOSE TO NOSE: it comes to him wherever he is on his stretch, so his body needs the room between two prints; and the wall its
      //  stamp breaks is at his stretch's far end, past where it sets off)
      if (travelOf(def) !== def.dir) say('closing, nose: it walks the way he travels (it comes from behind him and walks on over him)');
      const room = noseRoom(def), w = along(def, wallLead(def));
      if (!(room >= NOSE_ROOM_MIN)) say(`closing, nose: its stride leaves him ${room.toFixed(1)} px either side of its mark between two prints, under ${NOSE_ROOM_MIN}: a longer stride or a smaller giant`);
      if (!(w > 0 && w <= stretchLen(def) + 1e-6)) say(`closing, nose: its stamp's place at the wall (x ${wallLead(def)}) is not at his stretch's far end (${def.from}..${def.to})`);
      // (it walks no script: its beats would never be walked)
      for (const name of ['normal', 'easy'] as const) if (def[name].beats.length) say(`closing, nose, ${name}: it walks no script, it comes to him: its beats are [] (${def[name].beats.length} given)`);
      // (it never walks back: one that does not come out of the dark starts in view at its x, so his stretch starts where its head can
      //  already come to: a stride past its lead, less its mark's room)
      if (!def.fromDark && along(def, def.x + def.dir * (def.stride - room)) > 1e-6) say(`closing, nose: it starts in view at x ${def.x} and his stretch starts at ${def.from}, behind where its head can come to (x ${def.x + def.dir * (def.stride - room)}): it never walks back. Bring it out of the dark (\`fromDark\`), or start his stretch further on`);
    }
  }
  return bad;
}

/**
 * What is wrong with a stage's giants TOGETHER, in words. The giants of one creature share a beat's name, a stretch each; two of one
 * name whose stretches overlap would both walk at once and double the beat's steps: refused (one creature walks one stretch at a time)
 */
export function gaitsFaults(defs: readonly GaitDef[]): string[] {
  const bad: string[] = [];
  for (let i = 0; i < defs.length; i++) for (let j = i + 1; j < defs.length; j++) {
    const a = defs[i], b = defs[j];
    if (a.beat !== b.beat) continue;
    const a0 = Math.min(a.from, a.to), a1 = Math.max(a.from, a.to), b0 = Math.min(b.from, b.to), b1 = Math.max(b.from, b.to);
    if (a0 < b1 && b0 < a1) bad.push(`gaits ${a.id} and ${b.id} share the beat "${a.beat}" and their stretches overlap (${a0}..${a1} and ${b0}..${b1}): one creature walks one stretch at a time; end one before the other begins, or give one its own beat`);
  }
  // (OUT OF THE DARK: it is the same creature come round, so every body of its beat laid before it has gone by then: one that stands
  //  or sleeps where its last stretch ends would hold it in the dark for good (GaitLink.held), or be a second giant on the screen)
  for (const d of defs) {
    if (!d.fromDark) continue;
    for (const q of defs.slice(0, defs.indexOf(d))) {
      if (q.beat !== d.beat || q.intoDark || q.closing || defs.some((n) => n.after === q.id && n !== q)) continue;
      bad.push(`gait ${d.id} comes out of the dark, and gait ${q.id} of its beat "${d.beat}", laid before it, stays where its stretch ends: two giants, where the creature is one. Give gait ${q.id} \`intoDark\` (it walks off and is gone)`);
    }
  }
  // (INTO THE DARK, or a closing's walk off: it never walks on past the place a later body of its beat is waited for. Where its
  //  lead foot stands at the last is before that body's `from`, the way it walks)
  for (const d of defs) {
    const end = walkOffEnd(d);
    if (end === undefined) continue;
    for (const q of defs.slice(defs.indexOf(d) + 1)) {
      if (q.beat !== d.beat || (q.from - d.x) * d.dir <= 0 || (q.from - end) * d.dir >= 0) continue;
      bad.push(`gait ${d.id} walks off to x ${end} (${d.closing ? 'its closing\'s walk off' : 'past its path\'s end'}${d.intoDark ? `, and ${darkStrides(d)} footfalls as the dark closes over it` : ''}), past gait ${q.id}'s \`from\` (${q.from}): it would walk into the next one's stretch. Shorten its \`far\`${d.closing ? ' or its `out`' : ''}, or start gait ${q.id}'s stretch further on`);
    }
  }
  // (ONE BODY: a stretch `after` another goes on from where that one's path ended, on its one line of prints)
  for (const d of defs) {
    if (d.after === undefined || d.after === d.id) continue;
    const say = (m: string) => bad.push(`gait ${d.id} after gait ${d.after}: ${m}`);
    const i = defs.indexOf(d), p = defs.find((q) => q.id === d.after);
    if (!p || defs.indexOf(p) > i) { bad.push(`gait ${d.id}: it is after gait ${d.after}, and no giant of that id is laid before it`); continue; }
    if (p.closing) say('that one has a closing: it walks off and is gone, no stretch follows it');
    if (p.intoDark) say('that one goes into the dark: it walks off and is gone, no stretch follows it');
    if (defs.some((q) => q !== d && q.after === d.after && defs.indexOf(q) < i)) say('another stretch already follows that one: a body goes on one way');
    if (p.beat !== d.beat) say(`one body writes one beat ("${p.beat}", not "${d.beat}")`);
    if (p.dir !== d.dir) say('one body walks one way: a giant that turns round is not built');
    if (Math.abs(p.y - d.y) > 1e-9) say(`one body walks one floor (y ${p.y}, not ${d.y})`);
    if (Math.abs(p.stride - d.stride) > 1e-9 || Math.abs(tallOf(p) - tallOf(d)) > 1e-9) say('one body has one stride and one height');
    const end = p.x + p.dir * p.far;
    if (Math.abs(d.x - end) > 1e-6) say(`it starts at x ${d.x}, and that one's path ends at x ${end}: it gets up where it lay down`);
    const n = p.stride > 0 ? p.far / p.stride : 0;
    if (Math.abs(n % 2) > 1e-9) say(`that one walks ${n} strides: an even number, so this stretch's prints fall on the same line (its feet land on every second stride's place)`);
    if ((d.from - p.to) * travelOf(p) < 0) say(`its stretch starts (${d.from}) before that one's ends (${p.to}), the way he travels`);
  }
  return bad;
}

/**
 * What is wrong with where a stage's giants WALK OFF to, in words: none walks on past the shrine. A closing's walk off (its `out`
 * footfalls) and one that goes into the dark (the footfalls the dark takes to close) end before the exit, the way each walks.
 */
export function walkOffFaults(defs: readonly GaitDef[], exitX: number): string[] {
  const bad: string[] = [];
  for (const d of defs) {
    const end = walkOffEnd(d);
    if (end === undefined || (exitX - d.x) * d.dir <= 0 || (exitX - end) * d.dir >= 0) continue;
    bad.push(`gait ${d.id} walks off to x ${end} (${d.closing ? `its closing's ${d.closing.steps} footfalls to the wall and ${d.closing.out} out` : 'past its path\'s end'}${d.intoDark ? `, and ${darkStrides(d)} as the dark closes over it` : ''}), past the shrine at x ${exitX}: no giant walks on through the shrine. ${d.closing ? 'A shorter `out`, or the shrine further on' : 'A shorter `far`, or the shrine further on'}`);
  }
  return bad;
}
