/**
 * w4Play — World 4's pieces of play, run together during a stage (the Mist Cascades): falling rocks, the patience fern and the mist,
 * the falls that can be turned off and the pools they feed, the wind chimes, Dot's knots, the capuchins and the fruit that distracts
 * them. The rules live in their own pure modules (rockfall, patience, waterfalls, w4Kit, capuchin); this file keeps their state for one
 * run, steps them against Pokey each frame, and draws them. The engine only hands it what it needs through `W4Host`, so engine.ts gains
 * a field, a step call and two draw calls rather than seven mechanics.
 *
 * The pieces are painted (w4Art.ts, art batches 1 and 2); each draw keeps a plain-shape stand-in for the moment before the atlas loads,
 * except the falling rocks (w4Grit.ts), which are only ever painted: their sheets are decoded before the stage starts.
 * The falls are the painted waterfall set (w4FallsArt.ts) laid on each fall's box: its lip, its bodies pouring, easing and drying, and
 * the white water and mist where it lands.
 */
import { drawDotFrame, flyFrame } from './dotSprite.ts';
import { sovereignSprite } from './sovereignSprite.ts';
import { bakeW4Bent, drawW4, drawW4Bent, drawW4Cut, w4ArtReady, w4Height, type W4Piece } from './w4Art.ts';
import { drawFallBodies, drawFallFoot, drawFallLips, drawFallsBit } from './w4FallsArt.ts';
import { drawFx } from './bossFx.ts';
import { drawLogArt } from './protoArt.ts';
import { COLLAR_AT, drawCollar } from './collarArt.ts';
import { drawKeepHorn, drawKeepPose, isKeepPose, keepPoseSize, type KeepPose } from './keepArt.ts';
import { bristleGrace, CAP, capBlocks, fumbleHorn, HORN, looking, newCapuchin, SCOOT, stepGuard, stepLookout, stepThief, type CapState, type Capuchin } from './capuchin.ts';
import { sound } from './audio.ts';
import { budOpen, frondSolid, full, inShade, isStill, mistReveal, newPatience, onSpot, PATIENCE, spotY, stepPatience, type PatienceSpot, type PatienceState } from './patience.ts';
import { BUD_IN, budArtLoad, budFade, budLook, drawBudArt, drawBudPad, LEAF_BESIDE, PAD_OVER } from './budArt.ts';
import { ROCK, rockAt, rockHits, type RockDrop } from './rockfall.ts';
import { drawGritBit, drawRockFx, drawSoftColumn, drawSoftShadow, rockShake } from './w4Grit.ts';
import { glowPic } from './glow.ts';
import { FALLS, fallPush, fallWall, inColumn, inFall, plugged, poolLogY, stepFlow, stepPool, type Pool, type Waterfall } from './waterfalls.ts';
import { KNOT_MARK_FADE, WAIT_CUE, WAIT_OFF_LINE, spotGlow, dotBeside, type HimAt, WAIT_LINE, besideDot, besidePlace, caughtAt, dotWaitAt, nearSpot, chimeHeard, chimeLean, chimeSeen, dotAtKnot, knotMoment, knotMark, knotSpotX, knotTeach, knotTimes, knotWaitKind, newKnot, newWaitCue, stepKnot, stepWaitCue, underKnot, type Chime, type DotKnot, type KnotState, type KnotTimes, type WaitCue, type WaitKind } from './w4Kit.ts';
import { NET, stillOnNet, type Net } from './net.ts';
import { drawSlitPatch, drawTangledDot } from './netArt.ts';
import { SLIT_CUE, SLIT_WHERE, atSlit, byFarKnot, dotAtSlit, newScout, newSlit, newSlitCue, scoutAt, slitMark, slitOpen, slitTimes, stepScout, stepSlit, stepSlitCue, tripHazard, type ScoutState, type Slit, type SlitCue, type SlitState, type SlitTimes } from './w4Net.ts';
import { isEasy } from './difficulty.ts';
import { zoneState, type Zone } from './zones.ts';
import { TIMED } from './physics.ts';
import type { Collectible, Platform, PlayerState as Player, Vine } from './types.ts';
import { FONT_UI } from './fonts.ts';

/** a fruit hanging in a tree: punch near it and it drops to `ground`, where a capuchin can smell it; it grows back after a while */
export interface FruitTree {
  x: number;
  y: number;
  ground: number;
  /** which side of its fruit the trunk stands (drawn only): -1 left (the default), 1 right */
  trunk?: 1 | -1;
}

/** warm air rising out of the mist (4-7): an open leaf inside it is lifted, like the vents' warm air in World 9 */
export interface Updraft {
  x0: number;
  x1: number;
  top: number;
  bottom: number;
}

/**
 * a sign of the Sky Sovereign overhead (4-9, the climb to her aerie), played once when he first passes x: she glides high across the
 * view while her shadow races along the ledge at y, or one of her feathers drifts down from above him to settle on that ledge
 */
export interface Omen {
  x: number;
  y: number;
  kind: 'shadow' | 'feather';
}
/** an omen's length (s): the shadow's pass, and the feather's drift down (it lies on the ledge a while after) */
export const OMEN = { shadow: 3.2, feather: 6, rest: 8 } as const;

/** a painted World 4 piece standing in the scene, behind Pokey (a channel along a shelf, a cave): bottom middle at (x, b), `w` wide */
export interface W4Decor {
  n: W4Piece;
  x: number;
  b: number;
  w: number;
  flip?: boolean;
  /** the id of the fall whose water it shows: drawn faint once that fall runs dry */
  wet?: number;
}

/** what a World 4 stage adds (ProtoExtras.w4) */
export interface W4Extras {
  rocks?: RockDrop[];
  patience?: PatienceSpot[];
  falls?: Waterfall[];
  /** `art`: where the basin is painted (its middle, its bottom, its width), when it is not centred under its fall */
  pools?: Array<Pool & { art?: { cx: number; b: number; w: number } }>;
  chimes?: Chime[];
  knots?: DotKnot[];
  /** torn slits in the nets (w4Net.ts): he holds one open, Dot slips through to a far knot */
  slits?: Slit[];
  monkeys?: Array<Capuchin & { petalId?: number }>;
  fruit?: FruitTree[];
  updrafts?: Updraft[];
  /** a fall this far below the ledge he last stood on is a fall into the mist (4-7: the gaps have no floor) */
  deepFall?: number;
  /** the stage goes down, back and forth across the cliff (4-7). The engine no longer reads this for travel: 4-7's plan names
   *  `travel: 'down'` (stagePlan.ts, stageModes.ts), and stageModes.test.ts holds the two together */
  descent?: boolean;
  /** the ledges in the order the path takes them (4-7): the view always shows the next one as well as him (engine landingToShow) */
  route?: number[];
  /** a wider view than usual (4-7, where the next ledge is far across and far down): the world shown, held sideways (its height) and
   *  upright (its width), in place of the engine's 540 and 440 */
  view?: { land: number; port: number };
  /** 4-3: the tree up to the shelf beside a fall (the fall's id, the trunk's x): standing at the foot of the pouring fall, the
   *  view turns to show the tree too, so it is on screen when Dot says to climb it, held upright as well (QA 2026-10-29) */
  fallTrees?: Array<{ fall: number; x: number }>;
  /** the climb trunks are the waterfall set's wet stone pillar, with the trunk's vine on it (4-3, beside its falls: protoArt.ts) */
  pillarTrunks?: boolean;
  /** 4-3: what Dot says as the first boulder stops its fall, in place of the plain line (its dry steps are each a double jump up) */
  dryTip?: string;
  decor?: W4Decor[];
  /** 4-9: the Sovereign overhead (her shadow, a feather) */
  omens?: Omen[];
  /**
   * 4-6: the forest floor (its height) and the trunk by the start that climbs back up from it (x): back on the floor after a fall,
   * far from that trunk, Dot says which way the climb starts again (and a trail of petals on the floor leads there)
   */
  floor?: { y: number; trunkX: number };
  /** the stage's own hint about the rocks (4-3): said when the first rock he meets starts its warning, if the stage has not said it yet */
  rockTip?: string;
}

/** what the engine lends World 4 each frame */
/** a kit tip's extras (W4Host.tip) */
export interface TipOpts {
  thing?: string;
  at?: number;
  who?: 'Dot' | 'Pokey';
  teach?: true;
  story?: true;
  /** a lesson he needs to get on (a gatekeeper's fruit, a guard's wind, the horn): said on every help setting (GuideOpts.warn) */
  must?: true;
  /** ENG-CARDLIFE job 4 (the lead 12-19 6:54 PM): ONE card per gust: the gust lane (its zone's index) this tip is about. Once its tip has
   *  been sent, the lane's first zone line is not said (engine.ts gustCarded) */
  lane?: number;
}

export interface W4Host {
  t: number;
  player: Player;
  platforms: Platform[];
  vines: Vine[];
  collectibles: Collectible[];
  zones: readonly Zone[];
  /** his punch landed this frame (at his fist: x, y) */
  punch: { x: number; y: number } | null;
  /** he is hidden from watchers (in a bush, or behind pouring water) */
  hidden: boolean;
  hurt(dir: number): void;
  /**
   * a Dot line, once per stage (`key` remembers it). `o.thing`: the thing it teaches the first time (a dotTips.ts FIRST_OF thing), said
   * once per save on Tips by whichever line about it comes first (engine.ts GuideOpts.thing), `o.at` where that thing stands (the
   * ringing chime); `o.who` another speaker's (Pokey's); `o.teach`: the stage's own teach (GuideOpts.teach), said on Tips too; `o.story`:
   * the stage's own story moment, said after whatever card is up, never dropped (a story line the stage lays: engine.ts GuideOpts `laid`,
   * its 60 s wait; the caught lines, ENG-45B); `o.must`: a lesson he needs to get on, said on every help setting (GuideOpts.warn; 4-8's
   * gatekeepers, ENG-48A). (One options bag since REL-45 joined 4-3's thing/at and 4-5's who/teach/story; REL-48 joined 4-8's must)
   */
  tip(key: string, text: string, seconds: number, o?: TipOpts): void;
  /** a Dot line, every time (a note she reads aloud) */
  say?(text: string, seconds: number): void;
  /** the moment a line was about has passed: take it down, up or waiting (DotGuide.tsx passedLine; a slit's "Not there!" once its far
   *  knot is free, ENG-SLITCUE) */
  unsay?(text: string): void;
  /** keep a find in the satchel SILENTLY (a note Dot has just read off a leaf): no bell, no burst, no card */
  keep?(findId: string): void;
  float(text: string, x: number, y: number, color: string): void;
  /** a lookout called the Sovereign */
  screech(x: number): void;
  /** a nudge of the camera (0..1 of trauma), for a rock landing close by */
  shake?(amount: number): void;
  sfx(kind: 'rock' | 'rockWarn' | 'chime' | 'monkey' | 'frond' | 'knot' | 'splash' | 'gust' | 'cry'): void;
  /** the stage's climbable nets (net.ts): a knot may free one tied up out of reach */
  nets?: Net[];
  /** a moment of play, named once (engine.ts moments): a laid line can wait on it (wayside.ts dotOn: a named knot's `knot:<name>:caught`,
   *  a patience spot's `patience:<id>:done` as it finishes, ...) */
  moment?(name: string): void;
  /** he fell into the mist (deepFall) */
  fellOff?(): void;
  /** 4-9: a guard he was close to was blown off its ledge (the aerie's goal counts them) */
  defeat?(x: number, y: number): void;
}

const FRUIT_BACK = 9;
/** how far past a bud's pad's ends his middle still stands on it (px: about his half width) */
const PAD_EDGE = 19;
/** the mist bank: how thick it is (alpha) where it has not settled, the haze left where it has, and how softly its edges fade (px) */
const MIST_THICK = 0.9;
const MIST_HAZE = 0.12;
const MIST_EDGE = 70;
const CLEAR_EDGE = 24;
/** a band over one stretch of the stage (4-9) thins out over this far past each end (px) */
const MIST_SIDE = 260;
/** how far y is outside a band of mist (0 inside it) */
const bandGap = (b: { top: number; bottom: number }, y: number) => (y < b.top ? b.top - y : y > b.bottom ? y - b.bottom : 0);
/** how much of a band reaches x (1 over its stretch, fading out past its ends; a band across the whole stage reaches everywhere) */
const sideFade = (b: { x0?: number; x1?: number }, x?: number) => {
  if (b.x0 === undefined || b.x1 === undefined) return 1;
  if (x === undefined) return 0;
  const out = x < b.x0 ? b.x0 - x : x > b.x1 ? x - b.x1 : 0;
  const k = Math.max(0, 1 - out / MIST_SIDE);
  return k * k * (3 - 2 * k);
};
/**
 * A band over one stretch, drawn so the room reads as a room (ENG-MIST, the lead's look at 4-3's mist room, 12-15: he stood in a flat white
 * screen, the mist over his own rock and the whole backdrop):
 *   - its soft ends: where ground he can stand on lies within MIST_SIDE of an end (his stand's floor, the far floor), the end runs from that
 *     ground's edge to the nearest hidden ledge, so the ground stays plain and every hidden ledge stays in the thick; elsewhere it fades
 *     out MIST_SIDE past the end, as before. The edge wanders a little up the screen (MIST_WAVE), so it never reads as a ruled line;
 *   - its thickness: thick only over the rows something stands in (the hidden ledges, their bodies under them, a vine in the band), and
 *     thin (MIST_THIN of thick) over open air, so the backdrop's big shapes show faintly through it.
 */
const MIST_THIN = 0.48;
/** over a hidden ledge's top this far, and under it this far (its painted body, its moss), the band is thick (px) */
const MIST_OVER = 40;
const MIST_BODY = 120;
/** the least clear air between ground and the nearest hidden ledge for a soft end beside that ground (px), and how far a soft end's
 *  edge wanders across as it goes up the screen (px, two waves) */
const MIST_MIN_END = 40;
const MIST_WAVE = [16, 8] as const;
/** beside ground: the ramp starts this share of the way across the soft end, and the billows fill in toward the ground (drawBank). Each
 *  billow: its radius as a share of the end's width [least, most], how far in from the ground its near side may sit (share), its
 *  strength against the wash there, and one every `step` px up the screen */
const MIST_RAMP_IN = 0.55;
/** the faintest a row of drifting puffs is drawn (drawBank): fainter rows cost as much and show nothing */
const MIST_PUFF_MIN = 0.12;
/** the drifting puffs' field (puffField, drawBank): its rows (px), how fast it drifts (px/s), how far past ground beside a band's end it
 *  starts and how far it then takes to fade in (px), and the width of the columns its fades are drawn in (px) */
const PUFF_ROW = 64;
const PUFF_DRIFT = 18;
const PUFF_OFF = 120;
const PUFF_STEP = 12;
const PUFF_FADE = 240;
const MIST_BILLOW = { r: [0.22, 0.42], reach: 0.55, alpha: 0.85, step: 20, thin: 0.8, thinGrow: 1.7 } as const;
/** a steady 0..1 from a number (the billows' sizes and reaches: the same every frame and every run) */
const hash01 = (n: number) => { const v = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return v - Math.floor(v); };
/** a band's look, worked out from the spot and what stands round it: its soft ends [outer, inner] each side, the rows it is thick over */
type BankShape = { near: [number, number]; far: [number, number]; nearGround: boolean; farGround: boolean; rows: Array<{ top: number; bottom: number }>; ledges: Array<{ x0: number; x1: number; y: number }> };
/** where the view looks while he stands on a mist spot (or waits under a knot, or by a tree fall): look */
export type MistLook = {
  x: number; y: number; u: number; leftX?: number;
  /** a mist spot's look (its end is eased: engine.ts updateCamera) */
  mist?: boolean;
  /** a band over one stretch: the box of its next ledges ahead of him (world px), and the seconds since the mist was fully shown (-1: not yet) */
  ahead?: { x0: number; x1: number; y0: number; y1: number }; since?: number;
};
/** standing on a mist spot whose next ledges do not fit the view, the view goes to them a while once the mist has shown them, then back
 *  to him (s): the hold from the moment it is fully shown, and the ease back; how many ledges ahead it frames; and how long any mist's look
 *  takes to let go of the view as it ends (he steps off: engine.ts updateCamera) */
export const MIST_LOOK = { hold: 2.5, back: 1, ahead: 3, out: 0.8 } as const;
const KNOT_DROP = 0.8;
/** how far a terrace's pool basin sits down behind the terrace's top edge (px), so it stands back from the path in front of it */
const POOL_SET_BACK = 14;
/** a guard on its feet leaps up and shoves him back if he tries to jump over it: it reaches this far above its feet (px) */
export const GUARD_LEAP = 200;
/** 4-9: a guard blown off its ledge counts for the goal when he is this close to it (px): any further, and he could not get past it */
export const BLOWN_NEAR = 1000;

/** a caught Dot (w4Kit.ts DotKnot.snag): the lead's lines for 4-5 (World 4's mix, "The tangle, once"; approved), said once as he reaches her */
export const CAUGHT_LINES = { pokey: 'Hold still.', dot: 'I AM holding still. This is me holding still.' } as const;

/** where a knotted vine ends while it is tied: at its knot, never shorter than a rolled-up bundle at its top, never longer than itself */
export const tiedBottom = (topY: number, bottomY: number, knotY: number): number => Math.min(bottomY, Math.max(topY + 24, knotY));

/** how far in from the view's left edge the engine keeps a knot look's `leftX` held sideways (engine.ts updateCamera: `look.leftX - 110`) */
export const KNOT_LEFT_IN = 110;
/** a margin (px) left of his x the view also keeps in (half his width, 44: engine.ts player), so his drawn body is clear of the edge */
const PLAYER_HALF = 22;
/** half of Dot's painted flying frame at her scale 0.6 (dotAtlasData.ts fly2, 132 px across) */
const DOT_HALF = 40;

/** the net (not tied up out of reach) whose box holds a point: the net a knot's spot is on (ENG-WAITHELP) */
const netAt = (nets: readonly Net[], x: number, y: number): Net | undefined => nets.find((n) => !n.off && x >= n.x0 && x <= n.x1 && y >= n.top && y <= n.bottom);

/** where he must be for a knot's wait (its spot's middle, his feet on its ground) */
const knotWaitPlace = (k: DotKnot, kind: WaitKind): { x: number; feet: number } => (kind === 'tangle' ? besidePlace(k) : { x: knotSpotX(k), feet: k.ground });

export class W4Play {
  private patience: PatienceState[];
  /** which patience spots have finished once (their moment published: W4Host.moment) */
  private finished: boolean[] = [];
  private flow: number[];
  private pool: number[];
  private knots: Array<KnotState & { freedAt?: number }>;
  /** a knotted vine's own swing (physics.ts swingSetup), kept while it hangs tied up and still */
  private vineSwing = new Map<number, number>();
  /** the host's clock at the last step (s) */
  private clock = 0;
  /** each mist spot: the clock when its mist was fully shown while he has stood on it (undefined: not yet, or he has left it) */
  private mistShown: Array<number | undefined> = [];
  /** Dot's knot times on this setting (w4Kit.ts knotTimes: Easy picks faster) */
  private readonly kt: KnotTimes = knotTimes(isEasy());
  private readonly st: SlitTimes = slitTimes(isEasy());
  private slits: Array<SlitState & { doneAt?: number }> = [];
  /** by slit: he is on its net, or hangs by its far knot, while it is shut (Dot waits at its near edge for him: ENG-SLITCUE) */
  private slitNear: boolean[] = [];
  /** by slit: how long he has hung still in the wrong place, and when she last said where (w4Net.ts stepSlitCue) */
  private slitCue: SlitCue[] = [];
  /** each slit's "Not there!" was taken down as he got to the tear (ENG-MIDPLAY) */
  private slitDown: boolean[] = [];
  /** by knot: he keeps still near it but off its place (w4Kit.ts WAIT HELP: Dot goes to the place and says where; ENG-WAITHELP) */
  private knotCue: WaitCue[] = [];
  /** by patience spot: a frond's wait help (only fronds have one: the buds' painted pad and the mist's settle glow are on the place
   *  itself), and when it unrolled (its mark fades: frondDoneAt) */
  private frondCue: WaitCue[] = [];
  /** (ENG-W4MID) where he stood on each knot's spot while he asked (kept through her trip), and on each frond's spot now: Dot keeps beside him
   *  there, never over him (w4Kit.ts dotBeside) */
  private knotHim: Array<HimAt | undefined> = [];
  private frondHim: Array<HimAt | undefined> = [];
  private frondDoneAt: Array<number | undefined> = [];
  /** the wait lines said this stage (each once a stage, at whichever piece: w4Kit.ts WAIT_CUE) */
  private waitHeard = new Set<WaitKind>();
  /** her scouting on each net with a marked way (Net.scout), by the net's id; the nets as last seen (drawOverNets) */
  private scouts = new Map<number, ScoutState>();
  private nets: readonly Net[] = [];
  private vineFull = new Map<number, number>();
  private vineTied = new Map<number, number>();
  private monkeys: CapState[];
  private fruit: Array<{ state: 'hang' | 'fall' | 'ground' | 'gone'; x: number; y: number; vy: number; at: number }>;
  /** a gatekeeper's screech shooing him back: until when (game time) and which way */
  private shoo: { until: number; dir: 1 | -1 } | null = null;
  /** the soldiers' rocks a horn lookout has called down (one each blow, where he was heading: RockDrops whose one cycle starts at the
   *  horn), and the horns fumbled into the mist (by monkey, when and from where, the way it fell) */
  readonly hornRocks: Array<RockDrop & { at: number }> = [];
  readonly fumbles = new Map<number, { t: number; x: number; y: number; dir: 1 | -1 }>();
  /** how many times a horn lookout has blown this visit (the bots' and tests' count: seen in the open) */
  hornBlows = 0;
  /**
   * the send-back under way (capuchin.ts SCOOT): the x he is scooting back to (behind the water he last left), which way, how fast, and
   * the horn lookout whose watch starts again when he gets there. Null: none
   */
  scoot: { to: number; dir: 1 | -1; speed: number; until: number; m: number } | null = null;
  /** how many times a horn lookout has sent him back this visit (the bots' and tests' count) */
  sendBacks = 0;
  /** by horn lookout: the last place on its floor it could not see him (a veil's middle, or just past its stretch's end) */
  private lastCover = new Map<number, number>();
  private chimeRang: number[];
  private rockHit = new Set<string>();
  /**
   * a rock on the ground ahead has shown its warning to him (its shadow and grit, with Dot's line the first time): until then no rock
   * that falls to the ground hurts him, so the first one he meets can never hit before it was warned
   */
  private rockWarned = false;
  /** 4-6: he has been well up off the forest floor (so being back on it is a fall, not the start) */
  private wasUp = false;
  /** the height of the ground he last stood on (deepFall) */
  private groundY = NaN;
  /** the view drawBack last drew (drawFront culls by it) */
  private view = { x0: -Infinity, x1: Infinity };
  /** the first boulder's line (dryTip) has been said */
  private dryTold = false;
  /** 4-9: the guards that have been blown off their ledges while he was close (each counts once), and when each omen began */
  private blownOff = new Set<number>();
  private omenAt: number[];
  /** each fall: the side he is on (-1 left, 1 right), kept while he is in its water: the side he came in from, that it throws him out of */
  private fallSide: Array<-1 | 1>;
  private splashAt = -9;

  /** the stage's platforms as laid (a mist band's shape reads its hidden ledges and the ground beside it: bankShape) */
  private readonly laid: Platform[];
  constructor(private readonly w4: W4Extras, platforms: Platform[], private readonly vines: Vine[]) {
    this.laid = platforms;
    // (start loading World 4's pieces now, so the painted ones are up before the first nest or boulder is on screen)
    w4ArtReady();
    // (and 4-3's painted buds and leaf, when the stage has a bud: budArt.ts)
    if ((w4.patience ?? []).some((q) => q.kind === 'bud')) budArtLoad();
    this.patience = (w4.patience ?? []).map(() => newPatience());
    // (a fern that unrolls into a bridge: its bent painting baked now, as the stage starts, not on the frame the bridge first shows)
    if ((w4.patience ?? []).some((q) => q.kind === 'frond' && q.platformId !== undefined)) bakeW4Bent('frondBridge', FROND_DECK.top);
    this.flow = (w4.falls ?? []).map(() => 1);
    this.fallSide = (w4.falls ?? []).map(() => -1);
    this.pool = (w4.pools ?? []).map(() => 1);
    this.knots = (w4.knots ?? []).map(() => newKnot());
    this.slits = (w4.slits ?? []).map(() => newSlit());
    this.slitNear = (w4.slits ?? []).map(() => false);
    this.slitCue = (w4.slits ?? []).map(() => newSlitCue());
    this.slitDown = (w4.slits ?? []).map(() => false);
    this.knotCue = (w4.knots ?? []).map(() => newWaitCue());
    this.frondCue = (w4.patience ?? []).map(() => newWaitCue());
    this.frondDoneAt = (w4.patience ?? []).map(() => undefined);
    this.monkeys = (w4.monkeys ?? []).map((m) => newCapuchin(m));
    this.fruit = (w4.fruit ?? []).map((f) => ({ state: 'hang', x: f.x, y: f.y, vy: 0, at: 0 }));
    this.chimeRang = (w4.chimes ?? []).map(() => -9);
    this.omenAt = (w4.omens ?? []).map(() => NaN);
    // a frond's bridge is not there until it unrolls
    for (const s of w4.patience ?? []) {
      const pl = s.kind === 'frond' ? platforms.find((q) => q.id === s.platformId) : undefined;
      if (pl) pl.broken = true;
    }
    // a knotted vine hangs tied up, down to its knot (or rolled up at its top when the knot is there), until Dot frees it
    for (const k of w4.knots ?? []) {
      if (k.releases.kind !== 'vine') continue;
      const v = vines.find((q) => q.id === k.releases.id);
      if (!v) continue;
      this.vineFull.set(v.id, v.bottomY);
      v.bottomY = tiedBottom(v.topY, v.bottomY, k.y);
      this.vineTied.set(v.id, v.bottomY);
      // (tied up it hangs still: the self-swing, physics.ts, starts as Dot frees it, growing to the swing the stage gave it)
      this.vineSwing.set(v.id, v.swingAmp ?? TIMED.amp);
      v.swingAmp = 0;
    }
  }

  /**
   * one frame. Returns how much of his walking speed is left (shallow water slows a wade), and whether pouring water threw him back
   * this frame (the engine takes his steering for a moment, FALLS.stagger, so the knock reads)
   */
  step(dt: number, h: W4Host): { speed: number; knocked: boolean } {
    const p = h.player;
    const w4 = this.w4;
    this.clock = h.t;
    let speed = 1;
    let knocked = false;

    // into the mist: well below the last ledge, with nothing under him, is a fall
    if (w4.deepFall !== undefined) {
      if (p.grounded || p.climbing || !Number.isFinite(this.groundY)) this.groundY = p.y;
      else if (p.y > this.groundY + w4.deepFall) {
        this.groundY = NaN;
        h.fellOff?.();
      }
    }

    // 4-6: back down on the forest floor after a fall, away from the one trunk that climbs up from it: Dot points the way
    if (w4.floor) {
      if (p.y < w4.floor.y - 200) this.wasUp = true; // (up the first trunk, 280 px or more)
      else if (this.wasUp && p.grounded && Math.abs(p.y - w4.floor.y) < 4 && Math.abs(p.x - w4.floor.trunkX) > 350) {
        const way = p.x > w4.floor.trunkX ? 'left' : 'right';
        h.tip('w4:floor', `Back on the ground! Follow the petals ${way}, to the trunk by the start, and climb back up`, 4.2);
      }
    }

    // falling rocks: the shadow warns, the rock falls, and it hurts only if it reaches him
    (w4.rocks ?? []).forEach((r, i) => {
      if (Math.abs(r.x - p.x) > 900) return;
      const s = rockAt(r, h.t);
      const cycle = `${i}:${Math.floor((h.t + r.offset) / r.every)}`;
      // (the stage's own hint teaches the rocks where the first one falls; this is only the line after a hit)
      // the grit trickling down as the warning starts: heard as well as seen (once a rock, and only one he is near)
      if (s.phase === 'warn' && !this.rockHit.has(cycle + 'w')) {
        this.rockHit.add(cycle + 'w');
        if (Math.abs(r.x - p.x) < 600) h.sfx('rockWarn');
      }
      if (s.phase === 'shatter' && !this.rockHit.has(cycle + 's')) {
        this.rockHit.add(cycle + 's');
        if (Math.abs(r.x - p.x) < 700) h.sfx('rock');
        // (and a small nudge of the camera when it lands close to him: w4Grit.ts rockShake)
        const k = rockShake(r, p.x, p.y);
        if (k > 0) h.shake?.(k);
      }
      // the warning, shown to him: a rock on the ground he is on (or nearly), not far ahead, while it is in its warning. The first time,
      // Dot says what it means (the stage's own hint, said here if it was not said already)
      if (!r.air && s.phase === 'warn' && Math.abs(r.x - p.x) < 520 && Math.abs(r.land - p.y) < 160) {
        this.rockWarned = true;
        if (w4.rockTip) h.tip(`tip:${w4.rockTip}`, w4.rockTip, 3.6);
      }
      // (round 4's rocks down the climbs, 2026-10-28: an air rock in a stage with a rock tip is taught the same way, its grit warning near
      // him says the tip, and it does not hurt before that: Dot's queue once held the stage's line back past the first climb rock)
      if (r.air && w4.rockTip && s.phase === 'warn' && Math.abs(r.x - p.x) < 520 && p.y > r.top - 160 && p.y < r.land + 40) {
        this.rockWarned = true;
        h.tip(`tip:${w4.rockTip}`, w4.rockTip, 3.6);
      }
      if ((!r.air || w4.rockTip) && !this.rockWarned) return;
      if (!this.rockHit.has(cycle) && p.invincibleTimer <= 0 && rockHits(r, h.t, p.x, p.y, 64)) {
        this.rockHit.add(cycle);
        // in the air (4-7's glides) a rock costs a heart, never the ledge: he keeps the way and the speed he was gliding. It knocked him
        // back from the rock at 200 px/s, and with the thumb held still on the leaf (no steer to win it back) he drifted back over the
        // drop and down into the mist: a heart turned into a life (QA: Matt, "Twist: falling rocks", 5 pit lives in 9 visits)
        const air = !p.grounded;
        const vx = p.vx;
        h.hurt(air ? 0 : p.x >= r.x ? 1 : -1);
        if (air) p.vx = vx;
        h.tip('w4:rockHit', 'Ouch! Stop before the shadow, and go once the rock has fallen', 3.2);
      }
    });
    if (this.rockHit.size > 64) this.rockHit.clear();
    // the rocks a horn lookout called down: the grit as its shadow starts, the crash, a heart if it lands on him; gone once it has shattered
    for (let k = this.hornRocks.length - 1; k >= 0; k--) {
      const r = this.hornRocks[k];
      const s = rockAt(r, h.t), key = `horn${r.at}`;
      if (s.phase === 'warn' && !this.rockHit.has(key + 'w')) {
        this.rockHit.add(key + 'w');
        h.sfx('rockWarn');
      }
      if (s.phase === 'shatter' && !this.rockHit.has(key + 's')) {
        this.rockHit.add(key + 's');
        h.sfx('rock');
        const k2 = rockShake(r, p.x, p.y);
        if (k2 > 0) h.shake?.(k2);
      }
      if (!this.rockHit.has(key) && p.invincibleTimer <= 0 && rockHits(r, h.t, p.x, p.y, 64)) {
        this.rockHit.add(key);
        h.hurt(p.x >= r.x ? 1 : -1);
        h.tip('w4:rockHit', 'Ouch! Stop before the shadow, and go once the rock has fallen', 3.2);
      }
      if (h.t - r.at > HORN_ROCK_LIFE) this.hornRocks.splice(k, 1);
    }

    // patience: the fern frond unrolls for a sloth who waits on its spot; the mist settles for one who stands still; a bud opens and
    // lifts him; a spot in the shade of one that has grown does not fill (patience.ts)
    const still = isStill(p);
    const spots = w4.patience ?? [];
    const shaded = spots.map((_, i) => inShade(spots, this.patience, i));
    spots.forEach((s, i) => {
      const was = this.patience[i];
      const here = onSpot(s, p.x, p.y, was);
      if (s.kind === 'frond') this.frondHim[i] = here ? { x: p.x, feet: p.y } : undefined;
      // (a bud's pad: he is on it, or over it in a jump, so it never settles from under him; patience.ts PATIENCE.sink)
      const over = here || (s.kind === 'bud' && p.x >= s.x0 - PAD_EDGE && p.x <= s.x1 + PAD_EDGE && p.y <= spotY(s, was) + PATIENCE.reach);
      const now = stepPatience(s, was, here, still, dt, shaded[i], over);
      this.patience[i] = now;
      // (the first time it finishes (a frond unrolled, a bud open at its top, the mist down): its moment, once, for a line to wait on)
      if (!this.finished[i] && full(s, now)) {
        this.finished[i] = true;
        if (s.id) h.moment?.(`patience:${s.id}:done`);
      }
      // (a mist band: when it is fully shown while he stands on its spot, for the view's look at the ledges ahead: look)
      if (s.kind === 'mist' && s.area) this.mistShown[i] = !here ? undefined : this.mistShown[i] ?? (now.level >= 0.99 ? this.clock : undefined);
      if (s.kind === 'frond' && now.done && !was.done) {
        const pl = h.platforms.find((q) => q.id === s.platformId);
        if (pl) pl.broken = false;
        h.sfx('frond');
        this.frondDoneAt[i] = h.t;
      }
      // (ENG-WAITHELP) a frond's place: standing still near it but off its spot, Dot goes to the spot and says where; down once it unrolls
      if (s.kind === 'frond') {
        const kind: WaitKind | null = now.done || shaded[i] ? null : 'frond';
        let c = this.frondCue[i] ?? newWaitCue();
        if (c.kind !== kind) {
          if (c.kind && c.at > -Infinity && !c.down) h.unsay?.(WAIT_LINE[c.kind]);
          c = newWaitCue(kind);
        }
        const near = !!kind && p.netId === undefined && nearSpot(s, s.y, p.x, p.y, s.dir ?? 1);
        this.frondCue[i] = this.stepWait(c, near, near && still && !here, dt, h, near && here);
      }
      if (s.kind === 'bud') {
        // its pad goes up as it lifts, and he with it while he stands on it (stepW4 runs before he moves: he is on its new top)
        const pad = s.platformId !== undefined ? h.platforms.find((q) => q.id === s.platformId) : undefined;
        const y = spotY(s, now);
        if (pad && pad.y !== y) {
          const onPad = p.grounded && Math.abs(p.y - pad.y) < 2 && p.x >= pad.x - PAD_EDGE && p.x <= pad.x + pad.width + PAD_EDGE;
          if (onPad) p.y += y - pad.y;
          pad.y = y;
        }
        if (now.level >= 1 && was.level < 1) {
          h.sfx('frond');
          // (a leaf's note: Dot reads it, word for word, as it opens)
          if (s.say && s.look === 'leaf') h.say?.(s.say, Math.max(4, s.say.length / 14));
          // (and the find it carries goes into the satchel as it is read: silently, no card to read the same words again)
          if (s.find) h.keep?.(s.find);
        }
      }
    });


    // the falls: plugged by their boulder, or pouring on their own rhythm; the pools follow them, and the logs float on the pools
    const platX = (id: number) => h.platforms.find((q) => q.id === id)?.x;
    (w4.falls ?? []).forEach((w, i) => {
      // past the top of a plug fall's stair (only a stopped fall lets him there): its boulder is in its slot, and it stays dry
      if (w.plug && w.past && p.grounded && p.x > w.past.x && p.y <= w.past.y && !plugged(w, platX)) {
        const b = h.platforms.find((q) => q.id === w.plug!.platformId);
        if (b) b.x = w.plug.atX;
        this.flow[i] = 0;
      }
      const before = this.flow[i];
      this.flow[i] = stepFlow(w, before, plugged(w, platX), h.t, dt);
      if (before > FALLS.trickle && this.flow[i] <= FALLS.trickle && Math.abs(w.x - p.x) < 900) {
        h.sfx('splash');
        // a boulder he has just rolled in: say it worked (the water is a long way down from the shelf, and easy to miss)
        if (w.plug && Math.abs(w.x - p.x) < 700) {
          // (the first one, in a stage whose steps need it: the double jump told now, before he is down at them)
          if (this.w4.dryTip && !this.dryTold) {
            this.dryTold = true;
            h.tip('w4:drySteps', this.w4.dryTip, 3.6);
          } else h.tip('w4:plugged', 'That stopped the water! Now the steps under it are dry: climb them', 3.4);
        }
      }
      // pouring water is a wall: it throws him back out the side he came in from (waterfalls.ts fallWall); out of it, that side is
      // simply the side he is on
      if (!inColumn(w, p.x, p.y)) this.fallSide[i] = p.x < w.x + w.width / 2 ? -1 : 1;
      else if (!w.veil && !p.climbing && !p.hanging && !p.isVineSwinging) {
        const hit = fallWall(w, this.flow[i], this.fallSide[i], p, dt);
        if (hit) {
          p.x = hit.x;
          p.vx = hit.vx;
          p.vy = hit.vy;
          knocked = true;
          if (!hit.washed && h.t - this.splashAt > 0.6) {
            this.splashAt = h.t;
            h.sfx('splash');
          }
          h.tip(w.surge ? 'w4:surge' : 'w4:fall', w.surge ? 'Too strong to climb! Wait in the cave for the water to ease' : 'The water pushes you back. Can you stop it at the top?', 3.4);
        }
      }
      if (!inFall(w, p.x, p.y, 64)) return;
      // a curtain of water to hide behind (4-5): it hides him and leaves him be
      if (w.veil) h.tip('w4:veil', 'Behind falling water, nobody can see you. Wait here.', 3.2);
      else if (this.flow[i] > FALLS.trickle) {
        const v = fallPush(this.flow[i], p, dt);
        p.vy = v.vy;
        speed = Math.min(speed, 1 - (1 - FALLS.wade) * this.flow[i]);
        h.tip(w.surge ? 'w4:surge' : 'w4:fall', w.surge ? 'Too strong to climb! Wait in the cave for the water to ease' : 'The water pushes you back. Can you stop it at the top?', 3.4);
      }
    });
    (w4.pools ?? []).forEach((pool, i) => {
      const fi = (w4.falls ?? []).findIndex((w) => w.id === pool.fedBy);
      this.pool[i] = stepPool(this.pool[i], fi >= 0 ? this.flow[fi] : 1, dt);
      const log = h.platforms.find((q) => q.id === pool.platformId);
      if (log) log.y = poolLogY(pool, this.pool[i]);
    });

    // the chimes: ring when a gust is coming, heard while he is near their lane or their pole (chimeHeard: wherever the pole hangs, he
    // hears it before he walks into the wind). Dot's first-time line names them swinging, so she says it only with the pole in his view
    (w4.chimes ?? []).forEach((c, i) => {
      const z = h.zones[c.zone];
      if (!z || !chimeHeard(c, z, p.x)) return;
      const lean = chimeLean(z, h.t);
      if (lean.ringing && h.t - this.chimeRang[i] > 0.6) {
        this.chimeRang[i] = h.t;
        h.sfx('chime');
        if (zoneState(z, h.t).phase === 'warn' && chimeSeen(c, p.x)) h.tip('w4:chime', 'Hear the chimes? The wind is coming, and they swing the way it blows', 3.4, { thing: 'chimes', at: c.x, lane: c.zone });
      }
    });

    // a slit in a net: he hangs still at it and holds it wide; once she is through, she flies on to its far knot (w4Net.ts)
    (w4.slits ?? []).forEach((s, i) => {
      const was = this.slits[i];
      const now: SlitState & { doneAt?: number } = stepSlit(was, atSlit(s, p.x, p.y, this.st) && stillOnNet(p), dt, this.st);
      if (now.phase === 'done' && was.phase !== 'done') {
        now.doneAt = h.t;
        const k = this.knots[s.knot];
        if (k && k.phase === 'tied') this.knots[s.knot] = { phase: 'flying', t: 0 };
      } else if (was.doneAt !== undefined) now.doneAt = was.doneAt;
      this.slits[i] = now;
      // (ENG-SLITCUE) showing and saying the place: on its net (the net its tear is in), or hanging by the far knot only it frees, while it
      // is shut and that knot still tied, Dot waits at the tear (drawFront); hanging still anywhere there but its place, she says where
      const far = (w4.knots ?? [])[s.knot];
      const tied = !far || this.knots[s.knot]?.phase === 'tied';
      const home = (h.nets ?? []).find((n) => !n.off && s.x >= n.x0 && s.x <= n.x1 && s.y >= n.top && s.y <= n.bottom);
      const near = now.phase === 'shut' && tied && p.netId !== undefined && (p.netId === home?.id || (!!far && byFarKnot(far, p.x, p.y, NET.hands)));
      this.slitNear[i] = near;
      const onSlit = near && atSlit(s, p.x, p.y, this.st);
      const cue = stepSlitCue(this.slitCue[i], near && stillOnNet(p) && !onSlit, dt, h.t);
      this.slitCue[i] = { t: cue.t, at: cue.at };
      if (cue.say && SLIT_WHERE) h.say?.(SLIT_WHERE, 3.4);
      // (its "Not there!" comes down the moment he is at the tear, said here and up or waiting: ENG-MIDPLAY, the lead 12-20)
      if (onSlit && cue.at > -Infinity && !this.slitDown[i]) {
        this.slitDown[i] = true;
        h.unsay?.(SLIT_WHERE);
      }
    });

    // she scouts: on a net with a marked way she sits on the next hold he needs (w4Net.ts); not while she is out on a knot or a slit
    this.nets = h.nets ?? [];
    for (const n of this.nets) {
      if (!n.scout?.length) continue;
      const busy = this.knots.some((k) => k.phase === 'flying' || k.phase === 'picking' || k.phase === 'caught' || k.phase === 'back') || this.slits.some((q, j) => q.phase === 'through' || (q.phase === 'shut' && (q.t > 0 || this.slitNear[j]))) || this.knotCue.some((c) => c.out) || this.frondCue.some((c) => c.out);
      this.scouts.set(n.id, stepScout(n.scout, this.scouts.get(n.id) ?? newScout(), { x: p.x, y: p.y - 70 }, p.netId === n.id && !busy, dt));
    }

    // Dot and the knots: stand still under one and she flies up and picks it loose
    (w4.knots ?? []).forEach((k, i) => {
      const was = this.knots[i];
      // (standing still on its spot, or hanging still on a net there: net.ts stillOnNet)
      const asking = underKnot(k, p.x, p.y) && (still || stillOnNet(p));
      // (ENG-W4MID: where he stands on its spot while it is tied, so Dot keeps beside him; kept as she flies, picks and comes back)
      if (was.phase === 'tied') this.knotHim[i] = underKnot(k, p.x, p.y) ? { x: p.x, feet: p.y } : undefined;
      if (was.phase === 'tied' && underKnot(k, p.x, p.y)) {
        const teach = knotTeach(k);
        h.tip(teach.id, teach.text, 3.6, teach.teach ? { teach: true } : undefined);
      }
      // caught (DotKnot.snag): he frees her by keeping still beside her (on the net or on ground)
      const by = was.phase === 'caught' && besideDot(k, p.x, p.y);
      if (by) {
        // (the lead's lines, 4-5: said once, as he comes to her, as story lines: after whatever card is up, never dropped. As a race's end
        //  and as information each waited only 9 s, and behind a card held longer (the chime card on Easy) both went unsaid: ENG-45B)
        h.tip('w4:caughtPokey', CAUGHT_LINES.pokey, 2.4, { who: 'Pokey', story: true });
        h.tip('w4:caughtDot', CAUGHT_LINES.dot, 3.4, { who: 'Dot', story: true });
      }
      // a timed trip (DotKnot.timed): a gust over her path or a rock across it turns her back, unhurt (w4Net.ts tripHazard)
      const hazard = tripHazard(k, h.zones, w4.rocks ?? [], h.t, this.knotHim[i]);
      const now: KnotState & { freedAt?: number } = stepKnot(was, asking, dt, this.kt, { snag: !!k.snag, freeing: by && (still || stillOnNet(p)), hazard });
      if (now.phase === 'back' && was.phase !== 'back') {
        // (she turns where she is now)
        const d = dotAtKnot(k, was, h.t, this.kt, this.knotCue[i]?.out, this.knotHim[i]);
        if (d) now.turnedAt = { x: d.x, y: d.y };
      }
      if (now.phase === 'free' && was.phase !== 'free') {
        now.freedAt = h.t;
        // (a far knot freed through its slit: her "Not there!" is old news, down now if it is up or waiting: ENG-SLITCUE)
        if ((w4.slits ?? []).some((s, j) => s.knot === i && this.slitCue[j]?.at > -Infinity)) h.unsay?.(SLIT_WHERE);
        h.sfx('knot');
        h.float('DOT PICKED THE KNOT!', k.x, k.y - 30, '#a7f3d0');
      } else if (was.freedAt !== undefined) now.freedAt = was.freedAt;
      this.knots[i] = now;
      // (ENG-WAITHELP) showing and saying the place: near the knot but keeping still off its place, Dot goes to the place and says where
      this.stepKnotWait(i, k, now, p, still, dt, h);
      // (a named knot's moments, for the level's own lines: w4Kit.ts knotMoment)
      if (k.name && now.phase !== was.phase && (now.phase === 'caught' || now.phase === 'free')) h.moment?.(knotMoment(k.name, now.phase));
      // a net tied up out of reach unrolls as she frees it (net.ts Net.off)
      if (now.freedAt !== undefined && k.releases.kind === 'net') {
        const n = h.nets?.find((q) => q.id === k.releases.id);
        if (n?.off) n.off = false;
      }
      if (now.freedAt !== undefined && k.releases.kind === 'vine') {
        const v = h.vines.find((q) => q.id === k.releases.id);
        const full = this.vineFull.get(k.releases.id);
        const tied = this.vineTied.get(k.releases.id);
        if (v && full !== undefined && tied !== undefined) {
          const u = Math.min(1, (h.t - now.freedAt) / KNOT_DROP);
          v.bottomY = tied + (full - tied) * u * u;
          // its swing grows as it drops, from hanging still to the vine's own (the default) once it is down
          v.swingAmp = (this.vineSwing.get(v.id) ?? TIMED.amp) * u * u;
        }
      }
    });

    // fruit: a punch near a hanging fruit knocks it down; it lies there until a monkey eats it, then grows back
    (w4.fruit ?? []).forEach((tree, i) => {
      const f = this.fruit[i];
      if (f.state === 'hang' && h.punch && Math.hypot(h.punch.x - f.x, h.punch.y - f.y) < 70) {
        f.state = 'fall';
        f.vy = 0;
      } else if (f.state === 'fall') {
        f.vy += 1400 * dt;
        f.y = Math.min(tree.ground - 10, f.y + f.vy * dt);
        if (f.y >= tree.ground - 10) f.state = 'ground';
      } else if (f.state === 'gone' && h.t - f.at > FRUIT_BACK) {
        f.state = 'hang';
        f.x = tree.x;
        f.y = tree.y;
      }
    });
    const lying = this.fruit.filter((f) => f.state === 'ground');

    // the capuchins
    (w4.monkeys ?? []).forEach((m, i) => {
      const s = this.monkeys[i];
      // (a monkey far from him rests, unless he is on or near the stretch it watches or paces: a horn lookout watches its floor from its
      // own ledge well away)
      const onIts = m.x0 !== undefined && m.x1 !== undefined && p.x > m.x0 - 600 && p.x < m.x1 + 600;
      if (Math.abs(s.x - p.x) > 1200 && s.mode !== 'flee' && !onIts) return;
      if (m.job === 'thief') {
        const hit = !!h.punch && Math.abs(h.punch.x - s.x) < 50 && Math.abs(h.punch.y - (s.y - 20)) < 50;
        const ev = stepThief(m, s, p.x, p.y, hit, dt);
        const petal = m.petalId !== undefined ? h.collectibles.find((c) => c.id === m.petalId) : undefined;
        if (ev.grabbed) {
          if (petal) petal.collected = true;
          h.sfx('monkey');
          h.tip('w4:thief', 'Hey! That monkey took a petal! Run after it, and touch it when it stops to tease you', 3.4);
        }
        if (ev.dropped) {
          if (petal) {
            petal.collected = false;
            petal.x = s.x;
            petal.y = s.y - 30;
          }
          h.sfx('monkey');
          h.float('IT DROPPED IT!', s.x, s.y - 60, '#fde68a');
        }
      } else if (m.job === 'lookout') {
        // (a horn lookout: the last place on its floor it could not see him, where a send-back takes him)
        if (m.horn) this.noteCover(i, m, s, p.x, p.y);
        const ev = stepLookout(m, s, p.x, h.hidden || this.scoot?.m === i, lying, dt, h.t);
        // (a horn lookout starting to bristle: time for the slowest player to reach the nearest water or past its stretch, capuchin.ts)
        if (m.horn && s.mode === 'stare' && s.t === 0) {
          const big = 1e9;
          s.grace = bristleGrace(m, p.x, [...this.hornVeils(m).map((w) => [w.x, w.x + w.width] as const), [-big, m.x0 ?? -big], [m.x1 ?? big, big]]);
        }
        const keeper = m.stair !== undefined;
        // (the horn lookout fumbles its horn as he reaches the top: the played beat, once a visit)
        if (m.horn && !s.fumbled && Math.abs(p.x - m.horn.fumble) < 40 && Math.abs(p.y - s.y) < 200) {
          fumbleHorn(s);
          this.fumbles.set(i, { t: h.t, x: s.x, y: s.y, dir: lookAway(m, s) });
          h.sfx('monkey');
          h.float('NO, NO, NO!', s.x, s.y - 80, '#fde68a');
        }
        if (s.mode === 'stare') {
          if (keeper) h.tip('w4:keeper', 'That lookout is watching its stair! Knock some fruit down, and it will be too busy eating to look', 3.4, { must: true });
          else if (m.horn) h.tip('w4:hornlook', "It's looking! Hide behind the falling water before it blows its horn", 3.4, { must: true });
          else h.tip('w4:lookout', 'That monkey is watching! Get under cover before it shouts', 3);
        }
        if (ev.screech) {
          h.sfx('monkey');
          if (m.horn) {
            // (the horn: the soldiers above drop a rock where he is heading, its shadow first; never into a fall he could hide in)
            sound.playHorn();
            this.hornBlows++;
            h.float('HOOOO!', s.x, s.y - 80, '#fca5a5');
            this.hornRocks.push(hornRock(m, p.x, p.vx, h.t, w4.falls ?? []));
            // (and he scoots back behind the water he last left: no life, no heart; its watch starts again when he is there)
            this.sendBack(i, m, s, p.x, p.facing, h.t);
            h.tip('w4:hornHit', 'It spotted you! Back behind the falling water.', 3.2, { must: true });
          } else {
            h.float('EEK EEK!', s.x, s.y - 70, '#fca5a5');
            // (a gatekeeper shoos him back a step, and calls nobody: the lead's ruling A, 12-15; any other lookout calls the Sovereign)
            if (keeper) this.shoo = { until: h.t + CAP.shooFor, dir: p.x >= s.x ? 1 : -1 };
            else h.screech(s.x);
            h.tip('w4:screech', 'It gave you away! Knock some fruit down, and it will be too busy to look', 3.6);
          }
        }
        if (ev.ate) {
          const f = this.fruit.find((q) => q.state === 'ground' && q.x === ev.ate!.x && q.y === ev.ate!.y);
          if (f) {
            f.state = 'gone';
            f.at = h.t;
          }
        }
      } else {
        const z = h.zones.find((q) => q.kind === 'wind' && s.x >= q.x0 && s.x <= q.x1 && s.y >= q.top && s.y <= q.bottom);
        const gust = z ? zoneState(z, h.t).phase === 'active' ? z.dir * zoneState(z, h.t).strength : 0 : 0;
        if (stepGuard(m, s, gust, dt).knocked) {
          h.sfx('monkey');
          if (!m.blowOff) h.float('WHOOOA!', s.x, s.y - 60, '#99f6e4');
          else {
            // (4-9) blown clean off the ledge: it counts for the goal, once, if he was near enough to get past it
            h.float('OFF THE LEDGE!', s.x, s.y - 60, '#99f6e4');
            if (Math.abs(p.x - s.x) < BLOWN_NEAR && !this.blownOff.has(i)) {
              this.blownOff.add(i);
              h.defeat?.(s.x, s.y);
            }
            if (Math.abs(p.x - s.x) < 400) h.tip('w4:blowOff', 'Now! Run past before it climbs back up', 2.6);
          }
        }
      }
      if (capBlocks(m, s, p.x) && p.y < s.y + 40 && p.y > s.y - GUARD_LEAP) {
        // a guard on its feet, or a gatekeeper not eating, will not let him by: he bumps back off it (and a jump over it meets it leaping
        // up at him)
        p.x = s.x + (p.x >= s.x ? 30 : -30);
        p.vx = 0;
        if (m.job === 'guard') h.tip('w4:guard', 'The guard will not let you pass. Wait for the wind to blow it over', 3.2, { must: true });
        else h.tip('w4:keeper', 'That lookout will not let you up. Knock some fruit down for it, and slip past while it eats', 3.4, { must: true });
      }
    });
    // (a gatekeeper's screech shoos him back a step: away from it, a moment, no hurt)
    if (this.shoo && h.t < this.shoo.until && !p.climbing) p.vx = this.shoo.dir * CAP.shoo;
    else this.shoo = null;
    // (a horn lookout's send-back: he scoots back to the water he left, his thumb's steering held off (knocked); there, its watch restarts)
    const sc = this.scoot;
    if (sc) {
      // (the last step is no longer than any other: within one frame's run of the water he is set in it)
      const close = (sc.to - p.x) * sc.dir <= sc.speed * dt || h.t >= sc.until;
      if (close || p.climbing || p.hanging || p.isVineSwinging) {
        if (close) {
          p.x = sc.to;
          p.vx = 0;
        }
        // (there: its watch starts again, and the horn's beat is over: it looks, so stepping straight back out is seen)
        const ms = this.monkeys[sc.m];
        ms.lookFrom = h.t;
        if (ms.mode === 'screech') {
          ms.mode = 'sit';
          ms.t = 0;
        }
        this.scoot = null;
      } else {
        p.vx = sc.dir * sc.speed;
        p.facing = sc.dir;
        knocked = true;
      }
    }
    // the Sovereign overhead (4-9): each omen plays once, the first time he passes it
    (w4.omens ?? []).forEach((o, i) => {
      if (!Number.isNaN(this.omenAt[i]) || p.x < o.x) return;
      this.omenAt[i] = h.t;
      if (o.kind === 'shadow') h.sfx('cry');
    });
    return { speed, knocked };
  }

  /**
   * A horn lookout watching the floor he is on from off the screen (camX..camX + viewW, world px): which edge it watches from, and how
   * strong that edge's glow is: faint while it watches, pulsing while it bristles or blows, nothing while it is turned away or has fumbled
   * its horn, or when it is on the screen (then he sees it). The engine draws it (engine.ts drawAmberEdge).
   */
  lookEdge(px: number, camX: number, viewW: number, t: number): { fromLeft: boolean; k: number } | null {
    const ms = this.w4.monkeys ?? [];
    for (let i = 0; i < ms.length; i++) {
      const m = ms[i], s = this.monkeys[i];
      if (!m.horn || s.fumbled || px < (m.x0 ?? 0) - 150 || px > (m.x1 ?? 0)) continue;
      if (s.x >= camX && s.x <= camX + viewW) continue;
      const k = s.mode === 'stare' || s.mode === 'screech' ? 0.6 + 0.4 * Math.sin(t * 11) : looking(m, t, s) ? 0.28 : 0;
      if (k > 0) return { fromLeft: s.x < camX, k };
    }
    return null;
  }

  /**
   * under the ground (before the stage's platforms are painted): the pool basins that stand on a terrace (4-3). He walks along the
   * terrace in front of a basin, so its foot sits behind the terrace's top edge and it reads as standing back against the cliff, not
   * as something he is walking through.
   */
  drawUnder(ctx: CanvasRenderingContext2D, view: { x0: number; x1: number }) {
    (this.w4.pools ?? []).forEach((pool, i) => {
      if (!pool.art || pool.art.cx < view.x0 - pool.art.w || pool.art.cx > view.x1 + pool.art.w) return;
      drawPool(ctx, pool.art.cx, pool, this.pool[i], { ...pool.art, b: pool.art.b + POOL_SET_BACK });
    });
  }

  /** behind Pokey: the falls, the pools, the chimes, the rock shadows and rocks, the fern, the knots and Dot, the monkeys, the fruit */
  drawBack(ctx: CanvasRenderingContext2D, t: number, view: { x0: number; x1: number; y0?: number; y1?: number }, zones: readonly Zone[], platforms: Platform[]) {
    const w4 = this.w4;
    this.view = view;
    const near = (x: number, pad = 300) => x > view.x0 - pad && x < view.x1 + pad;
    for (const d of w4.decor ?? []) {
      if (!near(d.x, d.w)) continue;
      const wi = d.wet !== undefined ? (w4.falls ?? []).findIndex((w) => w.id === d.wet) : -1;
      drawW4(ctx, d.n, d.x, d.b, d.w, { flip: d.flip, ...(wi >= 0 ? { alpha: 0.35 + 0.65 * this.flow[wi] } : {}) });
    }
    // (a curtain's water is drawn in front of him, drawFront; behind it, the hollow in the cliff he stands in)
    (w4.falls ?? []).forEach((w, i) => near(w.x, w.width + 300) && (w.veil ? drawHollow(ctx, w) : drawFall(ctx, w, this.flow[i], t)));
    const treePainted = (w4.fruit ?? []).map((tree, i) => near(tree.x) && drawFruitTree(ctx, tree, this.fruit[i].state === 'hang'));
    (w4.pools ?? []).forEach((pool, i) => {
      const fall = (w4.falls ?? []).find((w) => w.id === pool.fedBy);
      // (a basin painted where the stage says stands back on its terrace, behind the ground: drawUnder)
      if (!pool.art && fall && near(fall.x)) drawPool(ctx, fall.x + fall.width / 2, pool, this.pool[i]);
      const log = pool.art ? platforms.find((q) => q.id === pool.platformId && q.art === 'poolLog') : undefined;
      if (log && near(log.x)) drawFloatLog(ctx, log, t);
    });
    // the boulders that plug the falls (pushed platforms painted as boulders, rolling as they go)
    for (const p of platforms) if (p.art === 'boulder' && near(p.x)) drawBoulder(ctx, p);
    (w4.chimes ?? []).forEach((c) => {
      const z = zones[c.zone];
      if (near(c.x)) drawChime(ctx, c, z ? chimeLean(z, t).angle : 0);
    });
    for (const u of w4.updrafts ?? []) if (near((u.x0 + u.x1) / 2)) drawUpdraft(ctx, u, t);
    for (const r of w4.rocks ?? []) if (near(r.x)) drawRockFx(ctx, r, t);
    for (const r of this.hornRocks) if (near(r.x)) drawRockFx(ctx, r, t);
    (w4.patience ?? []).forEach((s, i) => {
      // (a frond by its whole drawn span, root to the bridge's far end: by its root alone it was culled once he was past halfway across,
      //  and he walked on air over a solid bridge, Matt's play of 0.10.14, ENG-43FIX)
      if (s.kind === 'frond') {
        const [a, b] = frondSpan(s, platforms);
        if (b > view.x0 - 300 && a < view.x1 + 300) {
          // (its spot's glowing mark first, under the frond's curl at its edge: ENG-WAITHELP)
          // (one unrolled with no time of its own (it came that way): long done, no mark)
          const at = this.frondDoneAt[i];
          drawFrondSpot(ctx, s, this.patience[i], t, at === undefined ? Infinity : t - at, this.shaded(i));
          drawFrond(ctx, s, this.patience[i], platforms);
        }
      }
      // (a great bud at the shrine is drawn over the shrine's door instead: drawOverShrine)
      if (s.kind === 'bud' && !s.exit && near((s.x0 + s.x1) / 2)) drawBud(ctx, s, this.patience[i], this.shaded(i), t);
    });
    for (const v of this.vines) if (v.rope && near(v.x)) drawCliffVine(ctx, v, t);
    // (a knot that frees a net is drawn over the nets: drawOverNets)
    (w4.knots ?? []).forEach((k, i) => k.releases.kind !== 'net' && near(k.x) && drawKnot(ctx, k, this.knots[i], t, this.kt, this.knotCue[i]?.out, this.knotHim[i]));
    // a fall's plug: the boulder he rolls under its water (the push platform; painted over the log the scene would draw), the spout
    // the water pours from, and the water running off the boulder once it is in
    (w4.falls ?? []).forEach((w, i) => {
      const b = w.plug ? platforms.find((q) => q.id === w.plug!.platformId) : undefined;
      if (!b || !near(w.x)) return;
      // (a fall whose stream runs along a painted channel, 4-3, has its spout in that painting, and plugged it simply runs dry: 4-8's
      // spout high on the cliff, with the water landing on the boulder and running back along the shelf, would say it still flows)
      if (!(w4.decor ?? []).some((d) => d.wet === w.id)) drawSpout(ctx, b, w, this.flow[i], t);
      if (!drawW4(ctx, 'boulderMoss', b.x + b.width / 2, b.y + b.height + 8, b.width * 1.3)) {
        ctx.save();
        ctx.fillStyle = '#78716c';
        ctx.strokeStyle = '#1c1917';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(b.x + b.width / 2, b.y + b.height / 2 + 4, b.width / 2 + 6, b.height / 2 + 4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    });
    this.fruit.forEach((f, i) => {
      if (!near(f.x)) return;
      // (eaten: the peel it left, until the fruit grows back)
      if (f.state === 'gone') return drawPeel(ctx, f.x, f.y + 10, t - f.at);
      // (hanging in a painted tree: that tree's low orange is this one)
      if (f.state === 'hang' && treePainted[i]) return;
      // (a painted monkey eating it holds it in its hands)
      if (f.state === 'ground' && w4ArtReady() && this.monkeys.some((s) => s.mode === 'eat' && s.fruit?.x === f.x && s.fruit?.y === f.y)) return;
      drawFruit(ctx, f.x, f.y);
    });
    (w4.monkeys ?? []).forEach((m, i) => near(this.monkeys[i].x) && drawMonkey(ctx, m, this.monkeys[i], t));
    // (a fumbled horn tumbling over the lip into the mist: the played beat, HORN.fumble s)
    this.fumbles.forEach((f) => {
      const q = fumbledHorn(f, t - f.t);
      if (!q) return;
      ctx.save();
      ctx.globalAlpha = q.alpha;
      drawHorn(ctx, q.x, q.y, 24, q.rot, f.dir);
      ctx.restore();
    });
    (w4.omens ?? []).forEach((o, i) => {
      const since = t - this.omenAt[i];
      if (!(since >= 0)) return;
      if (o.kind === 'shadow' && since < OMEN.shadow) drawSovereignPass(ctx, view, o, since / OMEN.shadow);
      else if (o.kind === 'feather' && since < OMEN.feather + OMEN.rest) drawFeather(ctx, o, since);
    });
    // the mist bank over everything in it (ledges and trunks alike), behind Pokey so he can always be seen in it
    if (view.y0 !== undefined && view.y1 !== undefined) this.drawMistBank(ctx, t, { x0: view.x0, x1: view.x1, y0: view.y0, y1: view.y1 });
    // the places that settle the mist: a soft glow on the ledge, over the mist, so he can tell which ledges to stand still on
    (w4.patience ?? []).forEach((s, i) => {
      if (s.kind !== 'mist' || !s.area || !near((s.x0 + s.x1) / 2, s.x1 - s.x0)) return;
      drawSettleGlow(ctx, s, mistReveal(this.patience[i]), t);
    });
  }

  /**
   * the mist's thickness at height y (0 clear .. 1 thick): the bands it covers, less what standing still has settled. A band that only
   * spans part of the stage (4-9, `area.x0/x1`) counts only when x is given, and fades out past its ends.
   */
  mistAt(y: number, x?: number): number {
    let mist = 0, clear = 0;
    (this.w4.patience ?? []).forEach((s, i) => {
      if (s.kind !== 'mist' || !s.area) return;
      const side = sideFade(s.area, x);
      if (side <= 0) return;
      const gap = bandGap(s.area, y);
      mist = Math.max(mist, (1 - gap / MIST_EDGE) * side);
      // (what it settles ends more sharply than the bank does, so a settled spot shows nothing of the next column up)
      clear = Math.max(clear, Math.max(0, 1 - gap / CLEAR_EDGE) * mistReveal(this.patience[i]));
    });
    return mist * (1 - clear);
  }

  private drawMistBank(ctx: CanvasRenderingContext2D, t: number, v: { x0: number; x1: number; y0: number; y1: number }) {
    const spots = (this.w4.patience ?? []).map((s, i) => ({ s, i })).filter(({ s }) => s.kind === 'mist' && s.area);
    // the bands across the whole stage (4-6) are one bank; a band over one stretch (4-9) is a bank of its own, over that stretch
    const across = spots.filter(({ s }) => s.area!.x0 === undefined || s.area!.x1 === undefined).map(({ s }) => s.area!);
    if (across.length) this.drawBank(ctx, t, v, across, (y) => this.mistAt(y), v.x0 - 20, v.x1 + 20);
    for (const { s, i } of spots) {
      const a = s.area!;
      if (a.x0 === undefined || a.x1 === undefined) continue;
      const shape = this.bankShape(i);
      const x0 = Math.max(v.x0 - 20, shape.near[0]), x1 = Math.min(v.x1 + 20, shape.far[0]);
      if (x1 <= x0) continue;
      const reveal = mistReveal(this.patience[i]);
      const at = (y: number) => {
        const gap = bandGap(a, y);
        return Math.max(0, 1 - gap / MIST_EDGE) * (1 - Math.max(0, 1 - gap / CLEAR_EDGE) * reveal);
      };
      // (thick over the rows something stands in, thin over open air)
      const thick = (y: number) => MIST_THIN + (1 - MIST_THIN) * Math.max(0, ...shape.rows.map((b) => 1 - bandGap(b, y) / MIST_EDGE));
      this.drawBank(ctx, t, v, [a], (y) => at(y) * thick(y), x0, x1, shape);
    }
  }

  /** a band over one stretch: its soft ends and the rows it is thick over (BankShape; worked out once, from the laid stage) */
  private shapes = new Map<number, BankShape>();
  private bankShape(i: number): BankShape {
    const had = this.shapes.get(i);
    if (had) return had;
    const s = (this.w4.patience ?? [])[i];
    const a = s.area!, x0 = a.x0!, x1 = a.x1!;
    const hidden = new Set(s.hides ?? []);
    const ledges = this.laid.filter((p) => hidden.has(p.id));
    const inRows = (y: number) => y >= a.top - MIST_EDGE && y <= a.bottom + MIST_EDGE;
    // (the ground beside each end: a floor he stands on, not one the mist hides, whose top is in the band's rows, ending within MIST_SIDE
    //  of that end outside the stretch)
    const ground = this.laid.filter((p) => !hidden.has(p.id) && inRows(p.y) && p.height > 0);
    const nearGround = Math.max(-Infinity, ...ground.filter((p) => p.x + p.width <= x0 + 1 && p.x + p.width > x0 - MIST_SIDE).map((p) => p.x + p.width));
    const farGround = Math.min(Infinity, ...ground.filter((p) => p.x >= x1 - 1 && p.x < x1 + MIST_SIDE).map((p) => p.x));
    const inside = ledges.filter((p) => p.x + p.width > x0 && p.x < x1);
    const firstLedge = Math.min(x1, ...inside.map((p) => p.x)), lastLedge = Math.max(x0, ...inside.map((p) => p.x + p.width));
    // (an end is beside ground only with clear air between that ground and the nearest hidden ledge, MIST_MIN_END or more: where a hidden
    //  ledge runs on into the ground (4-9's top shelf), a soft end there would show the ledge's end, so it fades out past the band as before)
    const nearAt = Number.isFinite(nearGround) && firstLedge - nearGround >= MIST_MIN_END;
    const farAt = Number.isFinite(farGround) && farGround - lastLedge >= MIST_MIN_END;
    const near: [number, number] = nearAt ? [nearGround, Math.min(firstLedge, x0 + MIST_SIDE)] : [x0 - MIST_SIDE, x0];
    const far: [number, number] = farAt ? [farGround, Math.max(lastLedge, x1 - MIST_SIDE)] : [x1 + MIST_SIDE, x1];
    // (the rows: each hidden ledge from a little over its top to the foot of its body, and every vine hanging in the stretch)
    const rows = [
      ...ledges.map((p) => ({ top: p.y - MIST_OVER, bottom: p.y + Math.max(p.height, MIST_BODY) })),
      ...this.vines.filter((q) => q.x > near[0] && q.x < far[0]).map((q) => ({ top: q.topY, bottom: q.bottomY })),
    ].filter((b) => b.bottom > a.top && b.top < a.bottom);
    const shape = { near, far, nearGround: nearAt, farGround: farAt, rows, ledges: inside.map((p) => ({ x0: p.x, x1: p.x + p.width, y: p.y })).sort((p, q) => p.x0 - q.x0) };
    this.shapes.set(i, shape);
    return shape;
  }

  /** one bank of mist over [xa, xb]: a wash of fog as thick as `at` says at each height, with drifting puffs on top */
  private drawBank(
    ctx: CanvasRenderingContext2D, t: number, v: { x0: number; x1: number; y0: number; y1: number },
    bands: Array<{ top: number; bottom: number }>, at: (y: number) => number, xa: number, xb: number, ends?: BankShape,
  ) {
    const top = Math.max(v.y0, Math.min(...bands.map((b) => b.top)) - MIST_EDGE);
    const bottom = Math.min(v.y1, Math.max(...bands.map((b) => b.bottom)) + MIST_EDGE);
    if (bottom <= top) return;
    ctx.save();
    // the bank: one wash of fog from top to bottom, as thick as the mist is at each height (a thin haze stays where it has settled)
    const g = ctx.createLinearGradient(0, top, 0, bottom);
    const stops = Math.max(2, Math.ceil((bottom - top) / 12));
    for (let k = 0; k <= stops; k++) {
      const y = top + ((bottom - top) * k) / stops;
      const inside = Math.max(0, ...bands.map((b) => 1 - bandGap(b, y) / MIST_EDGE));
      const a = Math.min(1, MIST_THICK * at(y) + MIST_HAZE * inside);
      g.addColorStop(k / stops, `rgba(223,231,238,${a.toFixed(3)})`);
    }
    ctx.fillStyle = g;
    if (!ends) ctx.fillRect(xa, top, xb - xa, bottom - top);
    else {
      // a band over one stretch: solid between its soft ends; each end a ramp from nothing to the wash, a slab of rows at a time, as thick
      // as the wash at those rows, its outer edge wandering up the screen (never a ruled line). The ramps are baked once (no gradient a
      // frame) and end where the solid part starts, so nothing is drawn twice
      // (every join, the ramps' inner ends against the solid part and one slab against the next, on a whole device pixel: a join at a
      //  part pixel is drawn twice at part strength and showed as a hairline down the screen, the first stills)
      const m = ctx.getTransform();
      const ok = typeof m?.a === 'number' && typeof m.d === 'number' && m.a !== 0 && m.d !== 0;
      const snapX = (x: number) => (ok ? (Math.round(m.a * x + m.e) - m.e) / m.a : x);
      const snapY = (y: number) => (ok ? (Math.round(m.d * y + m.f) - m.f) / m.d : y);
      const nIn = snapX(ends.near[1]), fIn = snapX(ends.far[1]);
      const lo = Math.max(xa, nIn), hi = Math.min(xb, fIn);
      if (hi > lo) ctx.fillRect(lo, top, hi - lo, bottom - top);
      const SLAB = 16;
      const up = mistRamp(false), down = mistRamp(true);
      for (let y = snapY(top); y < bottom; ) {
        const y1 = Math.min(bottom, snapY(y + SLAB)), h = y1 - y, my = y + h / 2;
        if (h <= 0) break;
        const inside = Math.max(0, ...bands.map((b) => 1 - bandGap(b, my) / MIST_EDGE));
        const a = Math.min(1, MIST_THICK * at(my) + MIST_HAZE * inside);
        if (a <= 0.01) { y = y1; continue; }
        ctx.globalAlpha = a;
        // (the wander: 0..wave px in from the ground's edge, two slow waves up the screen, drifting)
        // (its outer edge only: the inner end stays where the thick starts, so a hidden ledge there is always in it, and never past half
        //  the end's width, so the ramp is never a step)
        const wv = MIST_WAVE[0] * (0.5 + 0.5 * Math.sin(my / 90 + t * 0.35)) + MIST_WAVE[1] * (0.5 + 0.5 * Math.sin(my / 37 - t * 0.6));
        const w = Math.min(wv, 0.5 * Math.abs(ends.near[1] - ends.near[0])), wf = Math.min(wv, 0.5 * Math.abs(ends.far[0] - ends.far[1]));
        // (beside ground the ramp itself starts MIST_RAMP_IN of the way across: the billows below carry the mist out toward the ground)
        const n0 = ends.near[0] + (ends.nearGround ? MIST_RAMP_IN * (nIn - ends.near[0]) : w), n1 = nIn;
        if (n1 > xa && n0 < xb && n1 > n0) ctx.drawImage(up, n0, y, n1 - n0, h);
        const f0 = fIn, f1 = ends.far[0] - (ends.farGround ? MIST_RAMP_IN * (ends.far[0] - fIn) : wf);
        if (f1 > xa && f0 < xb && f1 > f0) ctx.drawImage(down, f0, y, f1 - f0, h);
        y = y1;
      }
      // the billows: at an end beside ground, a column of soft puffs of different sizes, each reaching a different way toward the ground
      // (never onto it), so the edge bulges and draws back up the screen like a bank of fog, never a box (the lead's look, 12-15 9:24 PM)
      const billow = (e: [number, number], dir: number) => {
        const gap = Math.abs(e[1] - e[0]);
        const pic = flatPuff('223,231,238'), lumpy = lumpyPuff('223,231,238');
        for (let k = Math.floor((top - MIST_BILLOW.step) / MIST_BILLOW.step); k * MIST_BILLOW.step < bottom + MIST_BILLOW.step; k++) {
          // (its reach steps round the golden ratio, so no two billows side by side reach alike: the edge never runs straight)
          const g = k * 0.6180339887 + 0.3;
          const h1 = hash01(k * 3.1), h2 = g - Math.floor(g), h3 = hash01(k * 5.3 + 2.9);
          const y = k * MIST_BILLOW.step + Math.sin(t * 0.4 + k) * 4;
          const inside = Math.max(0, ...bands.map((b) => 1 - bandGap(b, y) / MIST_EDGE));
          const wash = Math.min(1, MIST_THICK * at(y) + MIST_HAZE * inside), a = wash * MIST_BILLOW.alpha;
          if (a <= 0.01) continue;
          // (where the bank is thin, over the dark gorge, fewer and bigger billows with lumpy outlines: small round ones there read as a
          //  string of beads, the lead's look 12-16)
          const thinRow = wash < MIST_BILLOW.thin;
          if (thinRow && k % 2 !== 0) continue;
          const grow = thinRow ? MIST_BILLOW.thinGrow : 1;
          const r = gap * (MIST_BILLOW.r[0] + (MIST_BILLOW.r[1] - MIST_BILLOW.r[0]) * h1) * grow, ry = r * (thinRow ? 0.9 + 0.3 * h3 : 1 + 0.35 * h3);
          // (its near side reaches 0..MIST_BILLOW.reach of the way in from the ground: the ground itself is never under it)
          const near = e[0] + dir * gap * MIST_BILLOW.reach * h2;
          const cx = near + dir * r;
          if (cx + r < xa || cx - r > xb) continue;
          ctx.globalAlpha = a;
          ctx.drawImage(thinRow ? lumpy : pic, cx - r, y - ry, 2 * r, 2 * ry);
        }
      };
      if (ends.nearGround) billow(ends.near, 1);
      if (ends.farGround) billow(ends.far, -1);
      ctx.globalAlpha = 1;
    }
    // drifting puffs on top, so it reads as mist rather than a wall: ONE field of them, baked once (puffField) and drawn a 64 px row at a
    // time as the bank is thick there. Drawn puff by puff, each row was four or five overlapping 300 px puffs, two to three screens of
    // blending wherever the bank filled the view: most of 4-3's mist room's frame (ENG-MIST job 2)
    const F = puffField();
    const drift = (((t * PUFF_DRIFT) % F.w) + F.w) % F.w;
    const m0 = ctx.getTransform();
    const okT = typeof m0?.a === 'number' && typeof m0.d === 'number' && m0.a !== 0 && m0.d !== 0;
    const sx = (x: number) => (okT ? (Math.round(m0.a * x + m0.e) - m0.e) / m0.a : x);
    const sy = (y: number) => (okT ? (Math.round(m0.d * y + m0.f) - m0.f) / m0.d : y);
    // (where the field may be: the whole bank; a band over one stretch fades it in past each end, and beside ground keeps all of it off
    //  that ground: the field starts PUFF_OFF past the ground's edge, as the puffs' own fade did)
    const ease = (k: number) => { const q = Math.max(0, Math.min(1, k)); return q * q * (3 - 2 * q); };
    const spans: Array<{ x0: number; x1: number; k: (x: number) => number }> = [];
    if (!ends) spans.push({ x0: xa, x1: xb, k: () => 1 });
    else {
      // (beside ground the field fades in over PUFF_FADE from PUFF_OFF past the ground, in columns fine enough that no step shows)
      const n0 = ends.near[0] + (ends.nearGround ? PUFF_OFF : 0), n1 = ends.nearGround ? n0 + PUFF_FADE : ends.near[1];
      const f0 = ends.far[0] - (ends.farGround ? PUFF_OFF : 0), f1 = ends.farGround ? f0 - PUFF_FADE : ends.far[1];
      // (the fades, in PUFF_STEP columns; the middle, whole)
      for (let x = n0; x < n1; x += PUFF_STEP) spans.push({ x0: x, x1: Math.min(n1, x + PUFF_STEP), k: (c) => ease((c - n0) / (n1 - n0)) });
      if (f1 > n1) spans.push({ x0: n1, x1: f1, k: () => 1 });
      for (let x = f1; x < f0; x += PUFF_STEP) spans.push({ x0: x, x1: Math.min(f0, x + PUFF_STEP), k: (c) => ease((f0 - c) / (f0 - f1)) });
    }
    for (let k = Math.floor((top - 46) / PUFF_ROW); k * PUFF_ROW < bottom + 46; k++) {
      const y0 = k * PUFF_ROW, yc = y0 + PUFF_ROW / 2;
      // (as thin as the mist is anywhere across the row, so none shows as a disc where the mist has settled or at its edges; and none
      //  where it would barely show: over open air a row showed at a tenth and cost as much)
      const m = Math.min(at(yc - 34), at(yc), at(yc + 34));
      const a = 0.4 * m * m;
      if (a < MIST_PUFF_MIN) continue;
      const Y0 = sy(y0), Y1 = sy(y0 + PUFF_ROW);
      if (Y1 <= Y0 || Y1 < v.y0 || Y0 > v.y1) continue;
      const v0 = ((((y0 % F.h) + F.h) % F.h) * F.scale);
      for (const sp of spans) {
        const x0 = Math.max(sp.x0, xa), x1 = Math.min(sp.x1, xb);
        if (x1 <= x0) continue;
        const ka = a * sp.k((x0 + x1) / 2);
        if (ka < 0.01) continue;
        ctx.globalAlpha = ka;
        // (the field is periodic across: a span is drawn in pieces where it wraps, each join on a whole device pixel)
        let wx = x0;
        while (wx < x1) {
          let u = ((((wx - drift) % F.w) + F.w) % F.w);
          // (a piece left to the wrap under half a float step at this x IS the wrap: wx + it is wx, and the loop never moved; the page
          //  froze there, ENG-HANG 12-17. Start the field's next copy instead)
          if (!(wx + (F.w - u) > wx)) u = 0;
          const end = Math.min(x1, wx + (F.w - u));
          const X0 = sx(wx), X1 = sx(end);
          if (X1 > X0) ctx.drawImage(F.cv, u * F.scale, v0, (end - wx) * F.scale, PUFF_ROW * F.scale, X0, Y0, X1 - X0, Y1 - Y0);
          wx = end;
        }
      }
    }
    ctx.restore();
  }

  /** Dot is out in the stage herself now (at or on her way to a knot, caught, at a slit, scouting a hold): the guide shows no second
   *  Dot by him (GuideView.dotOut) */
  /** (ENG-WAITHELP) one knot's wait help this frame (w4Kit.ts WAIT_CUE): near it, keeping still off its place for 2 s, Dot goes to the place
   *  (dotAtKnot `waiting`) and says where once a stage; its line comes down the moment the wait is done (the knot leaves the wait it was for) */
  private stepKnotWait(i: number, k: DotKnot, st: KnotState, p: Player, still: boolean, dt: number, h: W4Host) {
    const kind = knotWaitKind(k, st.phase);
    let c = this.knotCue[i] ?? newWaitCue();
    if (c.kind !== kind) {
      if (c.kind && c.at > -Infinity && !c.down) h.unsay?.(WAIT_LINE[c.kind]);
      c = newWaitCue(kind);
    }
    let near = false, stuck = false, on = false;
    if (kind === 'netKnot') {
      // (on the net its spot is on, anywhere but the spot)
      const n = netAt(h.nets ?? [], knotSpotX(k), k.ground);
      near = !!n && p.netId === n.id;
      on = near && underKnot(k, p.x, p.y);
      stuck = near && stillOnNet(p) && !on;
    } else if (kind === 'tangle') {
      // (on the net she is caught in, anywhere but beside her)
      const d = caughtAt(k);
      const n = netAt(h.nets ?? [], d.x, d.y);
      near = !!n && p.netId === n.id;
      on = near && besideDot(k, p.x, p.y);
      stuck = near && stillOnNet(p) && !on;
    } else if (kind === 'groundKnot') {
      // (standing on the knot's ground near its spot, anywhere but the spot)
      near = p.netId === undefined && nearSpot(k, k.ground, p.x, p.y);
      on = near && underKnot(k, p.x, p.y);
      stuck = near && still && !on;
    }
    this.knotCue[i] = this.stepWait(c, near, stuck, dt, h, on);
  }

  /** a wait cue's frame: she says its row's line once a stage (w4Kit.ts stepWaitCue). `on`: he is on its place now: a "Not there!" said
   *  at this piece comes down at once (w4Kit.ts WAIT_OFF_LINE, ENG-MIDPLAY), as the slit's does (stepW4) */
  private stepWait(c: WaitCue, near: boolean, stuck: boolean, dt: number, h: W4Host, on: boolean): WaitCue {
    const kind = c.kind;
    const n = stepWaitCue(c, near, stuck, dt, h.t, !!kind && this.waitHeard.has(kind));
    if (kind && n.say && WAIT_LINE[kind]) {
      this.waitHeard.add(kind);
      h.say?.(WAIT_LINE[kind], 3.4);
    }
    let down = c.down;
    if (kind && on && n.at > -Infinity && !down && WAIT_OFF_LINE[kind]) {
      h.unsay?.(WAIT_LINE[kind]);
      down = true;
    }
    return { kind, t: n.t, at: n.at, out: n.out, ...(down ? { down } : {}) };
  }

  dotOut(): boolean {
    // (every knot: a vine's or a rope's as well as a net's; the lead 12-15: the same fault, fixed once)
    if (this.knots.some((k) => k.phase === 'flying' || k.phase === 'picking' || k.phase === 'caught' || k.phase === 'back' || (k.phase === 'tied' && k.t > 0))) return true;
    // (and waiting at a slit's near edge for him: ENG-SLITCUE)
    if (this.slits.some((q, i) => q.phase === 'through' || (q.phase === 'shut' && (q.t > 0 || this.slitNear[i])))) return true;
    // (and waiting at a wait place for him: ENG-WAITHELP)
    if (this.knotCue.some((c) => c.out) || this.frondCue.some((c) => c.out)) return true;
    for (const n of this.nets) {
      const st = this.scouts.get(n.id);
      if (st && n.scout && scoutAt(n.scout, st)) return true;
    }
    return false;
  }

  /** over the stage's nets (engine.ts draws them after drawBack): the knots that free a net, with Dot at them, and the slits she slips through */
  drawOverNets(ctx: CanvasRenderingContext2D, t: number, view: { x0: number; x1: number }) {
    const near = (x: number) => x > view.x0 - 300 && x < view.x1 + 300;
    (this.w4.slits ?? []).forEach((s, i) => near(s.x) && drawSlit(ctx, s, this.slits[i], t, this.st));
    // scouting: Dot on the next hold he needs (her fly frame, settled; a perched frame is the lead's call)
    for (const n of this.nets) {
      const st = this.scouts.get(n.id);
      const d = st && n.scout ? scoutAt(n.scout, st) : null;
      if (!d || !near(d.x)) continue;
      if (!drawDotFrame(ctx, flyFrame(t), d.x, d.y + (d.sitting ? Math.sin(t * 5) * 1.5 : 0), 0.6, 1, 0)) {
        ctx.fillStyle = '#10b981';
        ctx.beginPath();
        ctx.arc(d.x, d.y, 11, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    (this.w4.knots ?? []).forEach((k, i) => k.releases.kind === 'net' && near(k.x) && drawKnot(ctx, k, this.knots[i], t, this.kt, this.knotCue[i]?.out, this.knotHim[i]));
  }

  /** standing still on a mist spot, the view drifts over to the way up it is showing him: where to look, and how much (0..1). `vw`: the
   *  view's width (world px), so a monkey at its moment is framed whole */
  look(px: number, feetY: number, vw?: number): MistLook | null {
    let best: MistLook | null = null;
    (this.w4.patience ?? []).forEach((s, i) => {
      if (s.kind !== 'mist' || !s.area || !onSpot(s, px, feetY)) return;
      const u = Math.min(1, this.patience[i].level * 2);
      if (!(u > 0 && (!best || u > best.u))) return;
      best = { x: s.view?.x ?? (s.x0 + s.x1) / 2, y: s.view?.y ?? (s.y + s.area.top) / 2, u, mist: true };
      // (a band over one stretch: the run ahead, its next MIST_LOOK.ahead ledges away from him, for the view to frame, and how long the
      //  mist has been fully shown)
      if (s.area.x0 === undefined || s.area.x1 === undefined) return;
      const { ledges } = this.bankShape(i);
      const dir = (s.area.x0 + s.area.x1) / 2 >= px ? 1 : -1;
      const next = ledges.filter((l) => (dir > 0 ? l.x1 > px : l.x0 < px)).sort((a, b) => (dir > 0 ? a.x0 - b.x0 : b.x1 - a.x1)).slice(0, MIST_LOOK.ahead);
      if (!next.length) return;
      const shown = this.mistShown[i];
      best.ahead = { x0: Math.min(...next.map((l) => l.x0)), x1: Math.max(...next.map((l) => l.x1)), y0: Math.min(...next.map((l) => l.y)) - 60, y1: Math.max(...next.map((l) => l.y)) + 40 };
      best.since = shown === undefined ? -1 : this.clock - shown;
    });
    // 4-4's knots: waiting under one (and while Dot flies up and picks it), the view tilts up between him and the knot, so the knot and
    // Dot are on screen even held sideways (the engine keeps him in view)
    (this.w4.knots ?? []).forEach((k, i) => {
      const st = this.knots[i];
      if (!underKnot(k, px, feetY) || (st.phase === 'free' && (st.freedAt === undefined || this.clock - st.freedAt > 1.2))) return;
      const u = st.phase === 'tied' ? Math.min(1, st.t / this.kt.ask) : 1;
      // (aimed a little below the knot rather than halfway down to him: held upright, Dot's speech bubble covers the top of the screen,
      // and the knot and her flight up to it must show below it; the engine keeps his feet in view. Held sideways there is no room
      // under the bubble, so `leftX`: the view puts the knot near its left edge, beside the bubble in the middle. But never so far that he
      // and his spot's ring leave it: the engine keeps leftX KNOT_LEFT_IN px in from the left edge (engine.ts updateCamera), so leftX is at
      // most KNOT_LEFT_IN - SLIT_CUE.edge right of his body's and his ring's left edge, both then at least SLIT_CUE.edge in. The lead's
      // look 12-20 at ENG-WAITHELP's stills: with the knot right of his spot (4-5's first), he stood on the left edge, his ring touching it)
      const ring = knotSpotX(k) - spotGlow((k.x1 - k.x0) / 2);
      // (and Dot beside him, on his side away from the knot (w4Kit.ts dotBeside, ENG-W4MID): her frame's left edge in too)
      const face: -1 | 1 = k.x <= knotSpotX(k) ? -1 : 1;
      const dot = k.from ? Infinity : dotBeside(px, feetY, (-face) as -1 | 1).x - DOT_HALF;
      const left = Math.min(px - PLAYER_HALF, ring, dot) - SLIT_CUE.edge + KNOT_LEFT_IN;
      if (u > 0 && (!best || u > best.u)) best = { x: k.x, y: Math.min((k.y + feetY) / 2, k.y + 60), u, leftX: Math.min(k.x, left) };
    });
    // a shut slit he hangs still beside in the wrong place (ENG-SLITCUE): the view eases over between him and its hold place, so the tear,
    // Dot waiting at it and the mark are on screen with him, upright too (Matt, 12-19: at the net's top right, upright, they were not)
    (this.w4.slits ?? []).forEach((s, i) => {
      if (!this.slitNear[i] || this.slits[i].phase !== 'shut') return;
      const u = Math.min(1, (this.slitCue[i]?.t ?? 0) / SLIT_CUE.frame);
      if (u > 0 && (!best || u > best.u)) best = { x: (px + (s.x0 + s.x1) / 2) / 2, y: Math.min(feetY, s.feet) - 60, u };
    });
    // a wait place he keeps still near but off (ENG-WAITHELP, as the tear's): the view eases over between him and the place
    (this.w4.knots ?? []).forEach((k, i) => {
      const c = this.knotCue[i];
      if (!c?.kind || c.t <= 0) return;
      const pl = knotWaitPlace(k, c.kind);
      const u = Math.min(1, c.t / WAIT_CUE.frame);
      if (u > 0 && (!best || u > best.u)) best = { x: (px + pl.x) / 2, y: Math.min(feetY, pl.feet) - WAIT_CUE.lift, u };
    });
    (this.w4.patience ?? []).forEach((s, i) => {
      const c = this.frondCue[i];
      if (s.kind !== 'frond' || !c?.kind || c.t <= 0) return;
      const u = Math.min(1, c.t / WAIT_CUE.frame);
      if (u > 0 && (!best || u > best.u)) best = { x: (px + (s.x0 + s.x1) / 2) / 2, y: Math.min(feetY, s.y) - WAIT_CUE.lift, u };
    });
    // 4-3's tree falls: on the terrace at the foot of a fall that still pours (or jumping up into it), far enough from the tree that it would be behind the
    // view, the view centres between him and the tree, a little toward the tree (they are 340-360 px apart there: both fit the 440 px of
    // an upright phone, the trunk clear of the edge). The engine keeps him in view
    for (const ft of this.w4.fallTrees ?? []) {
      const i = (this.w4.falls ?? []).findIndex((q) => q.id === ft.fall);
      const w = (this.w4.falls ?? [])[i];
      if (!w || this.flow[i] <= 0.5 || feetY > w.bottom + 24 || feetY < w.bottom - 280 || px < ft.x || px > w.x + 80) continue;
      const u = Math.max(0, Math.min(1, (px - ft.x - 110) / 140));
      if (u > 0 && (!best || u > best.u)) best = { x: ft.x + (px - ft.x) * 0.46, y: feetY - 120, u };
    }
    // 4-8's capuchins at their moment (the lead's ruling, 12-15): a gatekeeper eating while he slips past it on its floor (he watches it to
    // time his pass), and the horn lookout fumbling its horn at the top: the view frames the monkey whole, him beside it when both fit,
    // upright too (on the narrow view the monkey first: it is the point of the moment)
    (this.w4.monkeys ?? []).forEach((m, i) => {
      const s = this.monkeys[i];
      const eats = m.stair !== undefined && (s.mode === 'eat' || s.mode === 'lured') && Math.abs(feetY - m.y) < 40 && Math.abs(s.x - px) < MOMENT.near;
      const fumbles = !!m.horn && s.mode === 'fumble';
      if (!eats && !fumbles) return;
      best = { x: frameMoment(px, s.x, vw), y: fumbles ? s.y - 60 : feetY - 90, u: 1 };
    });
    return best;
  }

  /** in front of Pokey: the mist that hides the high ledges until he stands still */
  drawFront(ctx: CanvasRenderingContext2D, platforms: Platform[], t: number) {
    const v = this.view;
    // Dot at a slit: over him, in its open middle (drawSlitDot)
    (this.w4.slits ?? []).forEach((s, i) => s.x > v.x0 - 300 && s.x < v.x1 + 300 && drawSlitDot(ctx, s, this.slits[i], t, this.st, this.slitNear[i]));
    // Dot waiting at a frond's spot for him (ENG-WAITHELP), over him
    (this.w4.patience ?? []).forEach((s, i) => s.kind === 'frond' && this.frondCue[i]?.out && s.x1 > v.x0 - 300 && s.x0 < v.x1 + 300 && drawFrondDot(ctx, s, t, this.frondHim[i], Math.min(1, (this.patience[i]?.stillFor ?? 0) / DOT_HELP_EASE)));
    (this.w4.falls ?? []).forEach((w) => w.veil && w.x + w.width > v.x0 - 300 && w.x < v.x1 + 300 && drawVeil(ctx, w, t));
    (this.w4.patience ?? []).forEach((s, i) => {
      if (s.kind !== 'mist' || s.area) return; // (a band of mist is drawn as one bank, behind him: drawBack)
      const show = mistReveal(this.patience[i]);
      for (const id of s.hides ?? []) {
        const pl = platforms.find((q) => q.id === id);
        if (pl) drawMist(ctx, pl, 1 - show, t);
      }
    });
  }

  /** a horn lookout's veils: the falls with a veil over its stretch, on its floor */
  private hornVeils(m: Capuchin): Waterfall[] {
    return (this.w4.falls ?? []).filter((w) => w.veil && w.x + w.width > (m.x0 ?? 0) && w.x < (m.x1 ?? 0) && Math.abs(w.bottom - m.horn!.ground) < 2);
  }

  /** he is on a horn lookout's floor where it cannot see him: inside one of its veils, or past either end of its stretch. Kept per lookout.
   *  A veil he dashes through while it bristles at him is not cover he was safe in (capuchin.ts HORN.calm): only a calm one counts */
  private noteCover(i: number, m: Capuchin, s: CapState, px: number, py: number) {
    if (Math.abs(py - m.horn!.ground) > 40 || s.mode === 'stare' || s.mode === 'screech') return;
    const x0 = m.x0 ?? px, x1 = m.x1 ?? px;
    if (px < x0) this.lastCover.set(i, x0 - SCOOT.outside);
    else if (px > x1) this.lastCover.set(i, x1 + SCOOT.outside);
    else {
      const v = this.hornVeils(m).find((w) => inFall(w, px, py, 64));
      if (v) this.lastCover.set(i, v.x + v.width / 2);
    }
  }

  /**
   * A horn lookout `i` has blown at him in the open at px: the scoot back to the last place on its floor it could not see him (when he
   * was never in cover there, the nearest cover behind him), at SCOOT.speed or faster, so it always takes at most SCOOT.most (capuchin.ts)
   */
  private sendBack(i: number, m: Capuchin, s: CapState, px: number, facing: number, t: number) {
    // (no cover noted on its floor (he came onto it in its sight): the nearest behind him, a veil or past the stretch's end; never ahead)
    const covers = [...this.hornVeils(m).map((w) => w.x + w.width / 2), (m.x0 ?? px) - SCOOT.outside, (m.x1 ?? px) + SCOOT.outside];
    const behind = covers.filter((x) => (x - px) * facing <= 0).sort((a, b) => Math.abs(a - px) - Math.abs(b - px))[0];
    const to = this.lastCover.get(i) ?? behind ?? covers.sort((a, b) => Math.abs(a - px) - Math.abs(b - px))[0];
    const d = Math.abs(to - px);
    // (it blew: the screech's own rest must not hide the watch that starts again behind the water; it watches him all the way back)
    s.cool = 0;
    s.lookFrom = t;
    this.sendBacks++;
    if (d < 1) {
      s.lookFrom = t;
      return;
    }
    const speed = Math.max(SCOOT.speed, d / SCOOT.most);
    this.scoot = { to, dir: to > px ? 1 : -1, speed, until: t + d / speed + 0.2, m: i };
  }

  /** is he behind a pouring fall? (a hiding place from lookouts and the Sovereign) */
  behindFall(px: number, feetY: number): boolean {
    return (this.w4.falls ?? []).some((w, i) => this.flow[i] > 0.5 && inFall(w, px, feetY, 64));
  }

  /** is he in a fall that is pouring now (not a curtain)? Its weight folds the leaf: a glide does not carry him through it */
  inPour(px: number, feetY: number): boolean {
    return (this.w4.falls ?? []).some((w, i) => !w.veil && this.flow[i] > FALLS.trickle && inFall(w, px, feetY, 64));
  }

  /** is he in rising warm air (an updraft)? */
  inUpdraft(px: number, y: number): boolean {
    return (this.w4.updrafts ?? []).some((u) => px >= u.x0 && px <= u.x1 && y >= u.top && y <= u.bottom);
  }

  /** a frond that has unrolled (for the tests and the stage check) */
  frondDone(i: number): boolean {
    return frondSolid(this.patience[i] ?? newPatience());
  }

  /** a patience spot's state now (for the bots, the tests and the stage check) */
  spot(i: number): PatienceState {
    return this.patience[i] ?? newPatience();
  }

  /** is spot `i` in the shade of one that has grown? */
  shaded(i: number): boolean {
    return inShade(this.w4.patience ?? [], this.patience, i);
  }

  /** has spot `i` done its work (a frond unrolled, a bud open at its top, the mist down)? */
  spotFull(i: number): boolean {
    const s = (this.w4.patience ?? [])[i];
    return !!s && full(s, this.patience[i] ?? newPatience());
  }

  /** spot `i` is a bud that holds the shrine shut and is not open yet (exitShut) */
  private holdsShrine(i: number): boolean {
    const s = this.w4.patience?.[i];
    return !!s && s.kind === 'bud' && !!s.exit && budOpen(this.patience[i] ?? newPatience()) < 1;
  }

  /** when each shrine bud was first seen open (game seconds; drawOverShrine): its bloom gives way from then */
  private openAt: Array<number | undefined> = [];

  /**
   * Over the shrine's door and under Pokey (engine.ts draws it right after the door): a great bud holding the shrine shut stands in its
   * way, closed and opening. Open, the shrine opens with it, and the bloom gives way to the shrine's light over SHRINE_SETTLE seconds,
   * the open way glowing through where it stood (never gone in a frame). It is never drawn behind the door: a bloom wider than the door
   * left a petal over his head there (12-15 stills)
   */
  drawOverShrine(ctx: CanvasRenderingContext2D, t: number) {
    const v = this.view;
    (this.w4.patience ?? []).forEach((s, i) => {
      if (s.kind !== 'bud' || !s.exit || s.x1 < v.x0 - 300 || s.x0 > v.x1 + 300) return;
      if (this.holdsShrine(i)) {
        this.openAt[i] = undefined;
        drawBud(ctx, s, this.patience[i], this.shaded(i), t);
        return;
      }
      const at = (this.openAt[i] ??= t);
      const a = 1 - (t - at) / SHRINE_SETTLE;
      if (a <= 0) return;
      ctx.save();
      ctx.globalAlpha *= a;
      drawBud(ctx, s, this.patience[i], this.shaded(i), t);
      ctx.restore();
    });
  }

  /** he stands in the box of a great bud that still holds the shrine shut (patience.ts onSpot, the box its filling reads): its words
   *  (null: he is in no such box). The engine says them once, as the locked exit's line, the first time (ENG-MUST) */
  inExitSpot(px: number, feetY: number): string | null {
    const spots = this.w4.patience ?? [];
    const i = spots.findIndex((s, k) => s.kind === 'bud' && s.exit && budOpen(this.patience[k] ?? newPatience()) < 1 && onSpot(s, px, feetY, this.patience[k]));
    return i < 0 ? null : (spots[i].say ?? '');
  }

  /** the shrine is held shut by a great bud not open yet: Dot's words for it (null: no great bud holds it) */
  exitShut(): string | null {
    const i = (this.w4.patience ?? []).findIndex((s, k) => s.kind === 'bud' && s.exit && budOpen(this.patience[k] ?? newPatience()) < 1);
    return i < 0 ? null : (this.w4.patience![i].say ?? '');
  }
}

// ───────────────────────────── drawing ─────────────────────────────

/**
 * a mist spot's glow (4-6, 4-9): a soft pale light along the ledge where standing still settles the mist, breathing slowly, with a few
 * motes rising; it fades as the mist settles (he has found it); a settled mist stays settled, so it never comes back
 */
export function drawSettleGlow(ctx: CanvasRenderingContext2D, s: PatienceSpot, reveal: number, t: number) {
  const a = (1 - reveal) * (0.55 + 0.2 * Math.sin(t * 2.2 + s.x0 * 0.01));
  if (a <= 0.02) return;
  const cx = (s.x0 + s.x1) / 2, half = (s.x1 - s.x0) / 2 + 20;
  ctx.save();
  ctx.translate(cx, s.y - 4);
  ctx.scale(1, 0.22);
  // (its rim at the spot's own ends, w4Kit.ts SPOT_MARK, ENG-W4MID: the mark tells the truth; a brighter band in the glow at `e`, the glow
  //  soft past it. A band in the fill, not a stroke: the mist's software-canvas test draws only fills, mistLook.test.ts)
  const rim = (s.x1 - s.x0) / 2, e = rim / half;
  const g = ctx.createRadialGradient(0, 0, 4, 0, 0, half);
  g.addColorStop(0, `rgba(254, 249, 195, ${0.7 * a})`);
  g.addColorStop(Math.max(0, Math.min(0.6, e - 0.2)), `rgba(253, 230, 138, ${0.32 * a})`);
  g.addColorStop(Math.max(0, e - 0.12), `rgba(253, 230, 138, ${0.3 * a})`);
  g.addColorStop(e, `rgba(254, 249, 195, ${0.46 * a})`);
  g.addColorStop(Math.min(1, e + 0.12), `rgba(253, 230, 138, ${0.12 * a})`);
  g.addColorStop(1, 'rgba(253, 230, 138, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, half, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // motes rising off it: each a tiny soft glow (the pre-rendered glow, no hard dot)
  const mote = glowPic('#fef9c3', 'fly');
  ctx.save();
  for (let k = 0; k < 5; k++) {
    const u = (t * 0.45 + k * 0.2) % 1;
    const mx = cx + (((k * 53) % 100) / 100 - 0.5) * (half * 1.4);
    ctx.globalAlpha = Math.sin(u * Math.PI) * Math.min(1, a * 1.3);
    ctx.drawImage(mote, mx - 6, s.y - 12 - u * 46, 12, 12);
  }
  ctx.restore();
}

/**
 * A fall: the painted waterfall set (w4FallsArt.ts) on its box, its bodies, the lip along its top edge and the white water and mist at
 * its foot; the old shapes and World 4's lip pieces as the stand-in while the set loads
 */
function drawFall(ctx: CanvasRenderingContext2D, w: Waterfall, flow: number, t: number) {
  if (drawFallBodies(ctx, w, flow, t)) {
    drawFallLips(ctx, w, flow);
    drawFallFoot(ctx, w, flow, t);
    return;
  }
  drawFallWater(ctx, w, flow, t);
  drawLip(ctx, w, flow);
}

/**
 * the stand-in's lips over a fall: one for about every `span` px of its width (a wide fall pours off a row of them), each `pad` px
 * wider than its share so they overlap, their rock's underside `below` px down the water (hiding where it starts)
 */
const LIP = { span: 300, pad: 50, below: 40 };

/**
 * The stand-in's lip at a fall's top (World 4's lip pieces): the rock pouring a full fall while it flows, the same rock trickling once
 * it is stopped, the one fading into the other with the flow. A fall a boulder plugs already pours out of its painted channel (the
 * stage's decor), so it gets none. Nothing before the atlas loads.
 */
function drawLip(ctx: CanvasRenderingContext2D, w: Waterfall, flow: number) {
  if (w.plug || !w4ArtReady()) return;
  const n = Math.max(1, Math.round(w.width / LIP.span));
  const lw = w.width / n + LIP.pad;
  for (let k = 0; k < n; k++) {
    const cx = w.x + ((k + 0.5) / n) * w.width;
    // (the trickle under the pour, so halfway through they are both solid rock rather than two see-through ones)
    if (flow < 1) drawW4(ctx, 'lipTrickle', cx, w.top + LIP.below, lw, { flip: k % 2 === 1, alpha: Math.min(1, 2 * (1 - flow)) });
    if (flow > 0) drawW4(ctx, 'lipPour', cx, w.top + LIP.below, lw, { flip: k % 2 === 1, alpha: Math.min(1, 2 * flow) });
  }
}

/** the stand-in's water: a see-through sheet with streaks running down it and foam at its foot */
function drawFallWater(ctx: CanvasRenderingContext2D, w: Waterfall, flow: number, t: number) {
  if (flow <= 0.02) return;
  ctx.save();
  const width = w.width * (0.25 + 0.75 * flow);
  const x = w.x + (w.width - width) / 2;
  ctx.globalAlpha = 0.25 + 0.4 * flow; // (see-through: the steps behind the water show)
  const g = ctx.createLinearGradient(x, 0, x + width, 0);
  g.addColorStop(0, '#93c5fd');
  g.addColorStop(0.5, '#e0f2fe');
  g.addColorStop(1, '#7dd3fc');
  ctx.fillStyle = g;
  ctx.fillRect(x, w.top, width, w.bottom - w.top);
  // streaks running down
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 2;
  for (let k = 0; k < 5; k++) {
    const sx = x + ((k + 0.5) / 5) * width;
    const off = ((t * 420 + k * 97) % 160) - 80;
    ctx.beginPath();
    for (let y = w.top + off; y < w.bottom; y += 160) {
      ctx.moveTo(sx, Math.max(w.top, y));
      ctx.lineTo(sx, Math.min(w.bottom, y + 60));
    }
    ctx.stroke();
  }
  // foam at the foot
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  for (let k = 0; k < 6; k++) {
    ctx.beginPath();
    ctx.arc(x + (k / 5) * width, w.bottom - 4 + Math.sin(t * 8 + k) * 3, 8 * flow + 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * a curtain of water in front of him (4-5): the painted set's bodies see-through enough to show him standing behind it, its lip up on
 * the cliff and its white water and mist on the path; the old sheet with rippling edges as the stand-in while the set loads
 */
function drawVeil(ctx: CanvasRenderingContext2D, w: Waterfall, t: number) {
  if (drawFallBodies(ctx, w, 1, t, 0.8)) {
    drawFallLips(ctx, w, 1);
    drawFallFoot(ctx, w, 1, t);
    return;
  }
  const x0 = w.x, x1 = w.x + w.width, top = w.top, bot = w.bottom;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x0, top);
  for (let y = top; y < bot; y += 28) ctx.lineTo(x0 + 5 * Math.sin(y * 0.045 + t * 5), y);
  ctx.lineTo(x0 - 14, bot);
  ctx.lineTo(x1 + 14, bot);
  for (let y = bot; y > top; y -= 28) ctx.lineTo(x1 + 5 * Math.sin(y * 0.045 + t * 5 + 2.1), y);
  ctx.lineTo(x1, top);
  ctx.closePath();
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, 'rgba(147, 197, 253, 0.85)');
  g.addColorStop(0.18, 'rgba(219, 234, 254, 0.62)');
  g.addColorStop(0.5, 'rgba(240, 249, 255, 0.42)');
  g.addColorStop(0.82, 'rgba(219, 234, 254, 0.62)');
  g.addColorStop(1, 'rgba(125, 211, 252, 0.85)');
  ctx.fillStyle = g;
  ctx.fill();
  // streaks pouring down, at different speeds and lengths
  ctx.lineCap = 'round';
  for (let k = 0; k < 9; k++) {
    const sx = x0 + ((k + 0.5) / 9) * w.width;
    const speed = 420 + ((k * 53) % 160);
    const len = 46 + ((k * 31) % 50);
    const period = 150 + ((k * 37) % 70);
    ctx.strokeStyle = k % 3 === 0 ? 'rgba(255, 255, 255, 0.85)' : 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = k % 3 === 0 ? 3.5 : 1.8;
    ctx.beginPath();
    const off = (t * speed + k * 71) % period;
    for (let y = top + off; y < bot - 10; y += period) {
      ctx.moveTo(sx, y);
      ctx.lineTo(sx, Math.min(bot - 10, y + len));
    }
    ctx.stroke();
  }
  // where it lands: a cloud of mist, and spray bouncing up off the stone
  const cx = (x0 + x1) / 2;
  const mist = ctx.createRadialGradient(cx, bot - 10, 10, cx, bot - 10, w.width);
  mist.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
  mist.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = mist;
  ctx.beginPath();
  ctx.ellipse(cx, bot - 12, w.width * 0.95, 46, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
  for (let k = 0; k < 8; k++) {
    const u = (t * 1.6 + k * 0.37) % 1;
    const sx = x0 - 6 + ((k * 0.61) % 1) * (w.width + 12);
    ctx.globalAlpha = 1 - u;
    ctx.beginPath();
    ctx.arc(sx + (k % 2 ? 1 : -1) * u * 18, bot - 6 - Math.sin(u * Math.PI) * 26, 3 + 3 * (1 - u), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** the hollow in the cliff behind a curtain of water (the painted cave, a dark arch until the atlas loads) */
function drawHollow(ctx: CanvasRenderingContext2D, w: Waterfall) {
  const cx = w.x + w.width / 2;
  if (drawW4(ctx, 'cave', cx, w.bottom + 10, w.width + 110)) return;
  ctx.save();
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.ellipse(cx, w.bottom, w.width / 2 + 40, 130, 0, Math.PI, 0);
  ctx.fill();
  ctx.restore();
}

/**
 * where the painted fruit trees' parts sit, as fractions of the painting: the full tree's low orange (the one that drops, drawn at the
 * fruit's place) and its trunk; the picked tree's trunk, so it stands where the full one did
 */
const TREE_ART = { orangeX: 0.803, orangeY: 0.534, trunkFull: 0.43, trunkPicked: 0.37 };
/** how long a peel lies there fading (s), from when the monkey finishes the fruit (it grows back after FRUIT_BACK) */
const PEEL_FADE = 2;

/**
 * A fruit tree: painted with its oranges while its fruit hangs (its low orange is the fruit), with one left high up once that is knocked
 * down. Returns whether it was painted (the hanging fruit is then not drawn again). The stand-in: a trunk, a leafy crown, and the bough
 * its fruit hangs from (the fruit drawn on its own).
 */
function drawFruitTree(ctx: CanvasRenderingContext2D, tree: FruitTree, hanging: boolean): boolean {
  const side = tree.trunk ?? -1;
  if (w4ArtReady()) {
    // (the trunk stands left of the fruit as painted; trunk 1 mirrors it)
    const m = side === 1 ? -1 : 1;
    const h = (tree.ground + 4 - tree.y) / (1 - TREE_ART.orangeY);
    const wFull = h / w4Height('fruitTree4', 1);
    const cx = tree.x - (TREE_ART.orangeX - 0.5) * wFull * m;
    if (hanging) return drawW4(ctx, 'fruitTree4', cx, tree.ground + 4, wFull, { flip: m < 0 });
    const trunkX = cx + (TREE_ART.trunkFull - 0.5) * wFull * m;
    const wPicked = h / w4Height('fruitTree1', 1);
    drawW4(ctx, 'fruitTree1', trunkX - (TREE_ART.trunkPicked - 0.5) * wPicked * m, tree.ground + 4, wPicked, { flip: m < 0 });
    return false;
  }
  const tx = tree.x + 46 * side;
  const top = tree.y - 70;
  ctx.save();
  ctx.lineCap = 'round';
  for (const [ink, grow] of [['#1c140c', 5], ['#5b3a1e', 0]] as const) {
    ctx.strokeStyle = ink;
    ctx.lineWidth = 14 + grow;
    ctx.beginPath();
    ctx.moveTo(tx, tree.ground + 4);
    ctx.quadraticCurveTo(tx + 6, (tree.ground + top) / 2, tx - 4, top);
    ctx.stroke();
    ctx.lineWidth = 6 + grow;
    ctx.beginPath();
    ctx.moveTo(tx, top + 26);
    ctx.quadraticCurveTo(tx - 30 * side, top + 18, tree.x, tree.y - 30);
    ctx.stroke();
  }
  // the crown: overlapping leaf clumps inked round the outside like the painted pieces, darker underneath, lit on top
  const clumps: Array<[number, number, number]> = [[-30, 6, 40], [34, 10, 38], [-6, -14, 46], [40, -18, 34], [-44, -22, 30]];
  ctx.fillStyle = '#1c2b17';
  for (const [dx, dy, r] of clumps) {
    ctx.beginPath();
    ctx.arc(tx + dx, top + dy, r + 3, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const [shade, lift, k] of [['#2f5d27', 0, 1], ['#4d8f33', -8, 0.78], ['#6aa84f', -16, 0.45]] as const) {
    ctx.fillStyle = shade;
    for (const [dx, dy, r] of clumps) {
      ctx.beginPath();
      ctx.arc(tx + dx - (1 - k) * 6, top + dy + lift, r * k, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // the stem the fruit hangs on
  ctx.strokeStyle = '#3f6212';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(tree.x, tree.y - 30);
  ctx.lineTo(tree.x, tree.y - 9);
  ctx.stroke();
  ctx.restore();
  return false;
}

/** the peel a monkey leaves (`age` s after it finished), fading before the fruit grows back; nothing before the atlas loads */
function drawPeel(ctx: CanvasRenderingContext2D, x: number, ground: number, age: number) {
  const a = Math.min(1, (FRUIT_BACK - age) / PEEL_FADE);
  if (a > 0) drawW4(ctx, 'orangeEaten', x, ground + 2, 50, { alpha: a });
}

function drawPool(ctx: CanvasRenderingContext2D, cx: number, pool: Pool, level: number, art?: { b: number; w: number }) {
  const b = art?.b ?? pool.emptyY + 40;
  const w = art?.w ?? 260;
  if (drawW4(ctx, 'poolEmpty', cx, b, w) && drawW4(ctx, 'poolFull', cx, b, w, { alpha: level })) return;
  const y = poolLogY(pool, level) + 14;
  ctx.save();
  ctx.fillStyle = 'rgba(56,189,248,0.45)';
  ctx.fillRect(cx - w / 2 + 20, y, w - 40, Math.max(0, b - 10 - y));
  ctx.restore();
}

/** the log floating on a pool (the painted log, bobbing as it rides up and down on the water; a plain drawn one while the kit loads) */
function drawFloatLog(ctx: CanvasRenderingContext2D, p: Platform, t: number) {
  const { width: w, height: h } = p;
  const x = p.x;
  const bob = Math.sin(t * 2.2 + p.x) * 1.5;
  const y = p.y + bob;
  ctx.save();
  ctx.translate(0, bob);
  const painted = drawLogArt(ctx, p, false);
  ctx.restore();
  if (painted) {
    // the water lapping where it sits: a low strip of the waterfall set's painted white water (no stroked ring)
    drawFallsBit(ctx, 'splash1', x + w / 2, y + h + 6, w * 1.25 + Math.sin(t * 3) * 6, { h: 16 + Math.sin(t * 2.4) * 2, alpha: 0.7 });
    return;
  }
  const r = h / 2;
  ctx.save();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#9a6a3c');
  g.addColorStop(0.5, '#7a4f2a');
  g.addColorStop(1, '#4f321b');
  ctx.fillStyle = g;
  ctx.strokeStyle = '#2e1d0f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2);
  ctx.lineTo(x + r, y + h);
  ctx.arc(x + r, y + r, r, Math.PI / 2, Math.PI * 1.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // the cut end, with its rings
  ctx.fillStyle = '#c89a62';
  ctx.beginPath();
  ctx.ellipse(x + w - r, y + r, r * 0.55, r * 0.9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(46,29,15,0.5)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(x + w - r, y + r, r * 0.28, r * 0.5, 0, 0, Math.PI * 2);
  ctx.stroke();
  // moss, and ripples where it sits in the water
  ctx.fillStyle = '#5f9a3a';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.4, y + 2, w * 0.25, 5, 0, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(224,242,254,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h - 2, w * 0.6 + Math.sin(t * 3) * 4, 5, 0, 0, Math.PI);
  ctx.stroke();
  ctx.restore();
}

/** a boulder that is pushed along a shelf: it turns as it rolls */
function drawBoulder(ctx: CanvasRenderingContext2D, p: Platform) {
  const cx = p.x + p.width / 2;
  const cy = p.y + p.height / 2;
  const turn = (p.x - (p.push?.min ?? 0)) / (p.width / 2);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(turn);
  if (!drawW4(ctx, 'boulderRound', 0, p.height * 0.62, p.width * 1.25)) {
    ctx.fillStyle = '#78716c';
    ctx.strokeStyle = '#292524';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, p.height / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * A chime ON A SOLDIERS' POST (4-4, Chime.post): no frame of its own. Its painting's crossbar and tubes only (the upright, its lashing and
 * brace cut away, CHIME_ARM), the bar's cut end under the post (the post is drawn over it, ropeArt.ts after w4Play's back layer) and out
 * on the side away from the line, just under the post's top. It swings with a gust blowing out along the arm and hangs still against one
 */
/** `cutX`: the upright's right edge in the painting (frame px); `w`: the whole painting's width (as drawChime); `under`: its top this far
 *  over the line (the bar 10 px under the post's top, the post's cleat 38 px over the line, lineArt.ts LINE_FIT) */
export const CHIME_ARM = { cutX: 56, w: 96, under: 45 } as const;
function drawChimeOnPost(ctx: CanvasRenderingContext2D, c: Chime & { post: 1 | -1 }, angle: number): boolean {
  const swing = Math.abs(angle) > 0.12 && Math.sign(angle) === c.post;
  return drawW4Cut(ctx, swing ? 'chimesSwing' : 'chimesStill', CHIME_ARM.cutX, 0, c.x, c.y - CHIME_ARM.under, CHIME_ARM.w, c.post === -1);
}

function drawChime(ctx: CanvasRenderingContext2D, c: Chime, angle: number) {
  if (c.post && drawChimeOnPost(ctx, c as Chime & { post: 1 | -1 }, angle)) return;
  // the swinging painting leans its tubes to the right: mirrored for a gust blowing left, still between gusts
  const swing = Math.abs(angle) > 0.12;
  if (drawW4(ctx, swing ? 'chimesSwing' : 'chimesStill', c.x + 30, c.y, 96, { flip: swing && angle < 0, rot: swing ? angle * 0.15 : angle })) return;
  ctx.save();
  ctx.strokeStyle = '#5b3a1e';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(c.x, c.y);
  ctx.lineTo(c.x, c.y - 120);
  ctx.lineTo(c.x + 56, c.y - 120);
  ctx.stroke();
  for (let k = 0; k < 4; k++) {
    const hx = c.x + 14 + k * 13;
    ctx.save();
    ctx.translate(hx, c.y - 118);
    ctx.rotate(-angle * (0.8 + k * 0.1));
    ctx.strokeStyle = '#4b5320';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 12);
    ctx.stroke();
    ctx.fillStyle = '#a3a33a';
    ctx.fillRect(-3, 12, 7, 26 + k * 5);
    ctx.restore();
  }
  ctx.restore();
}

function drawUpdraft(ctx: CanvasRenderingContext2D, u: Updraft, t: number) {
  // a faint warm glow up the column, and pale wisps of air rising in it, thicker in the middle: each a soft streak (the same soft sprite
  // as the glow, faded on every side, so none reads as a shape), fading in at the bottom and out at the top
  const w = u.x1 - u.x0;
  const span = u.bottom - u.top;
  drawSoftColumn(ctx, u.x0, u.top + 30, w, span - 30, 0.32);
  for (let k = 0; k < 9; k++) {
    const x = u.x0 + w * ((k + 0.5) / 9) + Math.sin(t * 1.7 + k) * 8;
    const y = u.bottom - ((t * 160 + k * 97) % span);
    const a = (0.45 + 0.35 * Math.sin((Math.PI * (k + 0.5)) / 9)) * Math.min(1, (y - u.top) / 80, (u.bottom - y) / 60);
    if (a <= 0) continue;
    drawSoftColumn(ctx, x - 9, y - 40, 18, 80 + (k % 3) * 14, a);
  }
}

/** the fern bridge painting's deck (the walk along its stem): its top in the frame's own px at column `col`, a curve fitted to the
 *  painting (tools/art/frond/opaque.py measures it; frame 408 x 130, w4PropsData.ts frondBridge) */
const FROND_DECK = { top: (col: number) => 135.1 - 0.4456 * col + 0.0010804 * col * col } as const;

/** a frond's drawn span across [left, right] (world px): its root at the spot's edge, the curl that stands there, and the bridge it
 *  unrolls into with the painting's 20 px past each end (drawFrond) */
export function frondSpan(s: PatienceSpot, platforms: readonly Platform[]): [number, number] {
  const d = s.dir ?? 1;
  const edge = d === 1 ? s.x1 + 20 : s.x0 - 20;
  const bridge = s.platformId !== undefined ? platforms.find((q) => q.id === s.platformId) : undefined;
  const curl = 64 + 30; // (the curl's widest painting)
  let a = Math.min(s.x0, edge - curl), b = Math.max(s.x1, edge + curl);
  if (bridge) { a = Math.min(a, bridge.x - 20); b = Math.max(b, bridge.x + bridge.width + 20); }
  return [a, b];
}

function drawFrond(ctx: CanvasRenderingContext2D, s: PatienceSpot, st: PatienceState, platforms: Platform[]) {
  const u = st.done ? 1 : st.level;
  // the four paintings, curled to bridge; the bridge lies across the gap past the spot, the others stand on the spot's edge
  const d = s.dir ?? 1;
  const edge = d === 1 ? s.x1 + 20 : s.x0 - 20;
  const bridge = s.platformId !== undefined ? platforms.find((q) => q.id === s.platformId) : undefined;
  // (the bridge: its painting is arched, its deck (the stem's walk) rising some 43 px mid-span, so drawn whole he walked UNDER the leaves.
  //  It is drawn bent, each column lowered so the deck lies flat on the bridge he walks on, his feet on it end to end: FROND_DECK, Matt's
  //  look at 0.10.14 and the lead's bar 12-17, ENG-43FIX. Baked once and drawn as one image, so no join shows: ENG-FERN)
  if (u >= 1 && bridge) {
    if (drawW4Bent(ctx, 'frondBridge', bridge.x - 20, bridge.width + 40, bridge.y, FROND_DECK.top, d < 0)) return;
  } else if (drawW4(ctx, u < 0.34 ? 'frondCurl' : u < 0.67 ? 'frondUncurl' : 'frondHalf', edge, s.y + 4, 64 + 30 * u, { rot: d * u * 0.6, flip: d < 0 })) return;
  if (d < 0) return; // (the plain-shape stand-in only draws the rightward frond; the atlas is there long before anyone reaches one)
  const x0 = s.x1;
  const len = 160 * u;
  ctx.save();
  ctx.strokeStyle = '#3f7d2a';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0, s.y);
  ctx.lineTo(x0 + len, s.y - 2);
  ctx.stroke();
  // the tight curl still to unroll, at its tip
  const r = 26 * (1 - u) + 6;
  ctx.beginPath();
  for (let a = 0; a < Math.PI * 2 * (2.2 - 1.6 * u); a += 0.2) {
    const rr = r * (1 - a / (Math.PI * 4.4));
    const px = x0 + len + Math.cos(a - Math.PI / 2) * rr;
    const py = s.y - r + Math.sin(a - Math.PI / 2) * rr + r;
    if (a === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  // leaflets along what has unrolled
  ctx.fillStyle = '#65a30d';
  for (let x = x0 + 10; x < x0 + len - 6; x += 16) {
    ctx.beginPath();
    ctx.ellipse(x, s.y - 8, 6, 12, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** how long an opened shrine bud's bloom takes to give way to the shrine's light (s): W4Play.drawOverShrine */
const SHRINE_SETTLE = 0.9;

/**
 * A bud (patience.ts) as painted (budArt.ts): its pad (the leaf he stands on, as high as it has lifted), the stalk under a lifted pad down
 * to where it grew, and the bud on it, cross-fading from closed to open as he waits; the great bud standing over the shrine's way, opening
 * the same way; Meeca's broad leaf beside him, rolled, swapping to open with her note on it. Each sways a little about its foot. In
 * shade, one that has not opened is drawn dimmer: it will not open now. Every piece is painted, the pad too (spec-43p)
 */
export function drawBud(ctx: CanvasRenderingContext2D, s: PatienceSpot, st: PatienceState, shade: boolean, t: number) {
  const u = budOpen(st);
  const y = spotY(s, st);
  const cx = (s.x0 + s.x1) / 2;
  const w = s.x1 - s.x0;
  const look = budLook(s, st);
  const dim = shade && u < 1 ? 0.55 : 1;
  // the stalk under a lifted pad, from where it grew up to the pad's middle
  if (look.stalk && s.y - (y + 12) > 4) drawBudArt(ctx, 'budStalk', cx, s.y + 4, { h: s.y + 4 - (y + 12), alpha: dim });
  // the pad he rides (a bud that lifts), painted: over the stalk, under the bud; his feet on its walk line. In shade it dims WITH its bud,
  // the same amount: one plant in one light (the lead 12-15)
  if (look.at === 'pad') drawBudPad(ctx, cx, y, w + 2 * PAD_OVER, dim);
  // the bud itself: closed, cross-fading to open (budFade), its foot on the pad near its far end, at the stand's far end, or beside it
  const x = look.at === 'pad' ? s.x1 - BUD_IN : look.at === 'far' ? s.x1 : s.x1 + LEAF_BESIDE;
  const rot = Math.sin(t * 1.3 + x * 0.01) * look.sway;
  const f = budFade(look.fade, look.blend);
  if (f.closed > 0) drawBudArt(ctx, look.closed, x, y + 2, { rot, alpha: f.closed * dim });
  if (f.open > 0) drawBudArt(ctx, look.open, x, y + 2, { rot, alpha: f.open * dim });
}

/** is a knot drawn as the code ring (a vine's or a rope's knot), not as part of a painted net bundle (a net's knot)? */
export const knotRing = (k: Pick<DotKnot, 'releases'>): boolean => k.releases.kind !== 'net';

/** the glowing mark of a place he waits at (a knot's spot, a slit's hold place: ENG-SLITCUE): a soft glow at his feet with Dot's little
 *  landing mark in it, and a ring round it that fills as he keeps still (`lit`, 0..1); `mark` its brightness (0 = gone). `rim`: the
 *  place's own half-width, where its rim is drawn (w4Kit.ts SPOT_MARK: his middle inside the rim is on it); `glow`: the soft glow's */
export function drawSpotMark(ctx: CanvasRenderingContext2D, cx: number, gy: number, rim: number, mark: number, lit: number, t: number, glow = spotGlow(rim)) {
  ctx.save();
  const pulse = 0.75 + 0.25 * Math.sin(t * 3.2);
  ctx.globalAlpha = mark;
  const rx = glow;
  const g = ctx.createRadialGradient(cx, gy, 2, cx, gy, rx);
  g.addColorStop(0, `rgba(190, 255, 220, ${0.7 * pulse + 0.25 * lit})`);
  g.addColorStop(0.6, `rgba(110, 231, 183, ${0.38 * pulse + 0.2 * lit})`);
  g.addColorStop(1, 'rgba(110, 231, 183, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(cx, gy, rx, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  // the landing mark: three little strokes, like a hummingbird's footprint
  ctx.strokeStyle = `rgba(236, 253, 245, ${0.7 + 0.3 * lit})`;
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  for (const a of [-0.55, 0, 0.55]) {
    ctx.beginPath();
    ctx.moveTo(cx, gy + 3);
    ctx.lineTo(cx + Math.sin(a) * 11, gy + 3 - Math.cos(a) * 7);
    ctx.stroke();
  }
  // its rim, faint, so the spot reads as a place to stand; and how long he has kept still: the ring fills, and stays full while she
  // is up there
  ctx.strokeStyle = `rgba(167, 243, 208, ${0.35 + 0.2 * pulse})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(cx, gy, rim, 10, 0, 0, Math.PI * 2);
  ctx.stroke();
  if (lit > 0) {
    ctx.strokeStyle = 'rgba(236, 253, 245, 0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(cx, gy, rim, 10, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * lit);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

/** a knot, its spot's mark and Dot at it (exported for its draw test) */
export function drawKnot(ctx: CanvasRenderingContext2D, k: DotKnot, st: KnotState & { freedAt?: number }, t: number, T: KnotTimes, waiting = false, him?: HimAt) {
  ctx.save();
  // the spot he waits on: a soft glow on the ground with Dot's little landing mark in it, and a ring round it that fills as he keeps still
  const mark = knotMark(st, st.freedAt === undefined ? 0 : t - st.freedAt);
  if (mark > 0 && k.snag && (st.phase === 'caught' || st.phase === 'free')) {
    // (caught, DotKnot.snag: the place is beside her now, so the mark is there, its ring filling as he keeps still: ENG-WAITHELP)
    const b = besidePlace(k);
    drawSpotMark(ctx, b.x, b.feet - 2, 28, mark, st.phase === 'caught' ? Math.min(1, st.t / T.free) : 1, t, 34);
    ctx.lineCap = 'round';
  } else if (mark > 0) {
    drawSpotMark(ctx, knotSpotX(k), k.ground - 2, (k.x1 - k.x0) / 2, mark, st.phase === 'tied' ? Math.min(1, st.t / T.ask) : 1, t);
    // (its knot ring is stroked with the mark's round ends, as before the mark had its own function)
    ctx.lineCap = 'round';
  }
  // (a knot that frees a net is the painted bundle's own knot, netArt.ts: no code ring is drawn there, the lead 12-15)
  if (st.phase !== 'free' && knotRing(k)) {
    // the knot: it shakes while she picks at it, and comes loose a strand at a time
    const shake = st.phase === 'picking' ? Math.sin(t * 40) * 2.5 : 0;
    const left = st.phase === 'picking' ? 1 - 0.5 * Math.min(1, st.t / T.pick) : 1;
    ctx.strokeStyle = '#7c4a1e';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(k.x + shake, k.y, 10, 0, Math.PI * 2 * left);
    ctx.stroke();
    if (st.phase === 'picking') {
      // bits of fibre flicking off: painted chips, tinted the vine's brown, tumbling down
      for (let i = 0; i < 3; i++) {
        const u = (st.t * 2.4 + i / 3) % 1;
        const a = i * 2.1 + 0.6;
        drawGritBit(ctx, 0.11 + i * 0.29, k.x + Math.cos(a) * (15 + u * 20), k.y + Math.sin(a) * 8 + u * 28, 7, u * 9 + i, 1 - u, '#b07a3a');
      }
    }
  }
  // Dot: out by his head while he waits (or waiting at the spot for him: `waiting`, ENG-WAITHELP), flying up to the knot, then pecking it loose
  const d = dotAtKnot(k, st, t, T, waiting, him);
  if (d) {
    if (st.phase === 'flying') {
      // a faint trail behind her, so the flight reads
      const back = dotAtKnot(k, { phase: 'flying', t: Math.max(0, st.t - 0.12) }, t, T, waiting, him);
      if (back) {
        // (soft glows along her path, fading behind her: no drawn line)
        const pic = glowPic('#a7f3d0', 'fly');
        for (let i = 1; i <= 4; i++) {
          const f = i / 4;
          ctx.globalAlpha = 0.45 * (1 - f * 0.8);
          const px = d.x + (back.x - d.x) * f, py = d.y + (back.y - d.y) * f;
          ctx.drawImage(pic, px - 8, py - 8, 16, 16);
        }
        ctx.globalAlpha = 1;
      }
    }
    // caught (DotKnot.snag): her painted tangled frames (netArt.ts), at her flying scale
    if (d.caught) drawTangledDot(ctx, d.x, d.y, 0.6, d.face, t);
    else if (!drawDotFrame(ctx, flyFrame(t), d.x, d.y, 0.6, d.face, d.pecking ? 0.25 : 0)) {
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.arc(d.x, d.y, 11, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** a slit torn in a net (w4Net.ts): its two painted patches cross-faded as he holds it open (netArt.ts drawSlitPatch); Dot at it is
 *  drawn in FRONT of him (drawSlitDot, from drawFront: the lead 12-15, she showed behind his head) */
export function drawSlit(ctx: CanvasRenderingContext2D, s: Slit, st: SlitState & { doneAt?: number }, t: number, T: SlitTimes) {
  const since = st.doneAt === undefined ? 0 : t - st.doneAt;
  drawSlitPatch(ctx, s.x, s.y, slitOpen(st, T, since));
  // (ENG-SLITCUE) its hold place: the knot spot's own glowing mark (drawSpotMark), lit while it is shut, its ring filling as he holds it
  // open, fading once she is through (w4Net.ts slitMark). Easy's wider place, a wider mark
  const mark = slitMark(st, since);
  if (mark > 0) drawSpotMark(ctx, (s.x0 + s.x1) / 2, s.feet - 2, (s.x1 - s.x0) / 2 + T.wider, mark, st.phase === 'shut' ? Math.min(1, st.t / T.hold) : 1, t);
}

/** Dot waiting at a slit's near edge for him (`waiting`: he is on its net while it is shut), in its open middle as he holds it, and
 *  slipping through it (w4Net.ts dotAtSlit), drawn over Pokey */
export function drawSlitDot(ctx: CanvasRenderingContext2D, s: Slit, st: SlitState, t: number, T: SlitTimes, waiting = false) {
  const d = dotAtSlit(s, st, t, T, waiting);
  if (!d) return;
  ctx.save();
  ctx.globalAlpha = d.alpha;
  drawDotFrame(ctx, flyFrame(t), d.x, d.y, 0.6, d.face ?? (s.side === -1 ? 1 : -1), 0);
  ctx.restore();
}


/** a frond's spot (ENG-WAITHELP): the knot spot's own glowing mark (drawSpotMark), its ring filling as he waits there, fading once it has
 *  unrolled (as a freed knot's: knotMark); not while a grown spot shades it (waiting there does nothing then) */
export function drawFrondSpot(ctx: CanvasRenderingContext2D, s: PatienceSpot, st: PatienceState, t: number, sinceDone: number, shaded: boolean) {
  if (shaded && !st.done) return;
  const mark = st.done ? Math.max(0, 1 - sinceDone / KNOT_MARK_FADE) : 1;
  if (mark > 0) drawSpotMark(ctx, (s.x0 + s.x1) / 2, s.y - 2, (s.x1 - s.x0) / 2, mark, st.done ? 1 : Math.min(1, st.level), t);
}

/** (ENG-W4MID) how long she takes to move from over a frond's mark to beside him once he stands on it (s; as a knot's ask on Normal) */
const DOT_HELP_EASE = 0.6;
/** where Dot is at a frond's spot: waiting just over its mark for him (w4Kit.ts dotWaitAt), and once he is on it (`him`), beside him at
 *  his shoulders, never over him (dotBeside), `u` of the way there (0..1); facing the way it unrolls */
export function frondDotAt(s: PatienceSpot, him?: HimAt, u = 1): { x: number; y: number } {
  const w = dotWaitAt((s.x0 + s.x1) / 2, s.y, s.dir ?? 1);
  if (!him) return w;
  const b = dotBeside(him.x, him.feet, s.dir ?? 1);
  return { x: w.x + (b.x - w.x) * u, y: w.y + (b.y - w.y) * u };
}
/** Dot waiting for him at a frond's spot (frondDotAt), facing the way it unrolls */
export function drawFrondDot(ctx: CanvasRenderingContext2D, s: PatienceSpot, t: number, him?: HimAt, u = 1) {
  const d = frondDotAt(s, him, u);
  drawDotFrame(ctx, flyFrame(t), d.x, d.y + Math.sin(t * 6) * 3, 0.6, s.dir ?? 1, 0);
}

/** a vine hanging down the cliff (4-8): tied up in a coil under its knot until Dot frees it, then it drops to the ground (v.bottomY moves) */
function drawCliffVine(ctx: CanvasRenderingContext2D, v: Vine, t: number) {
  ctx.save();
  ctx.lineCap = 'round';
  const sway = (y: number) => Math.sin(t * 1.2 + y * 0.012 + v.x * 0.01) * Math.min(6, (y - v.topY) * 0.03);
  for (const [ink, w] of [['#1a2e05', 9], ['#4d7c0f', 5]] as const) {
    ctx.strokeStyle = ink;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(v.x, v.topY);
    for (let y = v.topY; y <= v.bottomY; y += 14) ctx.lineTo(v.x + sway(y), y);
    ctx.stroke();
  }
  // leaves along it
  ctx.fillStyle = '#65a30d';
  ctx.strokeStyle = '#1a2e05';
  ctx.lineWidth = 1.5;
  for (let y = v.topY + 30, k = 0; y < v.bottomY - 10; y += 46, k++) {
    const s = k % 2 ? 1 : -1;
    ctx.beginPath();
    ctx.ellipse(v.x + sway(y) + s * 9, y, 9, 4.5, s * 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  if (v.bottomY - v.topY < 60) {
    // rolled up in a bundle under the knot
    ctx.fillStyle = '#4d7c0f';
    ctx.strokeStyle = '#1a2e05';
    ctx.lineWidth = 3;
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.ellipse(v.x, v.topY + 22 + k * 7, 18 - k * 2, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
}

/**
 * a plugged fall's water (4-8): the spout high on the cliff it pours from, and once the boulder sits under it, the water landing on the
 * boulder's top and running off back along the shelf instead of down the gap
 */
function drawSpout(ctx: CanvasRenderingContext2D, b: Platform, w: Waterfall, flow: number, t: number) {
  const sx = w.x + 40;
  drawW4(ctx, 'channelFall', sx, w.top + 40, 150, { flip: true });
  const off = 1 - flow;
  if (off < 0.05) return;
  const top = b.y;
  // the water from the spout onto the boulder, painted: a narrow stream of the waterfall set's falling water, its white water on the
  // boulder's top, and the run-off spreading away left along the shelf (a low strip of the set's white water, flowing)
  const box = { x: sx - 18, width: 36, top: w.top + 20, bottom: top + 6 };
  drawFallBodies(ctx, box, off, t, off);
  ctx.save();
  ctx.globalAlpha = off;
  drawFallFoot(ctx, { x: sx - 14, width: 28, top: box.top, bottom: top - 4 }, off, t);
  const y = b.y + b.height + 6;
  for (let k = 0; k < 3; k++) {
    const cx = b.x - 40 - k * 68 - ((t * 30) % 68);
    drawFallsBit(ctx, k % 2 ? 'splash2' : 'splash1', cx, y, 92, { h: 22, alpha: 0.75 * Math.min(1, (cx - (b.x - 240)) / 60), flip: k % 2 === 1 });
  }
  ctx.restore();
}

function drawFruit(ctx: CanvasRenderingContext2D, x: number, y: number) {
  // (the painted orange, its middle at (x, y), the size of the ones in the painted tree)
  if (drawW4(ctx, 'orange', x, y + 14, 32)) return;
  ctx.save();
  ctx.fillStyle = '#f97316';
  ctx.strokeStyle = '#7c2d12';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/**
 * the painted pose for what a monkey is doing. A collared one (4-8's: the General's) wears its painted 4-8 pose where there is one
 * (keepArt.ts): staring at him in the open it bristles, knocked over it sits dazed once its roll stops, and a horn lookout holding its horn
 * sits with it, blows it and fumbles it; everything else is World 4's pose with the painted collar drawn on at its neck
 */
export function monkeyPose(m: Capuchin, s: CapState): W4Piece | KeepPose {
  if (m.collar) {
    if (s.mode === 'stare') return 'mkBristle';
    if (s.mode === 'blown' && !m.blowOff && s.t >= CAP.tumble) return 'mkDazed';
    if (m.horn && s.mode === 'fumble') return 'mkFumble';
    if (m.horn && !s.fumbled && s.mode === 'screech') return 'mkHornblow';
    if (m.horn && !s.fumbled && s.mode === 'sit') return 'mkHornsit';
  }
  switch (s.mode) {
    case 'flee': return s.carrying ? 'capRunPetal' : 'capWalk';
    case 'tease': return s.carrying ? 'capHoldPetal' : 'capFists';
    case 'dropped': case 'blown': case 'fumble': return 'capStartled';
    case 'stare': return 'capWorried';
    case 'screech': return 'capScreech';
    case 'lured': return 'capWalk';
    case 'eat': return 'capEat';
    case 'pace': return 'capGuard';
    default: return m.job === 'lookout' ? 'capPoint' : 'capSitBranch';
  }
}

/** how a monkey is drawn this frame: its painted pose, where its feet's middle is (x, y), its width, its turn about its middle (rad),
 *  its fade, mirrored. drawMonkey draws exactly this; the tests read it (guardRow.test.ts: a knocked-over guard never leaves its ledge).
 *  Not for a 4-9 guard blown clean off (drawBlownOff) */
export function monkeyDrawn(m: Capuchin, s: CapState, t: number): { pose: W4Piece | KeepPose; x: number; y: number; w: number; rot: number; alpha: number; flip: boolean } {
  if (s.mode === 'blown' && s.t < CAP.tumble) {
    // knocked over: one roll the wind's way along its ledge (tumbleX moves it), then it lies dazed where it stopped
    const dir = s.fell ?? 1, u = Math.min(1, s.t / CAP.tumble);
    return { pose: 'capStartled', x: s.x, y: s.y, w: 64, rot: u < 1 ? dir * u * Math.PI * 2 : 0, alpha: 1, flip: dir < 0 };
  }
  const moving = s.mode === 'flee' || s.mode === 'lured' || s.mode === 'pace';
  const left = m.job === 'guard' ? s.dir < 0 : s.mode === 'flee' ? (m.path?.[s.post]?.x ?? s.x) < s.x : s.mode === 'lured' ? (s.fruit?.x ?? s.x) < s.x
    : m.horn ? (looking(m, t, s) && !s.fumbled ? -lookAway(m, s) : lookAway(m, s)) < 0 : false;
  const bob = moving ? Math.abs(Math.sin(t * 14)) * 3 : 0;
  const pose = monkeyPose(m, s);
  if (s.mode === 'blown') {
    // (its roll over: it lies where it stopped, facing the way it rolled)
    const dir = s.fell ?? 1;
    return { pose, x: s.x, y: s.y, w: isKeepPose(pose) ? keepPoseSize(pose).w : 64, rot: 0, alpha: 1, flip: dir < 0 };
  }
  return { pose, x: s.x, y: s.y - bob, w: isKeepPose(pose) ? keepPoseSize(pose).w : 70, rot: 0, alpha: 1, flip: left };
}

/** a staring monkey's '?' over its head (its bottom at y) */
function drawStareMark(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.fillStyle = '#fbbf24';
  ctx.font = `bold 20px ${FONT_UI}`;
  ctx.fillText('?', x - 5, y);
  ctx.restore();
}

/** a knocked-over guard lying dazed (after its roll): three little sparks circling over its head (a small code-drawn touch) */
function drawDazed(ctx: CanvasRenderingContext2D, x: number, top: number, t: number) {
  ctx.save();
  ctx.fillStyle = '#fde68a';
  for (let k = 0; k < 3; k++) {
    const a = t * 4 + (k * Math.PI * 2) / 3;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * 16, top - 6 + Math.sin(a) * 5, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawMonkey(ctx: CanvasRenderingContext2D, m: Capuchin, s: CapState, t: number) {
  if (s.mode === 'blown' && m.blowOff) {
    drawBlownOff(ctx, m, s);
    return;
  }
  const d = monkeyDrawn(m, s, t);
  const dazed = s.mode === 'blown' && s.t >= CAP.tumble;
  if (isKeepPose(d.pose)) {
    // (4-8's painted pose, the collar and any horn painted on: keepArt.ts; preloaded with the stage, stagePreload.ts 'w4-48')
    drawKeepPose(ctx, d.pose, d.x, d.y, d.flip);
    const h = keepPoseSize(d.pose).h;
    if (s.mode === 'stare') drawStareMark(ctx, d.x, d.y - h - 6);
    if (dazed) drawDazed(ctx, d.x, d.y - h + 10, t);
    return;
  }
  if (w4ArtReady()) {
    const h = w4Height(d.pose, d.w);
    if (d.rot) {
      // (the roll turns it about its middle, so it rolls along the ledge rather than swinging from its feet)
      ctx.save();
      ctx.translate(d.x, d.y - h / 2);
      ctx.rotate(d.rot);
      drawW4(ctx, d.pose, 0, h / 2, d.w, { flip: d.flip });
      if (m.collar) drawCollar(ctx, d.pose, 0, h / 2, d.w, h, d.flip);
      ctx.restore();
    } else {
      drawW4(ctx, d.pose, d.x, d.y, d.w, { flip: d.flip });
      // (the General's collar, at the pose's neck: collarArt.ts; the horn lookout's horn hangs from it until it is fumbled)
      if (m.collar) drawCollar(ctx, d.pose, d.x, d.y, d.w, h, d.flip);
      if (m.horn && !s.fumbled) drawHeldHorn(ctx, d.pose, d.x, d.y, d.w, h, d.flip);
    }
    if (s.mode === 'stare') drawStareMark(ctx, s.x, s.y - 76);
    if (dazed) drawDazed(ctx, d.x, d.y - h, t);
    return;
  }
  const bob = s.y - d.y;
  ctx.save();
  ctx.translate(d.x, d.y + bob);
  if (d.rot) {
    ctx.translate(0, -20);
    ctx.rotate(d.rot);
    ctx.translate(0, 20);
  }
  // tail, body, cream face under a dark cap
  ctx.strokeStyle = '#3b2416';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-10, -14);
  ctx.quadraticCurveTo(-30, -20, -24, -40 + Math.sin(t * 3) * 4);
  ctx.stroke();
  ctx.fillStyle = '#3b2416';
  ctx.beginPath();
  ctx.ellipse(0, -16 - bob, 14, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f5e6c8';
  ctx.beginPath();
  ctx.arc(6, -38 - bob, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3b2416';
  ctx.beginPath();
  ctx.arc(6, -44 - bob, 8, Math.PI, 0);
  ctx.fill();
  // what it is up to
  if (s.carrying) {
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.arc(16, -34 - bob, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (s.mode === 'stare' || s.mode === 'screech') {
    ctx.fillStyle = s.mode === 'screech' ? '#ef4444' : '#fbbf24';
    ctx.font = `bold 18px ${FONT_UI}`;
    ctx.fillText(s.mode === 'screech' ? '!!' : '?', 0, -60);
  }
  if (m.job === 'guard' && s.mode === 'pace') {
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-10, -26);
    ctx.lineTo(10, -8);
    ctx.stroke();
  }
  ctx.restore();
  if (dazed) drawDazed(ctx, d.x, d.y - 56, t);
}

function drawMist(ctx: CanvasRenderingContext2D, pl: Platform, a: number, t: number) {
  if (a <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = a;
  // feathered puffs, thick in the middle so the ledge is still hidden (two layers), soft at the rim
  const pic = softPuff('226,232,240');
  for (let layer = 0; layer < 2; layer++) {
    for (let k = 0; k < 5; k++) {
      const x = pl.x + (k / 4) * pl.width + Math.sin(t * 0.6 + k + layer) * 10;
      const rx = pl.width / 3 + 40, ry = 52;
      ctx.drawImage(pic, x - rx, pl.y - 6 - ry, rx * 2, ry * 2);
    }
  }
  ctx.restore();
}

/** a soft round puff of mist ('r,g,b'), painted once: opaque in the middle, feathered to nothing at its rim */
const puffs = new Map<string, HTMLCanvasElement>();
function softPuff(rgb: string): HTMLCanvasElement {
  let cv = puffs.get(rgb);
  if (cv) return cv;
  const N = 128;
  cv = document.createElement('canvas');
  cv.width = N;
  cv.height = N;
  const c = cv.getContext('2d')!;
  const g = c.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2);
  g.addColorStop(0, `rgba(${rgb},1)`);
  g.addColorStop(0.4, `rgba(${rgb},0.8)`);
  g.addColorStop(0.75, `rgba(${rgb},0.25)`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = g;
  c.fillRect(0, 0, N, N);
  puffs.set(rgb, cv);
  return cv;
}

/** a billow (drawBank): as soft-rimmed as a puff but flat across its middle, so a column of them, each reaching a different way, reads as one
 *  bank with a bumpy edge rather than a string of bright beads */
const flats = new Map<string, HTMLCanvasElement>();
function flatPuff(rgb: string): HTMLCanvasElement {
  let cv = flats.get(rgb);
  if (cv) return cv;
  const N = 128;
  cv = document.createElement('canvas');
  cv.width = N;
  cv.height = N;
  const c = cv.getContext('2d')!;
  const g = c.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2);
  g.addColorStop(0, `rgba(${rgb},0.85)`);
  g.addColorStop(0.55, `rgba(${rgb},0.8)`);
  g.addColorStop(0.85, `rgba(${rgb},0.3)`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = g;
  c.fillRect(0, 0, N, N);
  flats.set(rgb, cv);
  return cv;
}

/**
 * The drifting puffs of a mist bank, baked once (drawBank): a field 680 x 256 px that repeats both ways. Four rows 64 px apart, light and
 * shadowed in turn, each of feathered 300 x 92 puffs every 170 px, each row set over by 53 px from the last, the puffs past its edges
 * wrapped round so it joins itself without a seam. Drawn at PUFF_SCALE px a world px, as sharp as a phone shows it.
 */
const PUFF_SCALE = 2;
let field: { cv: HTMLCanvasElement; w: number; h: number; scale: number } | undefined;
function puffField(): { cv: HTMLCanvasElement; w: number; h: number; scale: number } {
  if (field) return field;
  const w = 680, h = 256, k = PUFF_SCALE;
  const cv = document.createElement('canvas');
  cv.width = w * k;
  cv.height = h * k;
  const c = cv.getContext('2d')!;
  for (let r = 0; r < h / PUFF_ROW; r++) {
    const pic = softPuff(r % 2 ? '248,250,252' : '203,213,225');
    const cy = r * PUFF_ROW;
    for (let i = 0; i < w / 170; i++) {
      const cx = i * 170 + ((r * 53) % 170);
      for (const dy of [-h, 0, h]) for (const dx of [-w, 0, w]) c.drawImage(pic, (cx + dx - 150) * k, (cy + dy - 46) * k, 300 * k, 92 * k);
    }
  }
  field = { cv, w, h, scale: k };
  return field;
}

/** a billow for the thin rows (drawBank): soft-rimmed blobs of different sizes run together, so its outline is lumpy, never a circle */
const lumps = new Map<string, HTMLCanvasElement>();
function lumpyPuff(rgb: string): HTMLCanvasElement {
  let cv = lumps.get(rgb);
  if (cv) return cv;
  const N = 128;
  cv = document.createElement('canvas');
  cv.width = N;
  cv.height = N;
  const c = cv.getContext('2d')!;
  const blob = flatPuff(rgb);
  c.globalAlpha = 0.6;
  for (let i = 0; i < 6; i++) {
    const ang = i * 2.4 + 0.7, d = 8 + 18 * hash01(i * 4.1 + 0.5), r = 26 + 14 * hash01(i * 2.3 + 1.7);
    const x = N / 2 + Math.cos(ang) * d, y = N / 2 + Math.sin(ang) * d * 0.8;
    c.drawImage(blob, x - r, y - r, 2 * r, 2 * r);
  }
  lumps.set(rgb, cv);
  return cv;
}

/** the soft end of a mist band (drawBank): a strip of the bank's colour from nothing to full across (`down`: from full to nothing), eased,
 *  painted once and stretched over each slab of rows */
const ramps: Array<HTMLCanvasElement | undefined> = [];
function mistRamp(down: boolean): HTMLCanvasElement {
  const had = ramps[down ? 1 : 0];
  if (had) return had;
  const W = 64;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = 2;
  const c = cv.getContext('2d')!;
  for (let k = 0; k < W; k++) {
    // (full a little before its end, so a hidden ledge at the end of the ramp is already in the thick)
    const q = Math.min(1, (k + 0.5) / (W * 0.85));
    const u = q * q * (3 - 2 * q);
    c.fillStyle = `rgba(223,231,238,${(down ? Math.min(1, ((W - k - 0.5) / (W * 0.85))) ** 2 * (3 - 2 * Math.min(1, (W - k - 0.5) / (W * 0.85))) : u).toFixed(3)})`;
    c.fillRect(k, 0, 1, 2);
  }
  ramps[down ? 1 : 0] = cv;
  return cv;
}

/**
 * 4-7: what lies under the ledges is a drop, not a floor. Over the backdrop (whose painted rocks, pools and feather read as ground a
 * tester tried to stand on), from a little under the ledge he last stood on down to the bottom of the view: thick mist that deepens
 * to a blue-grey dark, with soft banks drifting along its top so it is no flat line. Drawn in screen space, before the ledges, so every
 * ledge (and Pokey) stands out in front of it. `lip`: the screen height of that ledge.
 */
export function drawAbyss(ctx: CanvasRenderingContext2D, vw: number, vh: number, lip: number, t: number) {
  const top = lip + 26;
  if (top >= vh) return;
  ctx.save();
  const g = ctx.createLinearGradient(0, top, 0, Math.max(top + 400, vh));
  g.addColorStop(0, 'rgba(222,231,238,0)');
  g.addColorStop(0.3, 'rgba(214,225,234,0.82)');
  g.addColorStop(0.6, 'rgba(170,188,204,0.93)');
  g.addColorStop(1, 'rgba(96,114,136,0.97)');
  ctx.fillStyle = g;
  ctx.fillRect(0, top, vw, Math.max(400, vh - top));
  const pic = softPuff('236,242,247');
  ctx.globalAlpha = 0.55;
  for (let k = 0; k < 7; k++) {
    const w = vw * 0.5;
    const x = ((((k * 0.37 + t * 0.012 * (1 + (k % 3) * 0.3)) % 1.3) + 1.3) % 1.3) * (vw + w) - w;
    ctx.drawImage(pic, x, top + 40 + (k % 3) * 34 - 60, w, 120);
  }
  ctx.restore();
}

/**
 * 4-7: in the air, a soft shadow on the ledge under him (if there is one before the mist), darker as he comes down to it, so he can
 * see where a glide is taking him. (x, feet) is Pokey, `ledge` the top of what is under him.
 */
export function drawLandingShadow(ctx: CanvasRenderingContext2D, x: number, feet: number, ledgeY: number) {
  const h = ledgeY - feet;
  if (h < 30) return;
  const u = Math.max(0, 1 - h / 700);
  drawSoftShadow(ctx, x, ledgeY + 2, 44 + 44 * u, 12 + 9 * u, 0.3 + 0.55 * u);
}

/**
 * 4-9: a guard blown off its ledge. It is flung up and over the way the gust blows and drops out of sight below the ledge, then, just
 * before it is back on its feet, it hauls itself up over the edge at its post.
 */
function drawBlownOff(ctx: CanvasRenderingContext2D, m: Capuchin, s: CapState) {
  const back = m.blowOff ?? 0;
  const dir = s.fell ?? 1;
  const climb = 0.7;
  if (s.t < 1.1) {
    const k = s.t;
    const x = s.x + dir * 230 * k;
    const y = s.y - 200 * k + 380 * k * k;
    const a = Math.max(0, Math.min(1, (1.1 - k) / 0.35));
    if (drawW4(ctx, 'capStartled', x, y, 64, { rot: dir * k * 9, alpha: a, flip: dir < 0 })) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(x, y - 20);
    ctx.rotate(dir * k * 9);
    ctx.fillStyle = '#3b2416';
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f5e6c8';
    ctx.beginPath();
    ctx.arc(6, -18, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  if (s.t < back - climb) return;
  // hauling itself up over the edge of the ledge, at its post
  const u = Math.min(1, (s.t - (back - climb)) / climb);
  const y = m.y + 46 * (1 - u);
  if (drawW4(ctx, 'capHang', m.x, y + 10, 62, { alpha: Math.min(1, u * 2.5) })) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, u * 2.5);
  ctx.fillStyle = '#3b2416';
  ctx.beginPath();
  ctx.ellipse(m.x, y - 16, 14, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f5e6c8';
  ctx.beginPath();
  ctx.arc(m.x + 6, y - 36, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * 4-9: the Sovereign passing high overhead: she glides across the top of the view (her painted glide frame, small with the height;
 * a dark silhouette until her atlas has loaded), and her shadow sweeps along the ledge he stands on, under her
 */
function drawSovereignPass(ctx: CanvasRenderingContext2D, view: { x0: number; x1: number; y0?: number; y1?: number }, o: Omen, u: number) {
  const span = view.x1 - view.x0;
  const x = view.x0 - 220 + (span + 440) * u;
  const y0 = view.y0 ?? o.y - 400, y1 = view.y1 ?? o.y + 100;
  // (below the stage card and the hearts; held upright, below Dot's line at the top of the screen too)
  const tall = y1 - y0 > span;
  const y = y0 + (tall ? (y1 - y0) * 0.4 : Math.max(130, (y1 - y0) * 0.3)) + Math.sin(u * Math.PI) * 16;
  const fade = Math.min(1, Math.sin(Math.PI * u) * 2.5);
  if (fade <= 0.01) return;
  // her shadow on the ledge: a long soft dark shape racing ahead of where he stands (the soft shadow sprite: no hard oval edge)
  drawSoftShadow(ctx, x, o.y - 3, 380, 56, 0.6 * fade);
  drawSoftShadow(ctx, x, o.y - 3, 250, 34, 0.75 * fade);
  // her, gliding
  const size = Math.max(0.42, Math.min(0.6, span / 1500));
  ctx.save();
  ctx.globalAlpha = 0.92 * fade;
  ctx.translate(x, y);
  ctx.scale(size, size);
  const ok = sovereignSprite.still(ctx, 'glide');
  ctx.restore();
  if (ok) return;
  ctx.save();
  ctx.globalAlpha = 0.8 * fade;
  ctx.fillStyle = '#1c1917';
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.ellipse(0, 0, 40, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(40, -4, 12, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-14, -4);
  ctx.quadraticCurveTo(-40, -50, -110, -60);
  ctx.quadraticCurveTo(-60, -20, -26, 4);
  ctx.moveTo(14, -4);
  ctx.quadraticCurveTo(30, -50, 90, -66);
  ctx.quadraticCurveTo(50, -22, 20, 4);
  ctx.fill();
  ctx.restore();
}

/** 4-9: one of the Sovereign's feathers (the painted feather, bossFx.ts), drifting down from high above him, rocking as it falls, and
 *  lying on the ledge a while */
function drawFeather(ctx: CanvasRenderingContext2D, o: Omen, since: number) {
  const u = Math.min(1, since / OMEN.feather);
  const fall = 520;
  const y = o.y - 14 - fall * (1 - u);
  const x = o.x + 120 + Math.sin(since * 1.7) * 46 * (1 - u) - 60 * u;
  const rot = u < 1 ? Math.sin(since * 1.7 + 0.6) * 0.7 : 1.45;
  const a = since > OMEN.feather + OMEN.rest - 1 ? Math.max(0, OMEN.feather + OMEN.rest - since) : 1;
  drawFx(ctx, 'feather', x, y, 30, { rot, alpha: a, ay: 0.5 });
}


/** a horn rock lives this long (s): its warning, its fall from HORN.top, its shatter, and a little after */
const HORN_ROCK_LIFE = 4;

/** the way the horn lookout looks AWAY from its stretch (to the gorge): +1 right, -1 left */
export function lookAway(m: Capuchin, s: CapState): 1 | -1 {
  return ((m.x0 ?? s.x) + (m.x1 ?? s.x)) / 2 < s.x ? 1 : -1;
}

/**
 * The rock a horn lookout calls down at game time `at` on a sloth at px moving at vx: aimed where he is heading (his speed over its warning
 * and fall, at most HORN.lead ahead), kept inside its stretch, and never inside a fall he could hide in (moved out past its edge, the way
 * he came from). One cycle: its shadow (`horn.warn`) starts now (cycle position = the warning's start, rockfall.ts rockAt's own clock).
 */
export function hornRock(m: Capuchin, px: number, vx: number, at: number, falls: readonly Waterfall[]): RockDrop & { at: number } {
  const c = m.horn!;
  const land = c.ground, top = land - HORN.top, fallT = (land - top) / ROCK.speed;
  let x = px + Math.max(-HORN.lead, Math.min(HORN.lead, vx * (c.warn + fallT)));
  x = Math.max(m.x0 ?? x, Math.min(m.x1 ?? x, x));
  for (const w of falls) {
    if (!w.veil) continue;
    const pad = ROCK.radius + 6;
    if (x > w.x - pad && x < w.x + w.width + pad) x = px <= w.x + w.width / 2 ? w.x - pad : w.x + w.width + pad;
  }
  const every = 1e6;
  const warnAt = every - c.warn - fallT - ROCK.shatter;
  return { x, top, land, every, warn: c.warn, offset: warnAt - at, at };
}

/** the horn on its collar cord (the painted horn, keepArt.ts), at the pose's neck: only on a World 4 pose (a horn lookout lured off its post
 *  by a fruit); its painted 4-8 poses hold the horn themselves */
function drawHeldHorn(ctx: CanvasRenderingContext2D, pose: W4Piece, x: number, bottom: number, w: number, h: number, flip: boolean) {
  const a = COLLAR_AT[pose];
  if (!a) return;
  const m = flip ? -1 : 1;
  const cx = x + (a.x - 0.5) * w * m + 10 * m, cy = bottom - h + a.y * h + 8;
  drawHorn(ctx, cx, cy, w * 0.32, 0.5 * m, m);
}

/** the painted horn (keepArt.ts) `len` long, its middle at (x, y), turned `rot`, its bell the way `m` faces */
export function drawHorn(ctx: CanvasRenderingContext2D, x: number, y: number, len: number, rot: number, m: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(m, 1);
  drawKeepHorn(ctx, len);
  ctx.restore();
}

/** where a fumbled horn is `u` s after the fumble: tossed up and out over the lip the way it looks away, then falling into the mist; null
 *  once it is gone (HORN.fumble) */
export function fumbledHorn(f: { x: number; y: number; dir: 1 | -1 }, u: number): { x: number; y: number; rot: number; alpha: number } | null {
  if (u < 0 || u >= HORN.fumble) return null;
  return { x: f.x + f.dir * (40 + 170 * u), y: f.y - 60 - 260 * u + 700 * u * u, rot: f.dir * u * 7, alpha: Math.min(1, (HORN.fumble - u) / 0.6) };
}

/** MOMENT: a monkey at its moment is framed when he is this near it (px across), its sprite's half width with a margin (px), his own */
export const MOMENT = { near: 420, monkey: 60, him: 34 } as const;

/** the view's middle (x) that frames a monkey at mx whole, and him at px too when the view (vw wide) holds both; else the monkey first */
export function frameMoment(px: number, mx: number, vw?: number): number {
  const mid = (px + mx) / 2;
  if (vw === undefined) return mid;
  const lo = Math.min(px - MOMENT.him, mx - MOMENT.monkey), hi = Math.max(px + MOMENT.him, mx + MOMENT.monkey);
  if (hi - lo <= vw) return Math.max(hi - vw / 2, Math.min(lo + vw / 2, mid));
  return Math.max(mx + MOMENT.monkey - vw / 2, Math.min(mx - MOMENT.monkey + vw / 2, mid));
}
