/**
 * World 5's pieces of play (the Orchid Sanctuary), the rules only. Each one comes from the story (reference/STORY-REWRITE.md "World 5"):
 * Dot's five rules are the mechanics, and the sanctuary's lovely things are the traps.
 *
 *   soft ground   the world's one rule: bark is safe forever; soft things (cushions, moss beds, a chair's seat) droop his eyes, and stopping on one sits him,
 *                 held in silk until he wiggles free; never a heart (SOFT, stepSoft)
 *   stumps        stand still by a bare one and its petal comes out (STUMP)
 *   trolleys      the polite tea trolleys, and the one on a rail (TROLLEY, RAIL)
 *   props, beds   to hop, and soft ones to walk over (HOP_PROP, SOFT_BED)
 *   shy orchids   close as he passes and open again behind him (SHY)
 *   carvings      Meeca's shaky hairpin letters on the trunks; the game draws the words, so they are crisp
 *   treats        what he sniffed or drank is saved with the game, for a medal (CAKE_KEY)
 * The chairs, the web, the feast, the butlers, the moonflowers and the rooms have files of their own (W5Extras names them).
 *
 * Pure (no canvas, no engine): the stage builder, the engine (w5Play.ts) and the tests agree on what each one is doing.
 */
import type { PatienceSpot } from './patience.ts';
import { W5B_FRAMES } from './w5Props2Data.ts';
import type { ChairStretch, Cushion, DiningPiece } from './w5Chairs.ts'; // ENG-W5C
import { POUR } from './w5Rude.ts'; // ENG-W5T

// ───────────────────────────── soft ground (the world's one rule) ─────────────────────────────
//
// Bark, stone and wood are safe to stand on for as long as he likes. SOFT things (a cushion, a moss bed, a chair's seat: Platform.soft,
// and the seat of a soft armchair) make his eyes droop while he is on them. Walking over soft is fine. STOPPING on soft sits him down:
// silk holds him in the seat until the player wiggles left and right (the trap chair's wiggle, puzzleKit.ts CHAIR, the one the player
// met as Meeca), then it pops him off the way he came. Never a heart. Easy: he stands up on his own after SOFT.easyUp seconds.
// The tell is his face and body (his painted sleepy frames), never a meter (w5-plan.md rulings 1 and 2).

export const SOFT = {
  /** slower than this (px/s) on the ground, with no thumb on him, is stopped */
  still: 20,
  /** seconds stopped on soft before he sits: a sloth that merely pauses mid-step does not sit */
  settle: 0.4,
  /** seconds on soft for his eyes to droop all the way (three steps of his droop frames), and off it to wake again */
  droopIn: 0.75,
  droopOut: 0.5,
  /** the trap chair's own wiggle (puzzleKit.ts CHAIR): he sinks in this long before a wiggle counts, this many wiggles free him, a steady
   *  push one way this long counts as one, a slide the same way again counts after the thumb was off this long, and nobody is ever held
   *  longer than giveUp */
  sink: 0.55,
  wiggles: 4,
  strain: 0.5,
  again: 0.15,
  giveUp: 10,
  /** Easy: he stands up by himself this long after he sat (s) */
  easyUp: 2,
  /** the pop off: its time (s), its arc's height (px), and how far past the soft's end on the side he came from it sets him down (px) */
  pop: 0.5,
  arc: 46,
  past: 34,
  /** the farthest a pop may set him down from where he sat (px: over the widest bed's own, 280 and `past`); farther, or into a block, or over a drop,
   *  he stands up where he sat, and that ground takes him again only once he has gone `spare` from there (px) */
  fling: 320,
  spare: 120,
} as const;

export type SoftPhase = 'free' | 'sink' | 'held' | 'pop';

export interface SoftState {
  /** how far his eyes have drooped, 0..1 */
  droop: number;
  /** seconds stopped on soft in a row */
  stopped: number;
  phase: SoftPhase;
  /** seconds in this phase (sink and held: since he sat) */
  t: number;
  /** wiggles counted this sit */
  wig: number;
  /** a steady push one way, how long */
  push: number;
  /** last frame's steer, the last way he slid, and how long the thumb has been off */
  lastDir: -1 | 0 | 1;
  dir: -1 | 0 | 1;
  idle: number;
}

export const newSoft = (): SoftState => ({ droop: 0, stopped: 0, phase: 'free', t: 0, wig: 0, push: 0, lastDir: 0, dir: 0, idle: 1 });

export interface SoftInput {
  /** on the ground on something soft */
  onSoft: boolean;
  /** on the ground, not moving, no thumb steering him */
  stopped: boolean;
  /** the thumb's steer this frame */
  steer: -1 | 0 | 1;
  /** a tap or a flick this frame (a wiggle too, as in the trap chair) */
  poke: boolean;
}

export interface SoftStep {
  s: SoftState;
  /** he sat this frame */
  sat: boolean;
  /** a wiggle counted this frame */
  wiggled: boolean;
  /** the pop began this frame, and why: his wiggles, Easy standing him up, or the long wait */
  popped: 'wiggle' | 'easy' | 'giveUp' | null;
}

/** one frame of the soft-ground rule (pure): `easy` is the Easy setting */
export function stepSoft(s: SoftState, inp: SoftInput, dt: number, easy: boolean): SoftStep {
  const st: SoftState = { ...s, t: s.t + dt };
  let sat = false;
  let wiggled = false;
  let popped: SoftStep['popped'] = null;
  if (st.phase === 'free') {
    st.stopped = inp.onSoft && inp.stopped ? st.stopped + dt : 0;
    if (st.stopped >= SOFT.settle) {
      Object.assign(st, { phase: 'sink', t: 0, wig: 0, push: 0, lastDir: 0, dir: 0, idle: 1, stopped: 0 });
      sat = true;
    }
  } else if (st.phase === 'sink' || st.phase === 'held') {
    if (st.phase === 'sink' && st.t >= SOFT.sink) st.phase = 'held';
    if (st.phase === 'held') {
      // a wiggle: each change of the way he slides, a fresh slide after letting go, any tap or flick, or a steady push one way for a
      // moment (puzzlePlay.ts stepNight's chair, the same counting)
      st.push = inp.steer !== 0 && inp.steer === s.lastDir ? st.push + dt : 0;
      const strain = st.push >= SOFT.strain;
      if (strain) st.push = 0;
      const again = inp.steer !== 0 && s.lastDir === 0 && (inp.steer !== s.dir || s.idle >= SOFT.again);
      wiggled = (inp.steer !== 0 && s.lastDir !== 0 && inp.steer !== s.lastDir) || again || inp.poke || strain;
      if (wiggled) st.wig++;
    }
    st.idle = inp.steer === 0 ? s.idle + dt : 0;
    if (inp.steer !== 0) st.dir = inp.steer;
    st.lastDir = inp.steer;
    if (st.wig >= SOFT.wiggles) popped = 'wiggle';
    else if (easy && st.t >= SOFT.easyUp && st.phase === 'held') popped = 'easy';
    else if (st.t >= SOFT.giveUp && st.phase === 'held') popped = 'giveUp';
    if (popped) Object.assign(st, { phase: 'pop', t: 0 });
  } else if (st.phase === 'pop' && st.t >= SOFT.pop) {
    Object.assign(st, { phase: 'free', t: 0, stopped: 0 });
  }
  // (his eyes: heavy on soft and all the way shut while he sits; they open again off it)
  const heavy = st.phase === 'sink' || st.phase === 'held' || (st.phase === 'free' && inp.onSoft);
  st.droop = heavy ? Math.min(1, st.droop + dt / SOFT.droopIn) : Math.max(0, st.droop - dt / SOFT.droopOut);
  if (st.phase === 'sink' || st.phase === 'held') st.droop = 1;
  return { s: st, sat, wiggled, popped };
}

/** the three steps of his droop frames (0 eyes open, 1..3 heavier), from the droop level */
export const droopStep = (droop: number): 0 | 1 | 2 | 3 => (droop <= 0.05 ? 0 : droop < 0.4 ? 1 : droop < 0.75 ? 2 : 3);

/** a stretch of soft ground: [x0, x1] with its top at y (a soft platform's top, or a soft chair's seat on its ground) */
export interface SoftSpan {
  x0: number;
  x1: number;
  y: number;
  /** how far his feet may be off `y` and still be on it (px; a chair's seat on uneven ground: CHAIR.level) */
  tol?: number;
}

/** is he (middle x, feet y, on the ground) on this soft stretch? */
export const onSoftSpan = (sp: SoftSpan, px: number, feetY: number, grounded: boolean): boolean =>
  grounded && px >= sp.x0 && px <= sp.x1 && Math.abs(feetY - sp.y) <= (sp.tol ?? 3);

/** where the pop sets him down: past the soft's end on the side he came from (`back` -1 left, 1 right) */
export const popLanding = (sp: SoftSpan, back: -1 | 1): number => (back < 0 ? sp.x0 - SOFT.past : sp.x1 + SOFT.past);

// ───────────────────────────── stand-to-find (5-1, 5-3, 5-7's note, 5-8) ─────────────────────────────

/** a bare stump with a sparkle, its feet on the floor at (x, y): stand still against it and, full, its hidden petal (`petalId`, a
 *  collectible the stage laid) pops out of it (patience.ts kind 'stump': the fill's timing lives there, once) */
export interface FindStump {
  x: number;
  y: number;
  petalId: number;
  /** the level's own name for it */
  id?: string;
}

export const STUMP = {
  /** his middle this close to the stump's middle (px) is standing against it */
  reach: 46,
  /** seconds of standing still to fill once settled (patience.ts PATIENCE.settle first: about a second in all) */
  fill: 0.65,
  /** the painted bare stump's width and height as drawn (px; the art's stumpA 70x74.6, about 0.8 of Pokey: a thing he stands by, never on) */
  w: W5B_FRAMES.stumpA.drawW,
  h: W5B_FRAMES.stumpA.drawH,
  /** the petal's pop out of it: how long (s), how high its arc goes over the stump's top (px), and where it comes down: at walking height
   *  (px over the floor, the game's petal height: lay.ts PETAL_UP), in front of the stump, where he stands to be picked */
  pop: 0.55,
  arc: 40,
  float: 34,
} as const;

/** the stump's patience spot (patience.ts): where to stand, and its fill */
export const stumpSpot = (s: FindStump): PatienceSpot => ({ kind: 'stump', ...(s.id ? { id: s.id } : {}), x0: s.x - STUMP.reach, x1: s.x + STUMP.reach, y: s.y, fill: STUMP.fill });

/** where its petal comes down once out (its middle): at walking height over the stump's spot */
export const stumpPetalAt = (s: FindStump): { x: number; y: number } => ({ x: s.x, y: s.y - STUMP.float });

// ───────────────────────────── the polite tea trolley (5-1, 5-6; w5-plan piece 3) ─────────────────────────────
//
// A tea trolley rolls slowly to and fro along a stretch of bark, well under his walking speed. Its body is solid from the sides and its
// top is hard wood (he may stand on it, and it carries him). It is POLITE: rolling toward him, it stops when it comes within reach of him
// on its floor, folds its seat out on his side and waits; then it folds the seat and rolls away, HOME (a gap in the hedge at one end of
// its stretch, the lead's ruling 12-21): parked there it is out of his lane (not solid, no seat, no cost) and it comes out again only when
// he is not within reach of its mouth. So both ways past it work: hop it (or over its top), or wait on the bark till it goes home.
// The offered seat is SOFT GROUND (SOFT above, unchanged): stop in it and he sits until he wiggles free; while he sits it stays. Never a
// heart, never a strand: the level maker refuses a stretch it could strand him on (lay.ts trolleyFaults).

/** a trolley's stretch: on the floor whose top is `y`; its body's left side never under x0, its right side never over x1; `home` the end
 *  its hedge gap is at (-1 left, 1 right) */
export interface Trolley {
  x0: number;
  x1: number;
  y: number;
  home: -1 | 1;
  /** seconds it has already been parked at the start (default: TROLLEY.park less one, so it comes out a second in) */
  start?: number;
  /** the level's own name for it */
  id?: string;
  /** its body's platform and its seat's (laid by lay.ts; W5Play moves them) */
  body?: number;
  seatId?: number;
  /** A RAIL (ENG-W5G, 5-6 beat 6; the lead's word 12-22): its stretch crosses a gap, from x0 to x1, on two silk threads; he rides its tray over. `plank`: a
   *  platform the level check walks (he can always ride over), never there in play */
  rail?: { x0: number; x1: number; plank: number; /** the ride is the only way over (lay.ts checks its gap: RAIL.only) */ only?: true };
}

/** how far the silk dips under it (px), full this far from a bank (px); its speed with him on its tray and empty, coming back for him (px/s); the beat
 *  from his step onto it to its leaving (s); the room it keeps from him as it comes in to where he stands (px); and past this far from him it is simply there.
 *  `clear`: a landing is seen (the lead's rule, 12-22): this far (px) back from the gap at both ends nothing taller than `low` is planted on the bank.
 *  `only`: the narrowest gap that is the ONLY way over (px): MEASURED in the engine 12-22, his best run, double jump and held leaf clears 620 on Normal, 680 on Easy */
export const RAIL = { only: 720, sag: 13, ease: 110, speed: 90, back: 200, go: 0.35, room: 6, far: 900, clear: 200, low: 45 } as const;
/** is x (on the floor at y) on a rail's landing, or over its gap */
export const onLanding = (trolleys: ReadonlyArray<Pick<Trolley, 'rail' | 'y'>> | undefined, x: number, y: number): boolean =>
  !!trolleys?.some((t) => t.rail && Math.abs(y - t.y) < 40 && x > t.rail.x0 - RAIL.clear && x < t.rail.x1 + RAIL.clear);
/** the dip under a trolley's middle at x */
export const railSag = (tr: Pick<Trolley, 'rail'>, x: number): number =>
  tr.rail && x > tr.rail.x0 && x < tr.rail.x1 ? RAIL.sag * Math.min(1, Math.min(x - tr.rail.x0, tr.rail.x1 - x) / RAIL.ease) : 0;

/** the painted trolley's frames (w5-props2.webp, ART-W5PROPS): the art sets the sizes, the engine follows it */
const TF = W5B_FRAMES.trolleyFolded, TO = W5B_FRAMES.trolleyOffer;
export const TROLLEY = {
  /** its body: the painted cart's width (91.2) and the height of its TRAY, the top he stands on (57 px over the floor: the wood band at sheet
   *  y ~45 of the frame's 216, measured from the art; the teapot and cup stand on it, he stands in front of them). A block over WALL_H (50)
   *  is solid from the sides; over the lip's hoist (FORGIVE.mantle 26) he is never hoisted onto it; under a plain hop's rise (JUMP_RISE ~108,
   *  STEP_UP.max 96) one hop lands on it */
  w: TF.drawW,
  h: 57,
  /** the picture's height (px; the teapot and the handle stand over the tray) */
  drawH: TF.drawH,
  /** how fast it rolls (px/s): under a fifth of his run (PHYS.maxRun 285), so he can always walk away from it */
  speed: 55,
  /** rolling toward him, it stops when the bark between his body and its side is this short (px): the seat (seatOut) and room to stand */
  reach: 120,
  /** his body's half width for that gap (px; engine.ts's side-wall `half`) */
  half: 19,
  /** how high over its floor he may be and still be "on its floor" for its politeness (px): up to a double jump's rise over its top */
  band: 260,
  /** the offered seat, from the art's seat box (trolleyOffer.seat): its width (42.2), its top over the floor (72 - 44 = 28: the cushion's
   *  painted top, MEASURED on the sheet (w5Props2Data.ts); a soft STEP he hops onto, over the lip's 26 px hoist), how far it reaches past
   *  the cart's end (the offer frame grows 19.6 that way), and so how far it runs in under the tray's end (22.6: there the cart is open, he
   *  sits tucked under it) */
  seatW: TO.seat.w,
  seatUp: TO.drawH - TO.seat.top,
  seatOut: TO.foldedX,
  seatUnder: TO.seat.w - TO.foldedX,
  /** on its seat (standing or sat) he is DRAWN this far down into the cushion (px; as his feet go into a soft bed): never his body */
  seatSink: 3,
  /** at the FAR end of its stretch, before it turns: he is on its floor ahead of it within this much bark (px), so it offers there. A
   *  patient child waiting just outside its reach (the lead, 5-83, waiting as Dot says: 40 px outside it) is offered on its first arrival */
  farOffer: 300,
  /** offered, it HOLDS (its wait does not count) while he stands on its floor within this much bark of its seat's open side (px): a child
   *  who walks up and thinks about it never has the seat folded away under his nose (the lead, playing 5-83, 12-21). It counts again once
   *  he steps back */
  hold: 60,
  /** but never longer than this from the offer (s): then it folds and goes, so it never blocks a lane for good (it offers again on its
   *  next arrival). While he is ON its seat it stays, as before */
  cap: 10,
  /** bark it needs between him and its end, past the seat's reach, to offer it (px): closer than that (he walked up to it while it paused
   *  at a turn), it holds still with its seat folded: the seat never folds out onto him */
  seatRoom: 4,
  /** the seat folding out, offered, folding away (s) */
  out: 0.35,
  wait: 3.0,
  fold: 0.35,
  /** the pause at the far end of its stretch before it turns (s) */
  turn: 0.6,
  /** parked at home at least this long (s) before it comes out again */
  park: 4,
  /** but the FIRST time a parked one is this near ahead of him (px; w5Play.ts SEE, where its lesson is said) it sets out at once, so it is
   *  never passed parked with its lesson unsaid (DIRECT-51, 12-22); after that it keeps its round. Only on its own road: from a bough below
   *  or above its one eager outing would be over, and it parked again, by the time he is there (w5Sight.ts; DIRECT-57's tree) */
  meet: 560,
  /** the shortest stretch (px): three bodies, so it rolls out, offers and goes home with room */
  minStretch: 288,
  /** bark (not soft, no gap) beyond each end of its stretch where he can wait (px): its reach and a body more */
  bark: 180,
  /** clear over its top along its stretch (px): Pokey (89) standing on it and a hand more, so it never carries him into anything */
  headroom: 110,
} as const;

export type TrolleyPhase = 'home' | 'roll' | 'turn' | 'offer' | 'wait' | 'fold';

export interface TrolleyState {
  /** its body's left side */
  x: number;
  /** the way it rolls (or will roll) */
  dir: -1 | 1;
  phase: TrolleyPhase;
  /** seconds in this phase */
  t: number;
  /** the side its seat is folded out on (0: folded away) */
  seat: -1 | 0 | 1;
  /** seconds since it last offered its seat (for TROLLEY.cap) */
  since?: number;
  /** he has met it: it set out for him, or was out within TROLLEY.farOffer ahead of him (then it keeps its round) */
  met?: boolean;
  /** on a rail (stepRail): the bank he is on, or was last on (-1 the left, 1 the right); and it has carried him over, till he steps off */
  bank?: -1 | 1;
  over?: boolean;
}

/** where its body's left side is when it is home */
export const trolleyHomeX = (tr: Trolley): number => (tr.home < 0 ? tr.x0 : tr.x1 - TROLLEY.w);
/** and at the far end of its stretch */
export const trolleyFarX = (tr: Trolley): number => (tr.home < 0 ? tr.x1 - TROLLEY.w : tr.x0);

export const newTrolley = (tr: Trolley): TrolleyState => tr.rail ? { x: trolleyHomeX(tr), dir: tr.home, phase: 'turn', t: 0, seat: 0 } : ({ x: trolleyHomeX(tr), dir: (-tr.home) as -1 | 1, phase: 'home', t: tr.start ?? TROLLEY.park - 1, seat: 0 });

export interface TrolleyInput {
  /** his middle x and feet y */
  mid: number;
  feet: number;
  /** standing on its top */
  onTop: boolean;
  /** on its offered seat, or held in it (the soft rule has him) */
  onSeat: boolean;
  /** it is ahead of him in view, within TROLLEY.meet (w5Play.ts) */
  seen?: boolean;
}

export interface TrolleyStep {
  s: TrolleyState;
  /** how far its body moved this frame (px; a rider is carried this far) */
  dx: number;
  /** it began to roll this frame (out of home, or after a turn or an offer): its wooden knock */
  rolled: boolean;
  /** its seat began to fold out this frame: its little bell */
  offered: boolean;
}

/** the bark between his body and its body on the side `side` (-1 its left, 1 its right); negative when they overlap that way */
export function trolleyGap(x: number, mid: number, side: -1 | 1): number {
  return side > 0 ? mid - TROLLEY.half - (x + TROLLEY.w) : x - (mid + TROLLEY.half);
}

/** is he near enough its floor for its politeness: between its floor and a double jump over its top */
const inBand = (tr: Trolley, feet: number): boolean => feet <= tr.y + 12 && feet >= tr.y - TROLLEY.h - TROLLEY.band;

/** he is within reach of its home's mouth (where its body stands when home): it never comes out onto him, or so close behind him that
 *  he is boxed against it */
export function mouthBusy(tr: Trolley, inp: Pick<TrolleyInput, 'mid' | 'feet'>): boolean {
  const hx = trolleyHomeX(tr);
  return inBand(tr, inp.feet) && trolleyGap(hx, inp.mid, 1) < TROLLEY.reach && trolleyGap(hx, inp.mid, -1) < TROLLEY.reach;
}

/** is its seat a floor now (folded far enough out to stand on) */
export const seatOut = (s: TrolleyState): boolean =>
  s.seat !== 0 && ((s.phase === 'offer' && s.t >= TROLLEY.out / 2) || s.phase === 'wait' || (s.phase === 'fold' && s.t < TROLLEY.fold / 2));

/** how far out its seat is drawn (0 folded .. 1 out) */
export const seatOpen = (s: TrolleyState): number =>
  s.phase === 'offer' ? Math.min(1, s.t / TROLLEY.out) : s.phase === 'wait' ? 1 : s.phase === 'fold' ? Math.max(0, 1 - s.t / TROLLEY.fold) : 0;

/** where its seat lies when out: [x0, x1] at height y */
export function trolleySeat(tr: Trolley, s: TrolleyState): { x0: number; x1: number; y: number } {
  const x0 = s.seat > 0 ? s.x + TROLLEY.w + TROLLEY.seatOut - TROLLEY.seatW : s.x - TROLLEY.seatOut;
  return { x0, x1: x0 + TROLLEY.seatW, y: tr.y - TROLLEY.seatUp };
}

/**
 * one frame of a trolley ON A RAIL (ENG-W5G; the lead's ruling 12-22, "it waits for its guest"): it stands at the bank he is on, ready, its body solid and its
 * seat folded. He steps on its tray: a beat, and it drives him over to the other bank, and stands there till he has stepped off. Off it, wherever he is (a miss,
 * a flag, a pool's put-back), it comes to his bank by itself, quicker than it drives him, and never pushes him: where he stands in its place it stops beside him.
 * It never turns with him on it, nor while he hops on it.
 */
function stepRail(tr: Trolley, s0: TrolleyState, inp: TrolleyInput, dt: number): TrolleyStep {
  const T = TROLLEY, R = RAIL, r = tr.rail!, s: TrolleyState = { ...s0, t: s0.t + dt };
  const at = (b: -1 | 1) => (b < 0 ? tr.x0 : tr.x1 - T.w), mid = inp.mid;
  // (in the air over its tray: a hop on it, still its guest)
  const above = !inp.onTop && inp.feet < tr.y - T.h - 1 && mid > s.x - T.half && mid < s.x + T.w + T.half;
  const guest = inp.onTop || (above && s.dir !== s.bank && s.phase === 'roll');
  if (!inp.onTop && !above) {
    s.over = false;
    if (mid <= r.x0 || s.bank === undefined) s.bank = mid <= (r.x0 + r.x1) / 2 ? -1 : 1;
    else if (mid >= r.x1) s.bank = 1;
  }
  const bank = s.bank ?? (mid <= (r.x0 + r.x1) / 2 ? -1 : 1);
  if (s0.bank === undefined) return { s: { ...s, bank, x: at(bank), dir: -bank as -1 | 1, phase: 'turn', t: 0 }, dx: 0, rolled: false, offered: false };
  const go = (dir: -1 | 1, speed: number, stop: number): TrolleyStep => {
    const rolled = s.phase !== 'roll' || s.dir !== dir;
    const nx = dir > 0 ? Math.min(stop, s.x + speed * dt) : Math.max(stop, s.x - speed * dt), dx = nx - s.x;
    if (dx === 0) return { s: { ...s, phase: 'turn', t: s.phase === 'turn' ? s.t : 0, dir: -bank as -1 | 1 }, dx: 0, rolled: false, offered: false };
    return { s: { ...s, x: nx, dir, phase: 'roll', t: s.phase === 'roll' ? s.t : 0 }, dx, rolled, offered: false };
  };
  if (guest && !s.over) {
    const to = -bank as -1 | 1;
    // (a beat to find his feet: he has just stepped on)
    if (s.phase !== 'roll' || s.dir !== to) {
      if (s0.phase !== 'offer') return { s: { ...s, phase: 'offer', t: 0, dir: to }, dx: 0, rolled: false, offered: false };
      if (s.t < R.go) return { s, dx: 0, rolled: false, offered: false };
    }
    const g = go(to, R.speed, at(to));
    // (in at the far bank: it has done its turn, and stands till he steps off)
    if (g.s.x === at(to)) Object.assign(g.s, { over: true, phase: 'turn', t: 0 });
    return g;
  }
  if (inp.onTop || above) return { s: { ...s, phase: 'turn', t: s.phase === 'turn' ? s.t : 0 }, dx: 0, rolled: false, offered: false };
  // (to his bank, for him; from far off it is simply there)
  if (Math.abs(mid - s.x) > R.far && s.x !== at(bank)) return { s: { ...s, x: at(bank), dir: -bank as -1 | 1, phase: 'turn', t: 0 }, dx: 0, rolled: false, offered: false };
  let stop = at(bank);
  if (inBand(tr, inp.feet)) {
    const side = mid < s.x + T.w / 2 ? -1 : 1;
    if (side < 0 && bank < 0) stop = Math.max(stop, Math.min(s.x, mid + T.half + R.room));
    if (side > 0 && bank > 0) stop = Math.min(stop, Math.max(s.x, mid - T.half - R.room - T.w));
  }
  return go(stop === s.x ? bank : stop > s.x ? 1 : -1, R.back, stop);
}

/** one frame of a trolley (pure) */
export function stepTrolley(tr: Trolley, s0: TrolleyState, inp: TrolleyInput, dt: number): TrolleyStep {
  if (tr.rail) return stepRail(tr, s0, inp, dt);
  const s: TrolleyState = { ...s0, t: s0.t + dt };
  let dx = 0, rolled = false, offered = false;
  const T = TROLLEY;
  const hx = trolleyHomeX(tr), fx = trolleyFarX(tr);
  const near = inBand(tr, inp.feet);
  // (rolling `dir`, he is in its way: ahead of it within reach on its floor (on its `dir` side), or over it in the air. Behind it, even
  //  pressed against its back, he is not: it rolls on away from him)
  const ahead = (x: number, dir: -1 | 1) => trolleyGap(x, inp.mid, dir) >= -2;
  const over = (x: number) => trolleyGap(x, inp.mid, 1) < -2 && trolleyGap(x, inp.mid, -1) < -2 && inp.feet < tr.y - T.h - 2;
  const inWay = (x: number, dir: -1 | 1) => near && !inp.onTop && ((ahead(x, dir) && trolleyGap(x, inp.mid, dir) < T.reach) || over(x));
  const offer = (dir: -1 | 1) => {
    // (over it, not beside it: it only holds still, seat folded, till he has come down; and right up against it, with no room for the
    //  seat, the same: it holds, folded, till he has stepped back or gone over)
    if (!ahead(s.x, dir) || trolleyGap(s.x, inp.mid, dir) < T.seatOut + T.seatRoom) return;
    Object.assign(s, { phase: 'offer', t: 0, seat: dir, since: 0 });
    offered = true;
  };
  // (offered: he stands on its floor at its seat's open side, within TROLLEY.hold of it (not on it, not past it): it holds for him)
  const atSeat = (): boolean => {
    if (!s.seat || !near || inp.onTop) return false;
    const sp = trolleySeat(tr, s);
    const gap = s.seat < 0 ? sp.x0 - (inp.mid + T.half) : inp.mid - T.half - sp.x1;
    return gap >= -2 && gap <= T.hold;
  };
  // (at its far end, facing out: he is on its floor ahead of it within farOffer (not on its top, not over it))
  const farOffer = () => {
    if (s.dir === tr.home || s.x !== fx || !near || inp.onTop || !ahead(s.x, s.dir) || trolleyGap(s.x, inp.mid, s.dir) >= T.farOffer) return;
    offer(s.dir);
  };
  if (s.phase === 'home') {
    // (the first time he sees it parked it sets out at once: TROLLEY.meet; the walking one only: ENG-W5G's rail trolley has its own rule)
    const meet = !!inp.seen && !s.met && !(tr as { rail?: unknown }).rail;
    if ((s.t >= T.park || meet) && !mouthBusy(tr, inp)) {
      Object.assign(s, { phase: 'roll', t: 0, dir: -tr.home, met: s.met || meet });
      rolled = true;
    }
  } else if (s.phase === 'turn') {
    // (pausing at the far end: he walks up to wait there, it offers)
    farOffer();
    if (s.phase === 'turn' && s.t >= T.turn) {
      Object.assign(s, { phase: 'roll', t: 0, dir: -s.dir });
      rolled = true;
    }
  } else if (s.phase === 'offer') {
    s.since = (s0.since ?? 0) + dt;
    if (s.t >= T.out) Object.assign(s, { phase: 'wait', t: 0 });
  } else if (s.phase === 'wait') {
    s.since = (s0.since ?? 0) + dt;
    // (while he is on its seat, or held in it, it stays: it never rolls off with him or from under him)
    if (inp.onSeat) s.t = Math.min(s.t, T.wait - dt);
    // (while he stands at its seat's open side, its wait does not count, up to TROLLEY.cap from the offer: then it folds and goes)
    else if (atSeat()) s.t = s.since >= T.cap ? T.wait : s0.t;
    if (s.t >= T.wait) Object.assign(s, { phase: 'fold', t: 0 });
  } else if (s.phase === 'fold') {
    if (inp.onSeat) Object.assign(s, { phase: 'wait', t: T.wait - dt });
    else if (s.t >= T.fold) {
      // (then away from him, the way it came: home)
      Object.assign(s, { phase: 'roll', t: 0, dir: -s.seat, seat: 0 });
      rolled = true;
    }
  } else if (s.phase === 'roll') {
    if (!inp.onTop && inWay(s.x, s.dir)) offer(s.dir);
    else {
      const towardHome = s.dir === tr.home;
      const end = towardHome ? hx : fx;
      const nx = s.dir > 0 ? Math.min(end, s.x + T.speed * dt) : Math.max(end, s.x - T.speed * dt);
      dx = nx - s.x;
      s.x = nx;
      if (s.x === end) {
        // (home: in, out of his lane; never with him on its top, it waits at the mouth till he steps off. The far end: a pause, then back,
        //  unless he is waiting on its floor ahead of it within farOffer: then it offers there first)
        if (towardHome) {
          if (!inp.onTop) Object.assign(s, { phase: 'home', t: 0 });
        } else {
          Object.assign(s, { phase: 'turn', t: 0 });
          farOffer();
        }
      }
    }
  }
  if (inp.seen && s.phase !== 'home' && Math.max(trolleyGap(s.x, inp.mid, 1), trolleyGap(s.x, inp.mid, -1)) < T.farOffer) s.met = true;
  return { s, dx, rolled, offered };
}

// ───────────────────────────── hop props (5-1's walk-and-hop rhythm; w5-plan "5-1 Arrival") ─────────────────────────────
//
// Small solid things on the path he hops over or lands on: a fallen orchid pot, a rolled rug, a teacup on its side. Each is a block from
// its top down to the bed, as a floor is (a lone block under WALL_H would be walked through from the side, engine.ts's wall check), and
// says whether its top is soft: the pot and the cup are HARD, the rolled rug is SOFT (the one rule: a rug is soft; stopped on it he sits).

export type HopPropKind = 'pot' | 'rug' | 'cup';
/** each prop's size as drawn (px, beside Pokey's 89) and whether its top is soft ground */
export const HOP_PROP: Record<HopPropKind, { w: number; h: number; soft: boolean }> = {
  // (the art sets the sizes: w5-props2.webp's pot 62x35.7 and cup 41.3x34, drawn 1 px into the ground line; the rolled rug 92x39.9 drawn
  //  sunk SOFT_SINK. Each top is where his feet read on the painting at his middle (the art's standTop, MEASURED: w5Props2Data.ts): the pot
  //  32.7 over the floor, the cup 29.5, the rug 30.9 (its two takes' 7 and 5, met at 6); solid only over its `stand` span: propSpan)
  pot: { w: W5B_FRAMES.pot.drawW, h: W5B_FRAMES.pot.drawH - 1 - W5B_FRAMES.pot.standTop, soft: false },
  rug: { w: W5B_FRAMES.rugA.drawW, h: W5B_FRAMES.rugA.drawH - 3 - (W5B_FRAMES.rugA.standTop + W5B_FRAMES.rugB.standTop) / 2, soft: true },
  cup: { w: W5B_FRAMES.cup.drawW, h: W5B_FRAMES.cup.drawH - 1 - W5B_FRAMES.cup.standTop, soft: false },
};
/** soft pieces are drawn this far INTO the ground line (px; the art's sinkPx) */
export const SOFT_SINK = 3;
/** which painted take a prop is drawn with (the rug has two, by its x) */
export const propPiece = (p: { kind: HopPropKind; x: number }): 'pot' | 'cup' | 'rugA' | 'rugB' => (p.kind === 'rug' ? (Math.round(p.x / 97) % 2 ? 'rugB' : 'rugA') : p.kind);
/** a prop's SOLID span (world x): the part of its painting at its top's height (the art's `stand`, mirrored when flipped), drawn centred on
 *  its x. Past it the painting falls away, so he never stands floating over spilled soil, a saucer or a rug's rolled end */
export function propSpan(p: { kind: HopPropKind; x: number; flip?: boolean }): { x0: number; x1: number } {
  const f = W5B_FRAMES[propPiece(p)];
  const [a, b] = f.stand;
  const left = p.x - f.drawW / 2;
  return p.flip ? { x0: left + f.drawW - b, x1: left + f.drawW - a } : { x0: left + a, x1: left + b };
}

/** SOFT BEDS (World 5's painted soft ground, ART-W5PROPS): a bolster or a moss bed lying on the floor, soft (the one rule): its two
 *  painted takes, and where his feet go on it (the art's walkTopY from its top, drawn SOFT_SINK into the ground) */
export type SoftBedKind = 'bolster' | 'mossBed';
export const SOFT_BED: Record<SoftBedKind, readonly ['bolsterA', 'bolsterB'] | readonly ['mossBedA', 'mossBedB']> = {
  bolster: ['bolsterA', 'bolsterB'],
  mossBed: ['mossBedA', 'mossBedB'],
};
/** a soft bed's painted piece, its width and its walking top over the floor (px) */
export function softBedOf(kind: SoftBedKind, take: 0 | 1): { piece: (typeof SOFT_BED)[SoftBedKind][number]; w: number; up: number } {
  const piece = SOFT_BED[kind][take];
  const f = W5B_FRAMES[piece];
  return { piece, w: f.drawW, up: Math.round((f.drawH - SOFT_SINK - f.walkTopY) * 10) / 10 };
}
/** the tallest a prop may stand over the path (px): a plain hop (JUMP_RISE ~108) clears it with room for his feet's arc */
export const HOP_PROP_MAX = 70;

/** a hop prop standing on the floor at (x, y), its middle at x */
export interface HopProp {
  kind: HopPropKind;
  x: number;
  y: number;
  flip?: boolean;
  /** a cup only: it rocks once under him as he lands on it, and settles (cupRock; ENG-W5T): the drawing's alone, his footing never moves */
  rocks?: true;
}
/** the cup's one rock (DIRECT-51, 12-22): how far it tips at most (radians: at his feet, 10 px off its middle, under 1 px), and for how long (s) */
export const CUP_ROCK = { tip: 0.085, secs: 0.7 } as const;
/** its lean (radians, + clockwise) `t` seconds after he landed on the side `side` (-1 its left, 1 its right): over that way, back past the middle,
 *  and still. 0 before, after, and at the moment itself */
export const cupRock = (t: number, side: -1 | 1): number =>
  t <= 0 || t >= CUP_ROCK.secs ? 0 : side * CUP_ROCK.tip * 1.305 * Math.sin((t / CUP_ROCK.secs) * Math.PI * 2) * (1 - t / CUP_ROCK.secs);
/** a soft bed lying on the floor at (x, y), its middle at x: which painted take, and its walking top over the floor */
export interface SoftBed {
  piece: string;
  x: number;
  y: number;
  up: number;
}

/** how he wobbles as he pulls against the silk in the seat (W5Play.wobble): world px, how quick; how long after a wiggle */
export const WOBBLE = { px: 5, rate: 38, hold: 0.3 } as const;

// ───────────────────────────── the record of treats taken ─────────────────────────────

/** the game's record of World 5's treats, a cake sniffed or a cup drunk (w5Tempt.ts; saveFile.ts keeps it with the game, so a new game starts with none; the
 *  key and the words `eaten`, `cakes` are the saves' own) */
export const CAKE_KEY = 'sloth_w5_cakes';
export interface CakeRecord {
  v: 1;
  eaten: number;
  /** the stages a cake was eaten in */
  stages: string[];
}

type CakeStore = Pick<Storage, 'getItem' | 'setItem'> | null;
function cakeStore(): CakeStore {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

/** only a well-formed record counts; anything else is no cake eaten */
export function parseCakes(raw: string | null): CakeRecord {
  const none: CakeRecord = { v: 1, eaten: 0, stages: [] };
  if (!raw) return none;
  try {
    const o = JSON.parse(raw);
    if (!o || o.v !== 1 || typeof o.eaten !== 'number' || !Array.isArray(o.stages)) return none;
    return { v: 1, eaten: Math.max(0, Math.floor(o.eaten)), stages: o.stages.filter((s: unknown) => typeof s === 'string' && /^5-\d{1,2}$/.test(s)).slice(0, 12) };
  } catch {
    return none;
  }
}

export function loadCakes(store: CakeStore = cakeStore()): CakeRecord {
  try {
    return parseCakes(store?.getItem(CAKE_KEY) ?? null);
  } catch {
    return parseCakes(null);
  }
}

/** a cake was eaten in this stage */
export function recordCake(stageId: string, store: CakeStore = cakeStore()): CakeRecord {
  const r = loadCakes(store);
  const next: CakeRecord = { v: 1, eaten: r.eaten + 1, stages: r.stages.includes(stageId) ? r.stages : [...r.stages, stageId] };
  try {
    store?.setItem(CAKE_KEY, JSON.stringify(next));
  } catch {
    /* storage full or blocked: it is not on the record */
  }
  return next;
}

/** a stage of World 5 cleared with nothing sniffed or sipped: it is off the record again (the count of all he ever ate stays) */
export function forgetCakes(stageId: string, store: CakeStore = cakeStore()): void {
  const r = loadCakes(store);
  if (!r.stages.includes(stageId)) return;
  try {
    store?.setItem(CAKE_KEY, JSON.stringify({ ...r, stages: r.stages.filter((s) => s !== stageId) }));
  } catch {
    /* storage blocked: the record stays as it was */
  }
}

/** is a stage of World 5 still on the record: a treat taken on it, and not yet cleared since without one */
export const anyCakeEaten = (store: CakeStore = cakeStore()): boolean => loadCakes(store).stages.length > 0;

/** the Queen's line about the cake (storyBosses.ts, World 5's guardian): true only if no cake was eaten in all of World 5 */
export function queenCakeLine(eaten: boolean): string {
  return eaten ? 'You ate the cake, darling. Everyone does.' : 'And you didn\'t eat the cake. Nobody has ever not eaten the cake.';
}

// ───────────────────────────── the Butler ─────────────────────────────

export const BUTLER = {
  /** how far out in front of him his hand holds what he offers (px) */
  trayOut: 46,
  /** his face, over his feet (px; he stands 104, w5Creatures.ts BUTLER_H): where the card of a line of his points (speaker.ts) */
  face: 82,
} as const;

/** every butler's FACE in a stage's World 5 rows, as it starts: whose line a level may lay (lay.ts), and where his card points (W5Play.guideThings).
 *  A new kind of butler adds his own here */
export const butlerFaces = (w5: Pick<W5Extras, 'rude'>): Array<{ x: number; y: number }> => [
  ...(w5.rude?.cuppers ?? []).map((b) => ({ x: b.x, y: b.y - BUTLER.face })),
  ...(w5.rude?.pourers ?? []).map((b) => pourerFace(b, (b.x0 + b.x1) / 2)),
];
/** a pouring butler's face, on his bough beside his spout (at `px`, its x): he walks it as he follows Pokey */
export const pourerFace = (b: { perch: number; side: -1 | 1 }, px: number): { x: number; y: number } => ({ x: px + b.side * POUR.spoutOut, y: b.perch - BUTLER.face });

/** a box round something live that a speech card may not lie on (world px; W5Play.guideDangers) */
export interface DangerBox { x0: number; x1: number; y0: number; y1: number }
/** a butler in his: half his width, his head over his feet, and his shoes left out (px). His own card stands right over his head or right under his
 *  bough (dotGuidePerch.ts placeSpeaker), and the air kept round the box (WANT_CLEAR) covers his hair and his shoes */
export const BUTLER_BOX = { half: 40, up: 92, foot: 12 } as const;
/** one who stands on a floor and holds something out, his hand with it */
export const butlerBox = (b: { x: number; y: number; dir: -1 | 1 }): DangerBox => {
  const hand = b.x + b.dir * (BUTLER.trayOut + 18), back = b.x - b.dir * BUTLER_BOX.half;
  return { x0: Math.min(hand, back), x1: Math.max(hand, back), y0: b.y - BUTLER_BOX.up, y1: b.y - BUTLER_BOX.foot };
};

/** what the camera shows (world units): its left and right, top and bottom */
export interface ViewBox {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

/** is a body (middle x, y; w by h) on the screen, at least `inset` px inside every edge of the view? */
export const onScreen = (v: ViewBox, x: number, y: number, w: number, h: number, inset = 0): boolean =>
  x - w / 2 >= v.x0 + inset && x + w / 2 <= v.x1 - inset && y - h / 2 >= v.y0 + inset && y + h / 2 <= v.y1 - inset;

// ───────────────────────────── the Seamstress ─────────────────────────────

/** the Queen's seamstress, a pink lace-aproned spider: a figure in the scene (figures.ts; 5-4), never an animal: she knits */
export const SEAMSTRESS = {
  /**
   * how tall she stands knitting (world units): a head over Pokey, so she reads as a figure upright and sideways (she was 96, the Butler's
   * height, and upright at 320 x 782 she was lost among the sheet's lace, QA v200); her tell stands taller (w5Creatures seamTop)
   */
  h: 124,
} as const;



// ───────────────────────────── shy orchids (5-1's roadside; w5-plan "5-1 Arrival") ─────────────────────────────
//
// Roadside orchids that close AS HE PASSES and open again behind him. Dressing
// only: never a floor, never a cost. Drawn from the painted open / half / closed frames (w5-props.webp).

/** a shy orchid growing from the floor at (x, y), `w` wide */
export interface ShyOrchid {
  x: number;
  y: number;
  w: number;
  /** its own number: once he has been beside it, it opens again this far behind him (px), not at SHY.behind. Upright shows only about 125 px
   *  behind him, so one he is meant to SEE open again carries 60 to 100, and it pops open (SHY.pop; DIRECT-51, 12-22) */
  opens?: number;
}

/** a shy orchid's state: how open it is (1 open .. 0 closed), whether it is shut for him, and (one with its own `opens`) whether he has been
 *  beside it since he came */
export interface ShyState {
  open: number;
  shut: boolean;
  beside?: boolean;
}

export const SHY = {
  /** it closes once his middle comes this near (px): as he passes, not before he can see it open */
  near: 140,
  /** and opens again once he is this far from it (px), behind him (more than `near`, so it never flickers at the edge) */
  behind: 220,
  /** one with its own number (ShyOrchid.opens): the least it may be (px), and how near he must come back for it to shut again, as a part of
   *  that number (never a flicker at its edge) */
  opensMin: 40,
  back: 0.6,
  /** and it POPS open (s): he runs at 285 px/s and upright it is off his screen some 160 px behind him, so at the others' 0.9 s he saw it
   *  7% open as it left (MEASURED on the page, 390x844) */
  pop: 0.3,
  /** how long it takes to close, and to open again (s) */
  close: 0.5,
  open: 0.9,
  /** its width by default (px): the bloom is drawn by HEIGHT (h), so this is its room on the road only */
  w: 72,
  /** drawn this tall (px), open or closed: under Pokey's 89, a roadside bloom beside him, never over him (the lead 12-21) */
  h: 72,
} as const;

/** one frame of a shy orchid (pure): how open it is (1 open .. 0 closed) and whether it is closing for him; from his middle x */
export function stepShy(o: ShyOrchid, st: ShyState, mid: number, dt: number): ShyState {
  const d = Math.abs(mid - o.x);
  let shut = d < SHY.near ? true : d >= SHY.behind ? false : st.shut;
  // (its own number: beside it once, it goes by `opens` until he is right away from it)
  let beside = false;
  if (o.opens !== undefined && d < SHY.behind) {
    const near = d < o.opens * SHY.back;
    beside = near || !!st.beside;
    if (beside) shut = near ? true : d >= o.opens ? false : st.shut;
  }
  const open = shut ? Math.max(0, st.open - dt / SHY.close) : Math.min(1, st.open + dt / (o.opens !== undefined ? SHY.pop : SHY.open));
  return beside ? { open, shut, beside } : { open, shut };
}

// ───────────────────────────── Meeca's carvings ─────────────────────────────

/** words carved in a trunk, the top line's middle at (x, y); the game draws the letters, shaky, as if cut on the move */
export interface Carving {
  x: number;
  y: number;
  lines: string[];
  /** the letters' height (px) */
  size?: number;
  /** a painted trunk is drawn behind the words: its foot (ground) */
  trunk?: { ground: number; w: number; h: number };
  /** laid by a row (lay.ts Beat.carvings): which of Meeca's warnings this is (meecaLines.ts MEECA_WARNINGS id); its letters are the ones
   *  the player cut in 5-M (meecaCarved.ts carvingsForPokey), read as the stage starts (w5Play.ts), her own words on a fresh save */
  warn?: string;
}

/** a carving cut up on a branch (the player cut it high in 5-M: CarvedWarning.high) sits this much higher on its trunk (px) */
export const CARVING_HIGH = 110;

/** the firefly (Flicker) at the screen's left edge, once (5-1; w5-plan ruling 4): how long his pass lasts (s), his drawn height (px,
 *  small: FLICKER_DRAW_H 40 is his size by Meeca), where on the view's left he flies (fractions of the view's width) and the height band
 *  (fractions of its height) upright and sideways: under the HUD band and Dot's bubble, over Pokey and Dot by him */
export const FIREFLY = {
  life: 4.5,
  h: 30,
  x: [0.035, 0.075] as const,
  upright: [0.36, 0.45] as const,
  sideways: [0.43, 0.58] as const,
} as const;

/** where the firefly is in the view (view px) a share `u` (0..1) of the way through his pass, and how shown (0..1) */
export function fireflyAt(u: number, vw: number, vh: number): { x: number; y: number; a: number } {
  const band = vh > vw ? FIREFLY.upright : FIREFLY.sideways;
  const x = vw * (FIREFLY.x[0] + (FIREFLY.x[1] - FIREFLY.x[0]) * (0.5 + 0.5 * Math.sin(u * Math.PI * 3)));
  const y = vh * (band[1] - (band[1] - band[0]) * u) + Math.sin(u * 19) * 4;
  const a = Math.min(1, u / 0.12, (1 - u) / 0.18);
  return { x, y, a: Math.max(0, a) };
}

/** one letter of a carving: where it sits off its even place, its tilt and its size share. The same words always shake the same way. */
export function shakyLetters(text: string, seed = 0): Array<{ ch: string; dx: number; dy: number; rot: number; k: number }> {
  let a = (seed * 2654435761 + text.length * 40503) >>> 0;
  const rnd = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return [...text].map((ch) => ({ ch, dx: (rnd() - 0.5) * 3, dy: (rnd() - 0.5) * 6, rot: (rnd() - 0.5) * 0.24, k: 0.92 + rnd() * 0.16 }));
}

// ───────────────────────────── the table set for two ─────────────────────────────

/** the little table in the middle of the path (5-1): two soft chairs, china cups, the cakes, the pot, and the card */
export interface TeaTable {
  x: number;
  y: number;
  card: string;
}

export const TABLE_CARD = 'Do sit. The pot is warm. It is always warm.';

// ───────────────────────────── a stage's World 5 pieces ─────────────────────────────

/** what a World 5 stage adds (ProtoExtras.w5), read by w5Play.ts */
export interface W5Extras {
  /** first-time lessons this level takes as known (W5_TEACH's names): Dot never says them here (DirectLayout.known; ENG-W5D) */
  known?: string[];
  /** the light: golden afternoon (5-1 to 5-3), dusk, misty violet twilight (never night: World 8 is the night) */
  mood?: 'gold' | 'dusk' | 'twilight';
  tables?: TeaTable[];
  carvings?: Carving[];
  /** figures in the scene: painted, scenery only (figures.ts; laid by data: lay.ts Beat.figures; ENG-W5T) */
  figures?: import('./figures.ts').Figure[];
  /** stand-to-find: bare stumps with a sparkle, each hiding a petal (laid by data: lay.ts Beat.stumps) */
  stumps?: FindStump[];
  /** the polite tea trolleys (laid by data: lay.ts Beat.trolleys) */
  trolleys?: Trolley[];
  /** hop props on the path (laid by data: lay.ts Beat.props; their blocks are platforms) */
  props?: HopProp[];
  /** soft beds on the path (laid by data: lay.ts Beat.softBeds; their soft blocks are platforms) */
  beds?: SoftBed[];
  /** shy orchids by the road (laid by data: lay.ts Beat.shyOrchids): dressing, never a floor */
  shy?: ShyOrchid[];
  /** the firefly's one pass at the screen's left edge, when he first reaches x (laid by data: lay.ts Beat.firefly) */
  firefly?: { x: number; when?: import('./w5LightRow.ts').LightMoment };
  /** (ENG-LIGHT) the light by his x, in place of `mood` (laid by data: lay.ts DirectLayout.light; w5LightRow.ts) */
  light?: import('./w5LightRow.ts').LightStop[];
  /** the light goes by height: the spawn's floor its stops are measured from (lay.ts lightBy) */
  lightFoot?: number;
  /** (ENG-LIGHT) the lamps, lanterns and candles, lit by the light row's mood (laid by data: lay.ts Beat.lights) */
  lights?: import('./w5LightRow.ts').LightSource[];
  /** the bounce blooms (laid by data: lay.ts Beat.blooms; their bouncy platforms are in the stage), and whether each is over water: the
   *  first over water in view brings Dot's line (W5_TEACH.bloom) */
  blooms?: Array<{ x: number; y: number; wet: boolean }>;
  // ── ENG-W5C ── the polite chairs, the dining room and the bounce cushions (w5Chairs.ts; laid by data: lay.ts Beat.chairs/dining/cushions)
  followers?: ChairStretch[];
  dining?: DiningPiece[];
  cushions?: Cushion[];
  /** (ENG-W5E) 5-4's musical web: the leaf pads in a tune, the silk lines that let go, the spider who bows (w5Pads.ts) */
  web?: import('./w5Pads.ts').W5Web;
  /** ENG-W5D: the feast at bug size (laid by data: lay.ts Beat's FeastBeat rows; w5Feast.ts) */
  feast?: import('./w5Feast.ts').FeastRow;
  /** ENG-W5G: the rude pieces (w5Rude.ts; laid by data: w5RudeLay.ts) */
  rude?: import('./w5RudePlay.ts').RudeStage;
  // ── ENG-W5H ──
  /** the moonflowers and their light and shade steps (laid by data: lay.ts Beat.moons; w5Moon.ts) */
  moons?: import('./w5Moon.ts').Moon[];
  /** the one-screen rooms, and where every try runs at once (laid by data: lay.ts Beat.rooms, Beat.crowd; w5Rooms.ts) */
  rooms?: import('./w5Rooms.ts').RoomsRow;
  // ── /ENG-W5H ──
}

// ───────────────────────────── what Dot says the first time ─────────────────────────────

/**
 * Dot's first-time lines for each piece, in the old look's words (said where the piece first comes into view, once per stage: w5Play
 * tip). The new look swaps each for Matt's short line (w5Lines.ts: 8 words or fewer, naming the thumb move).
 */
export const W5_TEACH = {
  /** the soft-ground rule (the lead's words, 12-21; w5Soft.test.ts holds them verbatim): his eyes first droop on soft; he first sits */
  soft: 'Soft makes you sleepy, Pokey. Don\'t stop on it.',
  sat: 'Wiggle! Left, right, left, right!',
  /** the first stump with a sparkle (the lead's words, 12-21) */
  stump: 'A sparkle on bare bark. Stand by it a moment.',
  /** the first bounce bloom over water (the lead's words, 12-22; rowsRow.test.ts holds them) */
  bloom: 'A bouncy bloom! Land on it to cross.',
  /** the first polite trolley (the lead's words, 12-22; w5Trolley.test.ts holds them verbatim) */
  trolley: 'How polite. Flick up and hop over it.',
  // ── ENG-W5C ── (the lead's words, 12-22, direct-52.txt; w5Chairs.test.ts holds them verbatim)
  follow: 'It moved! Look at it and it stops.',
  back: 'The wooden back is safe. The seat isn\'t.',
  // (ENG-W5E: the lead's words, direct-54.txt 12-22; padsRow.test.ts holds them verbatim)
  pads: 'Watch first. They go in order.',
  silkline: 'Shiny ones let go! Green ones hold.',
  /** the first trolley on a rail (ENG-W5G; the lead's words, 12-22; trolleyRail.test.ts holds them verbatim) */
  rail: 'It waits for you! Hop on and ride across.',
  // ── ENG-W5H ── (the lead's words, 12-22, direct-58.txt and direct-59.txt)
  /** the first moonflower in view; the first one-screen room */
  moon: 'The flower\'s breathing. Walk with it.',
  room: 'Miss one and it\'s back to its door.',
  // ── /ENG-W5H ──
  chair: 'Soft chairs. They pull you in as you pass. Slide right on by, and never sit down',
  cake: 'Tiny cakes! They look like treats, but they make you sleepy and slow. Flick up and jump over them',
  ate: 'You ate the cake! Now you\'re sleepy and slow. Keep going, it wears off',
  butler: 'A butler, offering cake. Tap to punch the tray away, or jump right over him',
  pot: 'That teapot puffs sleepy steam. When the lid rattles, wait, then slide past between puffs',
  steam: 'You breathed the steam! Sleepy for a bit. Go between puffs',
  thread: 'Those threads hum if you touch them, and the spiders wake and come. Flick up and jump over them',
  hummed: 'It hummed! Here come the spiders',
  orchid: 'The big orchids close on a beat. When one shivers, it\'s about to shut. Flick up onto it while it\'s open',
  sway: 'This orchid sways. Jump when it swings close.',
  cocoon: 'Somebody\'s wrapped up in that cocoon! Tap to punch it open and set them free',
  silk: 'A silk line, like a vine. Flick up into it to swing',
  spider: 'A jumping spider! It crouches before it rushes. Tap to punch it, or jump on it',
} as const;
