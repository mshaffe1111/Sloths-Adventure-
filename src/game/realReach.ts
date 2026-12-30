/**
 * realReach — what the real engine lets Pokey get to, found by playing (realPlay.ts), not by the reach model the level check uses
 * (levelCheck.ts). It is the check behind "every collectible can be collected" and "he can never be stranded":
 *
 *   1. From the start, it tries moves the way a player would: run and jump (a plain jump, a double jump at different moments, with the
 *      leaf open or not, steering for where he is going), walk off a ledge, glide into warm air and ride it up, climb a trunk and leap or
 *      hop off it at different heights, catch a liana and let go at different moments, grab a rope and drop or jump off it. Wherever a
 *      move ends (standing on a ledge, on a trunk, a rope or a liana) is somewhere he can get to, and the moves from there are tried in
 *      turn, until nothing new turns up. A ledge is walked out both ways (to its ends, or to a wall) the first time he stands on it.
 *   2. World 5's closing orchids (5-3) are moved from and onto while they are open: a player waits at the edge for them, so each move
 *      starts at a moment when the orchids near it stay open longest (prepareTime), and an orchid shut just then is still somewhere to go.
 *      World 4's pieces are worked the way the stage teaches them: standing still under a knot (Dot frees the vine) and on a frond's spot
 *      (the bridge unrolls) once those spots are reached; a boulder is pushed into its channel (the fall dries) only once everything that
 *      can be reached without it has been, so a pool's log is ridden before its fall is stopped.
 *      The General's capuchins (capuchin.ts, 4-8) the way the stage teaches them (REACH_KEEP): a collared gatekeeper met on a walk is got
 *      past only by knocking its fruit down from beside its tree, outside its watch, and walking on while it eats; on a horn lookout's
 *      floor he waits in cover (a veil, or outside its stretch) and walks to the next only while it is turned away for long enough; a
 *      guard he pushes on into until a gust knocks it over (the walk's wait). Only the engine letting him by counts.
 *      World 5's feast (ENG-W5D, REACH_FEAST; w5Feast.ts) as it plays: he stands on LET IT BREAK's cookie till it goes and the jelly throws
 *      him over the cliff, and he lands on a bridge's jelly as it swells and is thrown higher. Only the engine's own throws count.
 *      World 5's musical web (ENG-W5E, REACH_PADS; w5Pads.ts) by its tune: a leaf shut just now is still somewhere to go, each move onto or off a
 *      leaf starts at the moment of the round the tune has him there, and a bell's leaves only once he has held the silk line that rings them.
 *      The round then runs on in the engine: a leaf that folds under him drops him. (That one round is long enough to walk the whole row is
 *      the row's own check, w5Pads.ts walkFaults, not this search's.)
 *      World 5's second half (ENG-W5D, REACH_W5) as each piece asks: he stands still by Dot's ribbon till the drawer or the cloth is out, by a thirsty flower
 *      till it stands, by the empty chair till Dot has brought its note, under a dark moonflower till its steps are lit; walks away from the great one; waits
 *      for a breathing one; rides a rail's trolley over; creeps under a cloth for what lies there; and in a one-screen room begins as its door has him.
 *   3. Every collectible still lying there is tried from the places near it: touched for a flower, a heart or a seed, punched open for a
 *      nest's netting, crouched beside for a keepsake in a fern. Only the engine saying it was picked up counts.
 *   4. From every place reached, the way on to the shrine is looked for (a move that leads somewhere already known to lead there); a
 *      place with none is a trap, or, when the only way on is a fall into the water or the mist, a place that costs a life.
 *
 * Only moves toward things a jump, a glide, a climb or a swing could plausibly reach are tried (`bound`, generous on purpose), and each
 * target has a list of moves, best guesses first: the result is what the engine allowed with those moves, never more.
 */
import { cyclePos } from './clock.ts';
import { DT, RealPlay, type Pad } from './realPlay.ts';
import { PHYS, reachGlide, reachJump, inSweetSpot, swingStep, TIMED } from './physics.ts';
import { HANG_DROP, ropeYAt } from './rope.ts';
import type { Collectible, Platform, Vine } from './types.ts';
import { PATIENCE, spotY, type PatienceSpot } from './patience.ts';
import { nextWakeStart, type DiveRow } from './dive.ts';
import { newSteam, steamDraft, steamPeriod, type Steam } from './w5Dare.ts'; // [ENG-W5F]
import { mossPath, mossAt, mossS, mossStep, type MossPath, type MossRide } from './mossSlide.ts';
import { mossOutcomes, type ReachFloor } from './mossReach.ts';
import { isEasy } from './difficulty.ts';
import { NET, holdable, type Net } from './net.ts';
import type { Slit } from './w4Net.ts';
import { CAUGHT, caughtAt, knotSpotX, type DotKnot } from './w4Kit.ts';
import { skipPieces } from './pieces/index.ts';
import type { StagePiece } from './stagePiece.types.ts';
import { awayLeft, CAP, type Capuchin, type CapState } from './capuchin.ts';
import type { Waterfall } from './waterfalls.ts';
import type { FruitTree } from './w4Play.ts';
import type { FeastPlay } from './w5Feast.ts'; // (ENG-W5D)
import { chairParts, ladderDir } from './w5Chairs.ts'; // (ENG-W5C)
import type { ChairsPlay } from './w5ChairsPlay.ts'; // (ENG-W5C)
import { PADS, type W5Pads } from './w5Pads.ts'; // (ENG-W5E)
import { DOOR, type SpireDoor } from './spire/spireDoor.ts';
import { bloomUp, TUG, tugOut, type RudeRows, type ThirstyState, type TugState } from './w5Rude.ts'; // (ENG-W5D)
import { breathAt, breathOf, type Moon, type MoonStep, type W5Moon } from './w5Moon.ts'; // (ENG-W5D)
import type { W5Rooms } from './w5Rooms.ts'; // (ENG-W5D)
import { fireAsks, type FireKind } from './fireLine.ts'; // [ENG-W9FIRE]
import { catches, wantOf } from './lampRoad.ts'; // [ENG-W9FIRE]
import type { LampRoadPiece } from './pieces/lampRoadPiece.ts'; // [ENG-W9FIRE]
import type { TapCoalPiece } from './pieces/tapCoalPiece.ts'; // [ENG-W9FIRE]
import type { EmberBranchPiece } from './pieces/emberBranchPiece.ts'; // [ENG-W9FIRE]
import type { StickInsectPiece } from './pieces/stickInsectPiece.ts'; // [ENG-W9FIRE]
import type { Trolley } from './w5Kit.ts'; // (ENG-W5D)

export type NodeKind = 'p' | 'v' | 'r' | 'l' | 'b' | 'n';
/** where a move can start: a stretch of a platform, a trunk, a rope, a liana (as caught), a mushroom (where he bounced), a net (the part of
 *  its mesh he can climb about in from where he took it: a torn hole that cuts it in two makes two places) */
export interface Anchor {
  key: string;
  kind: NodeKind;
  id: number;
  /** a platform stretch he can walk along: [a, b] (his middle x), at height y; a rope's ends */
  a?: number;
  b?: number;
  y?: number;
  /** a liana as he caught it */
  swing?: { angle: number; omega: number; len: number };
  x?: number;
  /** a trunk or liana: its top and bottom (a net's part: the highest and lowest his feet go in it, `a`..`b` across) */
  top?: number;
  bottom?: number;
  /** a net: which part of its mesh (RealReach.partsOf) */
  part?: number;
}

export interface ReachReport {
  reached: Map<string, Anchor>;
  /** platform ids stood on somewhere */
  platforms: Set<number>;
  /** collectibles the engine picked up (ids) */
  collected: Set<number>;
  /** collectibles never picked up */
  missed: Collectible[];
  /** places from which the shrine could not be reached (and no fall into the water or mist sends him back to a flag either) */
  traps: Anchor[];
  /** places whose only way on is a fall that costs a life */
  dieOnly: Anchor[];
  exitReached: boolean;
  trials: number;
  frames: number;
  notes: string[];
}

export interface ReachOptions {
  /** look for traps (the slow part) */
  traps?: boolean;
  /** moves tried toward one target from one place in the first search, and how many places try before it waits for the deep pass */
  perTarget?: number;
  giveUps?: number;
  /** platform ids the level check says can be reached: any the first search misses are tried again, harder */
  claimed?: Set<number>;
  /** how hard the second tries are: places, and moves from each */
  deepPlaces?: number;
  deepMoves?: number;
  log?: (s: string) => void;
  /**
   * plain jumps only, no second jump (a first-timer who has not found it yet: 1-1 before its tip): the moves leave it out, and the
   * engine's own air jump is switched off, so nothing he gets to needs it
   */
  single?: boolean;
}

interface Target {
  key: string;
  kind: NodeKind | 'c';
  /** the x range he aims to come down in, its height (feet); for a collectible its point */
  x0: number;
  x1: number;
  y: number;
  /** a platform target: its id (the part of it not reached yet is [x0, x1]) */
  id?: number;
  top?: number;
  bottom?: number;
  c?: Collectible;
}

interface MoveSpec {
  /** stand: where he starts (anywhere along the stretch he walked) and where he jumps (null: he walks off) */
  start?: number;
  takeoff?: number | null;
  /** trunk: the height, and how he leaves it (a net: `h` his feet's height on it, `nx` where across; 'across' onto a net hung beside) */
  h?: number;
  nx?: number;
  exit?: 'leap' | 'hop' | 'vault' | 'down' | 'drop' | 'end' | 'across';
  /** toward a net: Up held from the start (the engine's grab takes a net his hands are inside, standing or in the air) */
  grab?: boolean;
  /** liana: frames to wait before letting go; rope: where along it */
  wait?: number;
  rx?: number;
  /** frames after leaving for the second jump (undefined: none) */
  dbl?: number;
  glide: boolean;
  /** steer toward this x in the air */
  aim: number;
  /** a slide down the moss (viaMoss): the move goes on while he rides, and at a lip a gliding move presses Jump and holds it */
  moss?: boolean;
  /** how a gliding move on the moss takes its lip: 'press', Jump pressed the frame the slide throws him (a jump off the lip's own face,
   *  mossJump: the slide's upward speed kept, as the ride bot presses); 'thrown', pressed the frame after (a jump in coyote time: the
   *  better one off a crest on a down-slope, where the slide's speed is downward) */
  lip?: 'press' | 'thrown';
  dir: -1 | 0 | 1;
  /** hold up in the air (to catch a trunk or a rope) */
  up?: boolean;
  /** go by way of this warm air (4-7): glide into it, ride it up, then drift to the aim */
  via?: number;
  /** (ENG-W5D, viaDrop) stand still on the cookie till it breaks, and go where the jelly under it throws him */
  letBreak?: boolean;
  /** (ENG-W5D) off a jelly of a bridge that he landed on as it swelled (the one beside it had just thrown him): its own throw, Platform.swellV */
  swell?: boolean;
  /** set off when the vines' swing is this far through a swing (a share of a period: a player waits for the liana he jumps for) */
  clock?: number;
}

/** a net's mesh is mapped in cells this many px apart (his feet's point): enough to find a torn hole that cuts it in two */
const NET_CELL = 8;

/** a net's mesh in cells: each cell's part (-1 not held), and each part's box (his feet's point) */
interface NetParts { x0: number; y0: number; cols: number; rows: number; part: Int32Array; boxes: Array<{ x0: number; x1: number; top: number; bottom: number }> }

/** how many moments of the vines' swing a move toward a liana is tried at */
const SWING_MOMENTS = 6;

const MAX_FRAMES = 150;
const MAX_FRAMES_VIA = 330;
/** a move that rides the moss may run this many frames more (a long slide, a stop on a rest pool and the walk on) */
const MOSS_FRAMES = 900;
/** a platform's top this much of whose width is under another solid block is not somewhere to stand */
const STAND_MIN = 24;

interface Updraft { x0: number; x1: number; top: number; bottom: number }

/**
 * The capuchin skills (header, point 2), on unless planted off (w4KeepReach.test.ts plants each off: RED):
 *   fruit  a collared gatekeeper (a lookout with a stair) stops his walk: from beside its fruit tree, outside its watch, on ground this
 *          walk has covered, he punches the fruit down, stands still till it has gone to eat, then walks on past it.
 *   hide   on a horn lookout's floor he leaves cover (a veil, or outside its stretch) only while it is turned away long enough to reach the
 *          next cover at his run, and keeps going once he has set off (its bristle, and any grace, are the engine's).
 */
export const REACH_KEEP = { fruit: true, hide: true };
/**
 * castBots' numbers (tools/inspect/firsttimer.ts KEEP_BOT and keeperPlan, one source in spirit; that file is a tool and the engine does
 * not import it): `side` px beside the tree's fruit his blow lands on it (the engine: his fist 40 ahead and 40 up, within 70 of it);
 * `before` px short of a horn stretch is its business; `spare` s on top of the run to the next cover. `fruitWait` s at most for a fruit
 * eaten earlier to grow back (w4Play's FRUIT_BACK is 9), `eatWait` s at most for the lookout to reach it and start eating, `hold` s at
 * most waiting in cover on one walk
 */
const KEEP_REACH = { side: 45, before: 160, spare: 0.4, fruitWait: 12, eatWait: 5, hold: 60 } as const;

/** the feast's moves (ENG-W5D; w5Feast.ts), on unless planted off (feastReach.test.ts plants each off: RED) */
export const REACH_FEAST = { letBreak: true, swell: true, whole: true };
/** the chair that comes to a ledge (ENG-W5C; w5Chairs.ts LADDER), on unless planted off (w5ChairsReal.test.ts plants it off: RED) */
export const REACH_CHAIR = { ladder: true };

/** the musical web's leaves (ENG-W5E; w5Pads.ts), on unless planted off (padsReach.test.ts plants each off: RED). `tune`: he goes by the tune;
 *  `rung`: a bell's leaves play once its line has been held (off: they never do) */
export const REACH_PADS = { tune: true, rung: true };
/** [ENG-W9FIRE] the lamp road (lampRoad.ts) and the slow coal (tapCoal.ts): at the stand that holds him he answers each coal as the fire's own rule asks (fireLine.ts fireAsks), from the footing whose height reaches
 *  the wick, till the lamps burn; and he taps the coal home till it stays. Only the engine's own lamps open the road. A planted fault turns one off (lampRoadReach.test.ts) */
export const REACH_FIRE = { taps: true, /** a branch he flips on (emberBranch.ts) */ flips: true, /** ... whose burnt bark is whole again as each try begins, as after every set-back */ whole: true, /** a branch that is somebody (stickInsect.ts): he rides it */ rides: true };

/** World 5's second half (ENG-W5D): a pot in the middle of his floor (5-5), Dot's tug, the thirsty flower, the trolley's rail and the creep under a cloth (5-6), the note on the empty chair (5-7),
 *  the moonflowers' steps (5-8), the one-screen rooms (5-9), a crumbling step whole again after each try (5-7); on unless planted off (w5ReachPieces.test.ts plants each off: RED) */
export const REACH_W5 = { pot: true, tug: true, note: true, moon: true, rooms: true, whole: true, rail: true, creep: true };
/** one place a moonflower's breath brings and takes */
interface MoonPlace { m: Moon; st: MoonStep; petal: boolean }

export class RealReach {
  readonly sim: RealPlay;
  readonly reached = new Map<string, Anchor>();
  readonly edges = new Map<string, Set<string>>();
  readonly deaths = new Set<string>();
  /** per platform: the stretches walked out (live ones; a boulder moving retires those near it) */
  private stretches = new Map<number, Array<{ a: number; b: number; n: number }>>();
  private stretchN = 0;
  private failed = new Map<string, Set<string>>();
  /** the spire doors tried from a reached floor stretch (`<stretch>>door<x>`): each is gone through once (workDoors) */
  private doorsTried = new Set<string>();
  private queue: string[] = [];
  private pending: Array<{ id: number; x: number; fromId: number; fromX: number }> = [];
  private openArea = new Map<number, Array<[number, number]>>();
  private drafts: Updraft[];
  /** each draft's dive row (dive.ts: her wake is a lift while it blows), or -1 for World 4's warm air */
  private wakeRow: number[] = [];
  private diveRows: readonly DiveRow[] = [];
  /** the stage's teapot steam, and the first of its drafts in the list [ENG-W5F] */
  private steams: readonly Steam[] = [];
  private steamFrom = 0;
  /** the puzzle kit's lift planks, stood aside (see the constructor) */
  private liftPlanks = new Set<number>();
  trials = 0;
  frames = 0;
  /** stop a move once it has clearly missed (off while looking for traps: a fall into the water must be seen to the end) */
  private early = true;
  /** where the moves go: the move a target was got to on, the frames spent on moves that got there and on ones that missed */
  readonly stats = { hitAt: new Array<number>(64).fill(0), hitFrames: 0, missFrames: 0, gaveUp: 0 };
  notes: string[] = [];
  readonly hasGlide: boolean;
  private opts: Required<Omit<ReachOptions, 'claimed'>> & Pick<ReachOptions, 'claimed'>;

  constructor(id: string, seed: number, opts: ReachOptions = {}) {
    this.sim = new RealPlay(id, seed);
    this.opts = { traps: true, perTarget: 8, giveUps: 3, deepPlaces: 4, deepMoves: 120, single: false, ...opts, log: opts.log ?? (() => {}) };
    this.hasGlide = this.sim.e.skills.has('glide');
    this.drafts = [...(this.sim.w4?.w4?.updrafts ?? [])];
    this.wakeRow = this.drafts.map(() => -1);
    // (her wakes are ridden as warm air is, but only while one blows: a ride waits at the lip for her next blow; her great dive (`once`)
    //  is armed as he walks on past its mark, as a player's is, run; ENG-46A fault job F, 4-6)
    this.diveRows = (this.sim.stage as { dives?: DiveRow[] }).dives ?? [];
    this.diveRows.forEach((d, i) => {
      this.drafts.push({ x0: d.wake.x0, x1: d.wake.x1, top: d.wake.top, bottom: d.wake.bottom });
      this.wakeRow.push(i);
    });
    // [ENG-W5F] (teapot steam: ridden as warm air is, a breathing pot from the start of a pour; pieces/darePiece.ts)
    this.steams = this.sim.stage.dare?.steams ?? [];
    this.steamFrom = this.drafts.length;
    for (const s of this.steams) { this.drafts.push(steamDraft(s)); this.wakeRow.push(-1); }
    this.mossPaths = (this.sim.stage.moss ?? []).map(mossPath);
    // a heart stays put while he is at full health (engine.ts), so he plays a heart short: every heart can then be picked up
    const frame = this.sim.frame.bind(this.sim);
    this.sim.frame = (pad?: Pad) => {
      const p = this.sim.p;
      if (p.hp >= p.maxHp) p.hp = p.maxHp - 1;
      if (this.opts.single && !p.grounded) p.jumpsLeft = 0;
      return frame(pad);
    };
    for (const q of this.sim.platforms) if (q.mud) q.broken = true; // (soft mud starts dug: softMud.ts, ENG-W6MUD)
    // (a puzzle kit room's lift starts solved: its plank stands aside and a trunk stands where it rises, from the ground under it to the
    // top of the lift's climb. What is searched here is where he can get to; each room is worked through in the real engine in its own
    // test, w4Puzzles.test.ts for World 4's)
    const kit = (this.sim.e as unknown as { kit: { rooms: Array<{ lifts: Array<{ plat: Platform; baseY: number; spec: { rise: number; cage?: number } }> }> } | null }).kit;
    for (const room of kit?.rooms ?? []) {
      for (const l of room.lifts) {
        if (l.spec.cage !== undefined) continue;
        const cx = Math.round(l.plat.x + l.plat.width / 2);
        const under = this.sim.platforms.filter((q) => q !== l.plat && q.type === 'solid' && !q.broken && q.x <= cx && q.x + q.width >= cx && q.y >= l.baseY).sort((a, b) => a.y - b.y)[0];
        l.plat.broken = true;
        this.liftPlanks.add(l.plat.id);
        this.sim.vines.push({ id: 880000 + this.sim.vines.length, x: cx, topY: l.baseY - l.spec.rise - 2, bottomY: (under?.y ?? l.baseY) - 6, swaySpeed: 0, swayPhase: 0, vineType: 'tree_climb' });
      }
    }
    // the boulders stay where they are until they are pushed on purpose (pushBoulders)
    for (const pl of this.sim.platforms as Array<Platform & { pushSaved?: Platform['push'] }>) {
      if (pl.push) {
        pl.pushSaved = pl.push;
        pl.push = undefined;
      }
    }
  }

  // ───────────── places ─────────────

  private platformById(id: number): Platform | undefined {
    return this.sim.platforms.find((q) => q.id === id);
  }

  // ───────────── nets (net.ts: held anywhere in the mesh, climbed any way, round its torn holes) ─────────────

  /** the stage's nets as the engine holds them now (a knot unties one in play: Net.off) */
  private nets(): Net[] {
    return (this.sim.e as unknown as { nets?: Net[] }).nets ?? [];
  }

  private netById(id: number): Net | undefined {
    return this.nets().find((n) => n.id === id);
  }

  private netParts = new Map<number, NetParts>();

  /** a net's mesh cut into the parts he can climb about in (net.ts holdable: a torn hole is not held), as it is once untied */
  private partsOf(n: Net): NetParts {
    const had = this.netParts.get(n.id);
    if (had) return had;
    const free: Net = { ...n, off: false };
    const x0 = n.x0, y0 = n.top + NET.hands;
    const cols = Math.max(1, Math.floor((n.x1 - x0) / NET_CELL) + 1), rows = Math.max(1, Math.floor((n.bottom - y0) / NET_CELL) + 1);
    const cx = (c: number) => Math.min(n.x1, x0 + c * NET_CELL), cy = (r: number) => Math.min(n.bottom, y0 + r * NET_CELL);
    const part = new Int32Array(cols * rows).fill(-1);
    const held = new Uint8Array(cols * rows);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) held[r * cols + c] = holdable(free, cx(c), cy(r)) ? 1 : 0;
    const boxes: NetParts['boxes'] = [];
    for (let i = 0; i < cols * rows; i++) {
      if (!held[i] || part[i] >= 0) continue;
      const id = boxes.length;
      const box = { x0: Infinity, x1: -Infinity, top: Infinity, bottom: -Infinity };
      const stack = [i];
      part[i] = id;
      while (stack.length) {
        const j = stack.pop()!;
        const c = j % cols, r = (j - c) / cols;
        box.x0 = Math.min(box.x0, cx(c));
        box.x1 = Math.max(box.x1, cx(c));
        box.top = Math.min(box.top, cy(r));
        box.bottom = Math.max(box.bottom, cy(r));
        for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const c2 = c + dc, r2 = r + dr;
          if (c2 < 0 || r2 < 0 || c2 >= cols || r2 >= rows) continue;
          const k = r2 * cols + c2;
          if (held[k] && part[k] < 0) {
            part[k] = id;
            stack.push(k);
          }
        }
      }
      boxes.push(box);
    }
    const g = { x0, y0, cols, rows, part, boxes };
    this.netParts.set(n.id, g);
    return g;
  }

  /** the held cell of a net nearest (x, y) (feet), within `part` when given: [x, y, its part], or null when none is within `within` px */
  private holdNear(n: Net, x: number, y: number, part?: number, within = Infinity): [number, number, number] | null {
    const g = this.partsOf(n);
    let best: [number, number, number] | null = null;
    let bd = within;
    for (let i = 0; i < g.part.length; i++) {
      const q = g.part[i];
      if (q < 0 || (part !== undefined && q !== part)) continue;
      const c = i % g.cols, r = (i - c) / g.cols;
      const hx = Math.min(n.x1, g.x0 + c * NET_CELL), hy = Math.min(n.bottom, g.y0 + r * NET_CELL);
      const d = Math.hypot(hx - x, hy - y);
      if (d < bd) {
        bd = d;
        best = [hx, hy, q];
      }
    }
    return best;
  }

  /** the place a net is, for the part of it he holds at (x, y) */
  private netAnchor(n: Net, x: number, y: number): Anchor | null {
    const h = this.holdNear(n, x, y, undefined, NET_CELL * 1.5);
    if (!h) return null;
    const b = this.partsOf(n).boxes[h[2]];
    return { key: `n${n.id}.${h[2]}`, kind: 'n', id: n.id, part: h[2], a: b.x0, b: b.x1, top: b.top, bottom: b.bottom, x: (b.x0 + b.x1) / 2, y: b.bottom };
  }

  /** put him on a net, holding it at the cell of `part` nearest (x, y) (feet), still; false when that part has no hold there */
  private holdAt(n: Net, part: number, x: number, y: number, within = Infinity): boolean {
    const h = this.holdNear(n, x, y, part, within);
    if (!h) return false;
    const sim = this.sim;
    sim.stand(h[0], h[1]);
    Object.assign(sim.p, { climbing: true, grounded: false, netId: n.id, netTravel: 10, netStill: 0 });
    Object.assign(sim.e as unknown as Record<string, unknown>, { netCooldown: 0, climbGrace: 0 });
    return true;
  }

  /** the reached net parts that hold a point within `within` px of (x, y) (feet), nearest first */
  private netHoldsNear(x: number, y: number, within: number): Array<{ a: Anchor; n: Net; d: number }> {
    const out: Array<{ a: Anchor; n: Net; d: number }> = [];
    for (const a of this.reached.values()) {
      if (a.kind !== 'n') continue;
      const n = this.netById(a.id);
      if (!n || n.off) continue;
      const h = this.holdNear(n, x, y, a.part, within);
      if (h) out.push({ a, n, d: Math.hypot(h[0] - x, h[1] - y) });
    }
    return out.sort((p, q) => p.d - q.d);
  }

  /** the parts of a platform's top he could stand on: not under another solid block */
  private standable(pl: Platform): Array<[number, number]> {
    const hit = this.openArea.get(pl.id);
    if (hit) return hit;
    let parts: Array<[number, number]> = [[pl.x - 11, pl.x + pl.width + 11]];
    for (const q of this.sim.platforms) {
      // (a block 50 or more tall is a wall: he is pushed out of it, his middle half his body clear of its sides)
      // (nor under a bouncy one as tall, a jelly standing on it: the floor under a bridge of jellies is nowhere to stand, ENG-W5D)
      if (q === pl || (q.type !== 'solid' && q.type !== 'bouncy') || q.broken || q.height < 50) continue;
      // (a block whose body is beside him standing there: above his feet, below his head)
      if (!(q.y < pl.y - 6 && q.y + q.height > pl.y - 48)) continue;
      const c0 = q.x - 19, c1 = q.x + q.width + 19;
      parts = parts.flatMap(([a, b]) => (c1 <= a || c0 >= b ? [[a, b] as [number, number]] : ([[a, Math.min(b, c0)], [Math.max(a, c1), b]] as Array<[number, number]>).filter(([x, y]) => y - x >= STAND_MIN)));
    }
    this.openArea.set(pl.id, parts);
    return parts;
  }

  /** the stretch of platform `pl` he can walk to from x (walking both ways until a ledge's end or a wall), walked out once */
  private stretchAt(pl: Platform, x: number): { a: number; b: number; n: number } {
    const known = this.stretches.get(pl.id) ?? [];
    for (const s of known) if (x >= s.a - 6 && x <= s.b + 6) return s;
    const ends: number[] = [];
    const sim = this.sim;
    for (const dir of [-1, 1] as const) {
      sim.stand(x, pl.y);
      this.setPieces(pl.id, undefined); // (ENG-W5D)
      this.playTune(pl.id); // (ENG-W5E)
      let last = x;
      let still = 0;
      let waited = false;
      let held = 0;
      for (let f = 0; f < 2400 + held; f++) {
        // (on a horn lookout's floor: he waits in cover until it has turned away for long enough to reach the next)
        const hold = held < KEEP_REACH.hold / DT && this.hornHold(dir);
        if (hold) held++;
        sim.frame(hold ? {} : dir < 0 ? { left: true } : { right: true });
        this.frames++;
        const p = sim.p;
        // (walked off the floor onto the moss at a run's ground end: the moss is the slide's, not this floor's stretch (viaMoss rides it).
        //  Counted in, a floor's stretch took in a rest pool's level moss up to the slope, and a move aimed into it stopped him there on
        //  the moss, short of the floor: 4-7's high-road shelves read as traps, ENG-MOSSEND)
        if ((sim.e as unknown as { mossRide?: unknown }).mossRide) break;
        if (sim.died || !p.grounded || (sim.standingOn !== pl.id && sim.standingOn !== -1)) {
          // walked straight onto the next platform: it is found once this stretch is done
          if (p.grounded && !sim.died && sim.standingOn !== pl.id) this.pending.push({ id: sim.standingOn, x: p.x, fromId: pl.id, fromX: x });
          break;
        }
        if (hold) {
          still = 0;
          last = p.x;
          continue;
        }
        if (Math.abs(p.x - last) < 0.3) {
          if (++still >= 10) {
            // stopped by a collared gatekeeper: its fruit knocked down from ground walked this walk, then on while it eats
            if (this.freeKeeper(dir, dir < 0 ? p.x : Math.min(x, ends[0] ?? x), dir < 0 ? x : p.x)) {
              still = 0;
              last = sim.p.x;
              continue;
            }
            // stopped: a wall, or something that holds him a while (a guard, the eaglets): wait for it once, then try again
            if (waited) break;
            waited = true;
            still = 0;
            for (let w = 0; w < 300 && Math.abs(sim.p.x - last) < 0.3; w++) {
              sim.frame(dir < 0 ? { left: true } : { right: true });
              this.frames++;
            }
            if (Math.abs(sim.p.x - last) < 0.3) break;
          }
        } else still = 0;
        last = p.x;
      }
      ends.push(last);
    }
    const s = { a: Math.min(ends[0], x), b: Math.max(ends[1], x), n: this.stretchN++ };
    known.push(s);
    this.stretches.set(pl.id, known);
    return s;
  }

  /** the World 4 capuchins in play (w4Play.ts): their rows, their states, the fruit trees and their fruit (null: none) */
  private caps(): { ms: Capuchin[]; ss: CapState[]; trees: FruitTree[]; fruit: Array<{ state: string }> } | null {
    const w4 = this.sim.w4 as unknown as { w4: { monkeys?: Capuchin[]; fruit?: FruitTree[] }; monkeys: CapState[]; fruit: Array<{ state: string }> } | null;
    if (!w4?.w4.monkeys?.length) return null;
    return { ms: w4.w4.monkeys, ss: w4.monkeys, trees: w4.w4.fruit ?? [], fruit: w4.fruit };
  }

  /** a horn lookout's veils: the falls with a veil over its stretch, on its floor (w4Play.ts hornVeils) */
  private hornVeils(m: Capuchin): Waterfall[] {
    const falls: Waterfall[] = this.sim.w4?.w4?.falls ?? [];
    return falls.filter((w) => w.veil && w.x + w.width > (m.x0 ?? 0) && w.x < (m.x1 ?? 0) && Math.abs(w.bottom - m.horn!.ground) < 2);
  }

  /**
   * REACH_KEEP.fruit: a collared gatekeeper (a lookout with a stair) on his floor stops his walk `dir`. From beside its fruit tree, outside
   * its watch, on ground this walk has covered (lo..hi), he waits for the fruit if it was eaten, turns to it, punches it down and stands
   * still till the lookout has gone to eat it. True: it is eating, and he walks on from beside the tree
   */
  private freeKeeper(dir: -1 | 1, lo: number, hi: number): boolean {
    if (!REACH_KEEP.fruit) return false;
    const c = this.caps();
    if (!c) return false;
    const sim = this.sim;
    const p = sim.p;
    const busy = (k: number) => c.ss[k].mode === 'eat' || c.ss[k].mode === 'lured';
    const i = c.ms.findIndex((m, k) => m.job === 'lookout' && m.stair !== undefined && Math.abs(m.y - p.y) < 30 && (c.ss[k].x - p.x) * dir > 0 && Math.abs(c.ss[k].x - p.x) < 40 && !busy(k));
    if (i < 0) return false;
    const m = c.ms[i];
    const tree = c.trees.findIndex((f) => Math.abs(f.ground - m.y) < 1 && Math.abs(f.x - m.x) < CAP.lure);
    if (tree < 0) return false;
    const f = c.trees[tree];
    const outside = (x: number) => x < (m.x0 ?? m.x) || x > (m.x1 ?? m.x);
    const stand = [f.x - KEEP_REACH.side, f.x + KEEP_REACH.side].filter((x) => outside(x) && x >= lo - 2 && x <= hi + 2).sort((u, v) => Math.abs(u - p.x) - Math.abs(v - p.x))[0];
    if (stand === undefined) {
      this.notes.push(`keeper ${i}: no ground walked beside its tree outside its watch`);
      return false;
    }
    const face: -1 | 1 = f.x >= stand ? 1 : -1;
    sim.stand(stand, p.y);
    const wait = (s: number, until: () => boolean) => {
      for (let w = 0; w < s / DT && !until(); w++) {
        sim.frame();
        this.frames++;
      }
      return until();
    };
    if (!wait(KEEP_REACH.fruitWait, () => c.fruit[tree].state === 'hang')) return false;
    if (p.facing !== face) {
      sim.frame(face > 0 ? { right: true } : { left: true });
      this.frames++;
    }
    for (let k = 0; k < 4 && c.fruit[tree].state === 'hang'; k++) {
      sim.frame({ punch: true });
      for (let w = 0; w < 14; w++) sim.frame();
      this.frames += 15;
    }
    const ok = c.fruit[tree].state !== 'hang' && wait(KEEP_REACH.eatWait, () => c.ss[i].mode === 'eat');
    this.notes.push(`keeper ${i}: ${ok ? 'its fruit knocked down from' : 'knocking its fruit down did not take it off its stair, from'} x ${Math.round(stand)}`);
    return ok;
  }

  /**
   * REACH_KEEP.hide: on a horn lookout's floor, walking `dir`: true when he should stand still this frame (in cover, and it is not turned
   * away for long enough to reach the next cover at his run). Out in the open he keeps going: he set off for the next cover
   */
  private hornHold(dir: -1 | 1): boolean {
    if (!REACH_KEEP.hide) return false;
    const c = this.caps();
    if (!c) return false;
    const sim = this.sim;
    const p = sim.p;
    for (let k = 0; k < c.ms.length; k++) {
      const m = c.ms[k], st = c.ss[k];
      if (!m.horn || st.fumbled || Math.abs(m.horn.ground - p.y) > 30) continue;
      const x0 = m.x0 ?? m.x, x1 = m.x1 ?? m.x;
      if (dir > 0 ? p.x < x0 - KEEP_REACH.before || p.x > x1 : p.x > x1 + KEEP_REACH.before || p.x < x0) continue;
      const veils = this.hornVeils(m);
      const inCover = p.x < x0 || p.x > x1 || !!sim.w4?.behindFall(p.x, p.y);
      if (!inCover) return false;
      const ahead = veils.filter((w) => (dir > 0 ? w.x > p.x : w.x + w.width < p.x)).sort((a, b) => (a.x - b.x) * dir)[0];
      const nextAt = ahead ? (dir > 0 ? ahead.x + 12 : ahead.x + ahead.width - 12) : dir > 0 ? x1 + 20 : x0 - 20;
      const need = Math.abs(nextAt - p.x) / PHYS.maxRun + KEEP_REACH.spare;
      return awayLeft(m, sim.t, st) < need;
    }
    return false;
  }

  private standAnchor(pl: Platform, x: number): Anchor {
    const s = this.stretchAt(pl, x);
    // (a log on a pool is as high as the water lifts it: placeAt waits for that before a move from it)
    const pool = (this.sim.w4?.w4?.pools ?? []).find((q: { platformId: number }) => q.platformId === pl.id);
    // (and a bud's pad that lifts is as high as it lifts him: placeAt waits for that too)
    const bud = this.risingBud(pl.id);
    return { key: `p${pl.id}.${s.n}`, kind: 'p', id: pl.id, a: s.a, b: s.b, y: pool ? pool.fullY : bud ? bud.s.y - bud.s.rise! : pl.y };
  }

  /** World 4's patience spots (patience.ts), as laid */
  private patienceSpots(): PatienceSpot[] {
    return this.sim.w4?.w4?.patience ?? [];
  }

  /** the bud whose pad this platform is, when the pad lifts (`rise`), and its place in the stage's list */
  private risingBud(id: number): { s: PatienceSpot; i: number } | undefined {
    const i = this.patienceSpots().findIndex((q) => q.kind === 'bud' && q.platformId === id && (q.rise ?? 0) > 0);
    return i < 0 ? undefined : { s: this.patienceSpots()[i], i };
  }

  /**
   * the bud pads he stands on as the engine counts it: a pad laid flush on the ground under it (a bud that only opens) is under his feet
   * wherever he stands on its spot (patience.ts onSpot, the engine's own test), though the engine names the ground as what he stands on
   */
  private budPadsStood(): number[] {
    const out: number[] = [];
    for (const s of this.patienceSpots()) {
      if (s.kind !== 'bud' || s.platformId === undefined) continue;
      const on = [...this.reached.values()].some((a) => a.kind === 'p' && a.b! >= s.x0 && a.a! <= s.x1 && Math.abs(a.y! - spotY(s)) <= PATIENCE.reach);
      if (on) out.push(s.platformId);
    }
    return out;
  }

  /** the platforms walked onto while walking out a stretch: found now, joined both ways to the stretch they were walked from */
  private flushPending() {
    while (this.pending.length) {
      const q = this.pending.shift()!;
      const fp = this.platformById(q.fromId), tp = this.platformById(q.id);
      if (!fp || !tp || (tp.broken && tp.art !== 'orchid' && !this.comes(tp.id))) continue; // (ENG-W5E, ENG-W5D: comes)
      const from = this.standAnchor(fp, q.fromX);
      const to = this.standAnchor(tp, q.x);
      this.add(to, from.key);
      this.add(from, to.key);
    }
  }

  private add(a: Anchor, from?: string) {
    if (from && from !== a.key) {
      if (!this.edges.has(from)) this.edges.set(from, new Set());
      this.edges.get(from)!.add(a.key);
    }
    if (this.reached.has(a.key)) return;
    if (a.kind === 'v' || a.kind === 'l') {
      const v = this.sim.vines.find((q) => q.id === a.id);
      if (v) Object.assign(a, { x: v.x, top: v.topY, bottom: v.bottomY });
    } else if (a.kind === 'r') {
      const r = this.sim.ropes.find((q) => q.id === a.id);
      if (r) Object.assign(a, { x: (r.x0 + r.x1) / 2, a: r.x0, b: r.x1, y: r.y + HANG_DROP });
    }
    this.reached.set(a.key, a);
    this.queue.push(a.key);
    this.opts.log(`  reached ${a.key}${a.kind === 'p' ? ` [${Math.round(a.a!)}..${Math.round(a.b!)} y${a.y}]` : ''}`);
  }

  /** the feast's run (ENG-W5D: w5Feast.ts FeastPlay), or null */
  private feast(): FeastPlay | null {
    return (this.sim.e.w5 as unknown as { feast?: FeastPlay | null } | null)?.feast ?? null;
  }

  /**
   * LET IT BREAK (ENG-W5D; w5Feast.ts CookieDrop): from its cookie, what the throw over its cliff could come to: the cliff's top, or a pickup
   * by the way up. The engine then plays it (run: `letBreak`), so only the engine's own throw counts
   */
  private viaDrop(a: Anchor, t: Target): boolean {
    if (!REACH_FEAST.letBreak || a.kind !== 'p') return false;
    const d = this.feast()?.row.drops.find((q) => q.cookie === a.id);
    if (!d) return false;
    const lo = Math.min(d.x0, d.x1 + d.dir * 420), hi = Math.max(d.x0, d.x1 + d.dir * 420);
    if (t.x1 < lo || t.x0 > hi) return false;
    return t.kind === 'p' ? Math.abs(t.y - d.cliff) < 60 : t.kind === 'c' && t.y > d.cliff - 260 && t.y < d.y;
  }

  /** World 5's crumbling floors are whole as each move begins, and as the next target is looked for (ENG-W5D): each move is a try of its own, and every
   *  set-back makes them whole (engine.ts crumbledWhole). Left as an earlier try broke it, a step he had not stood on yet was no place to go for any
   *  later one: 5-7's at (1780, 672) */
  private wholeCrumble() {
    if (REACH_FIRE.whole) this.boughs()?.respawn(); // [ENG-W9FIRE] (and black bark, with no ember of an earlier try in the air)
    if (!REACH_W5.whole || this.sim.stage.config.worldIndex !== 5) return;
    const cookies = new Set(this.feast()?.row.cookies.map((c) => c.id));
    for (const q of this.sim.platforms) if (q.type === 'fragile' && !cookies.has(q.id) && (q.broken || q.fragileTimer !== undefined)) Object.assign(q, { broken: false, fragileTimer: undefined, regrowAt: undefined });
  }

  /** [ENG-W9FIRE] the branches over the fire; and the stumps on them tried already, each way */
  private boughs() { return (this.sim.e.pieces as ReadonlyArray<{ kind: string }>).find((q) => q.kind === 'emberBranch') as unknown as EmberBranchPiece | undefined; }
  private readonly stumps = new Set<string>();

  /**
   * the cookies he may not do without (ENG-W5D: a run over a real drop, and LET IT BREAK's) are whole as each move begins: he comes to them
   * once from a ledge there is no way back to, and every set-back makes them whole (engine.ts crumbledWhole). The rest stay as the moves
   * before left them: their rows have a way on with every cookie gone
   */
  private wholeCookies() {
    const f = this.feast();
    if (!f || !REACH_FEAST.whole) return;
    f.letGo();
    const drops = new Set(f.row.drops.map((d) => d.cookie));
    for (const c of f.row.cookies) if (c.run || drops.has(c.id)) Object.assign(this.platformById(c.id) ?? {}, { broken: false, fragileTimer: undefined, regrowAt: undefined });
  }

  /** the musical web (ENG-W5E: w5Pads.ts), or null */
  private web(): W5Pads | null {
    return (this.sim.e.w5 as unknown as { web?: W5Pads | null } | null)?.web ?? null;
  }

  /** the leaf this platform is, when its round can play: its group and its place in walking order (a bell's: once the line that rings it was held) */
  private padOf(id: number | undefined): { i: number; k: number } | null {
    const web = this.web();
    if (!web || id === undefined || !REACH_PADS.tune) return null;
    for (const [i, g] of web.groups.entries()) {
      const k = g.pads.findIndex((q) => q.plat === id);
      if (k < 0) continue;
      if (!g.ring) return { i, k };
      const line = web.silk.findIndex((q) => q.id === g.ring!.line);
      return REACH_PADS.rung && line >= 0 && this.reached.has(`l${web.vines[line].id}`) ? { i, k } : null;
    }
    return null;
  }

  /**
   * He is put on leaf `on`, or sets off for leaf `to` (platform ids; neither a leaf: nothing): their rows play, at the moment the tune has him
   * there. Setting off from a leaf, that is as he comes to it, a beat before it folds; from anywhere else, as the leaf he goes for opens
   */
  private playTune(on: number | undefined, to?: number) {
    const web = this.web(), a = this.padOf(on), b = this.padOf(to);
    if (!web || (!a && !b)) return;
    for (const i of new Set([a, b].flatMap((q) => (q ? [q.i] : [])))) {
      const T = web.timesOf(i), ks = [a, b].flatMap((q) => (q?.i === i ? [q.k] : []));
      const t = Math.max(...ks.map((k) => T.open[k]), a?.i === i ? T.fold[a.k] - PADS.step : 0) + DT;
      Object.assign(web.st[i], { on: true, t, left: web.groups[i].ring?.rounds ?? 0 });
      web.groups[i].pads.forEach((q, k) => { const pl = this.platformById(q.plat); if (pl) pl.broken = !(t >= T.open[k] && t < T.shut[k]); });
    }
    // (put somewhere far off, World 5's play starts him afresh on the next frame, and the row with him: w5Play.ts step. He is there already)
    Object.assign(this.sim.e.w5 as object, { last: { x: this.sim.p.x, y: this.sim.p.y } });
  }

  /** put him at a place, ready to move */
  private placeAt(a: Anchor, m: MoveSpec, target?: Target) {
    const sim = this.sim;
    this.wholeCookies();
    this.wholeCrumble();
    // (every move is played from a place on the way, before the shrine: the engine latches the exit once an earlier move reached it, and
    // with it latched every frame is the win again (isGameOver), which refuses every rope grab (engine updateRope). The trap search runs
    // after the shrine is reached, so a jump from a hung deck to the line over it was never caught there, though the engine allows it)
    const latched = sim.e as unknown as { exitTotemReached: boolean; exitOn: boolean; pieces: StagePiece[] };
    latched.exitTotemReached = false;
    // (and a piece's played ending is over, as a tap ends it: latched, 4-7's last lip's sail into the white (edgeExitPiece) carried him on
    //  every later move, from wherever he was put: every pickup tried after the shrine was reached read as missed, ENG-MOSSEND)
    if (latched.exitOn) {
      skipPieces(latched.pieces);
      latched.exitOn = false;
    }
    const pool = a.kind === 'p' ? (sim.w4?.w4?.pools ?? []).find((q: { platformId: number }) => q.platformId === a.id) : undefined;
    if (pool) {
      // a log on a pool rides the water: he stands on it and waits for it to lift him as high as it goes (4-3's tide pool)
      const log = this.platformById(a.id)!;
      sim.stand(Math.max(log.x + 12, Math.min(log.x + log.width - 12, m.start!)), log.y);
      // (until it is full, or has stopped rising: a plugged fall's pool stays drained, and a surge's pool fills only while it pours)
      let still = 0;
      for (let f = 0; f < 30 * 12 && log.y > pool.fullY + 1 && still < 75; f++) {
        const y0 = log.y;
        sim.frame();
        this.frames++;
        still = Math.abs(log.y - y0) > 0.01 ? 0 : still + 1;
      }
      sim.stand(Math.max(log.x + 12, Math.min(log.x + log.width - 12, m.start!)), log.y);
    } else if (a.kind === 'p' && this.risingBud(a.id)) {
      // a bud's pad that lifts: he stands on its spot and keeps still, and it opens and lifts him as high as it goes (patience.ts: the
      // engine's own rule, played here frame by frame; a pad left empty settles back, so each move from its top waits for it again)
      const { s, i } = this.risingBud(a.id)!;
      const pad = this.platformById(a.id)!;
      const x = Math.max(Math.max(s.x0, pad.x) + 4, Math.min(Math.min(s.x1, pad.x + pad.width) - 4, m.start!));
      sim.stand(x, pad.y);
      const top = s.y - s.rise!;
      let still = 0;
      for (let f = 0; f < 30 * 12 && pad.y > top + 0.5 && still < 75; f++) {
        const y0 = pad.y;
        sim.frame();
        this.frames++;
        still = Math.abs(pad.y - y0) > 0.01 || (sim.w4!.patience[i]?.level ?? 1) < 1 ? 0 : still + 1;
      }
      sim.stand(x, pad.y);
    } else if (a.kind === 'p') sim.stand(m.start!, a.y!);
    else if (a.kind === 'v') sim.climb(sim.vines.find((v) => v.id === a.id)!, m.h!);
    else if (a.kind === 'r') {
      const r = sim.ropes.find((q) => q.id === a.id)!;
      sim.hang(r, m.rx!, ropeYAt(r, m.rx!) + HANG_DROP);
    } else if (a.kind === 'l') sim.swing(sim.vines.find((v) => v.id === a.id)!, a.swing!);
    else if (a.kind === 'n') this.holdAt(this.netById(a.id)!, a.part!, m.nx!, m.h!);
    else {
      sim.fly(a.x!, a.y!, 0, -(m.swell ? this.platformById(a.id)!.swellV! : PHYS.bounceV), 1);
      sim.e.launched = true;
    }
    this.setPieces(a.kind === 'p' ? a.id : undefined, target?.kind === 'p' ? target.id : undefined); // (ENG-W5D)
    this.playTune(a.kind === 'p' ? a.id : undefined, target?.kind === 'p' ? target.id : undefined); // (ENG-W5E)
  }

  // ───────────── World 5's second half (ENG-W5D; REACH_W5) ─────────────

  private w5<T>(k: 'rude' | 'moon' | 'rooms'): T | null {
    return ((this.sim.e.w5 as unknown as Record<string, unknown> | null)?.[k] as T | undefined) ?? null;
  }

  /** a place a moonflower's breath brings and takes (w5Moon.ts), by its platform; null: none, or one that stays once it is lit */
  private moonOf(id: number | undefined): MoonPlace | null {
    const moon = REACH_W5.moon && id !== undefined ? this.w5<W5Moon>('moon') : null;
    for (const m of moon?.moons ?? []) if (!m.dark && !m.follow) for (const st of m.steps) if (st.petal === id || st.bark === id) return { m, st, petal: st.petal === id };
    return null;
  }

  /** is it away for now only: a leaf of the web's, a moonflower's step, what Dot has pulled out, a flower that stands (put back as he was put down) */
  private comes(id: number): boolean {
    if (this.padOf(id) || this.moonOf(id)) return true;
    const w = this.w5<{ view: { w: RudeRows } }>('rude')?.view.w;
    return !!w && ([...this.tugged].some((i) => w.tugs![i].step === id || (w.tugs![i].cloth !== undefined && w.cloths![w.tugs![i].cloth!].bare === id)) || [...this.bloomed].some((i) => w.thirsty![i].bloom === id));
  }

  /** the tugs Dot has done and the flowers that stand, for good on this side of them (w5RudePlay.ts puts them back only for a fall to before them) */
  private tugged = new Set<number>();
  private bloomed = new Set<number>();

  /**
   * World 5's pieces as they are when he sets off from here (`on`: what he stands on, `to`: what he goes for): what Dot has pulled out for him is
   * out; in a one-screen room it is the room he is in, just come in by its door; and he waits for the moonflowers: he goes in the part of their
   * breath that keeps both the step he is on and the one he goes for there the longest (a player watches and waits; that a careful child can
   * always leave each step in time is the rows' own check, w5Moon.ts moonHolds). From there on the engine plays
   */
  private setPieces(on: number | undefined, to: number | undefined) {
    const sim = this.sim, p = sim.p, w5 = sim.e.w5 as unknown as { roomPieces: Array<{ restartRoom(b: { x0: number; x1: number; y0: number; y1: number }, t: number): void }>; last: { x: number; y: number } } | null;
    if (!w5) return;
    const rooms = REACH_W5.rooms ? this.w5<W5Rooms>('rooms') : null;
    if (rooms) {
      const i = rooms.roomAt(p.x, p.y), me = rooms as unknown as { at: number; left: { room: number; t: number }; restart(i: number, h: { restart(b: unknown): void }): void };
      Object.assign(me, { at: i, left: { room: -1, t: 0 } });
      if (i >= 0) me.restart(i, { restart: (b) => { for (const q of w5.roomPieces) q.restartRoom(b as { x0: number; x1: number; y0: number; y1: number }, sim.t); } });
      w5.last = { x: p.x, y: p.y };
    }
    // (after the room: what he asked for in it he asked for since he came in)
    const rude = this.w5<{ tugs: TugState[]; thirsty: ThirstyState[]; placed: boolean; w: RudeRows; plats: Map<number, Platform>; cloths: Array<{ off: boolean }> }>('rude');
    if (rude && (this.tugged.size || this.bloomed.size)) {
      const there = (id: number | undefined, b: boolean) => { const q = id === undefined ? undefined : rude.plats.get(id); if (q) q.broken = !b; };
      rude.placed = false;
      for (const i of this.tugged) {
        const g = rude.w.tugs![i];
        rude.tugs[i] = { phase: 'out', t: 9, still: 0, near: 0 };
        there(g.step, true);
        if (g.cloth !== undefined) { rude.cloths[g.cloth].off = true; there(rude.w.cloths![g.cloth].soft, false); there(rude.w.cloths![g.cloth].bare, true); }
      }
      for (const i of this.bloomed) { rude.thirsty[i] = { ...rude.thirsty[i], up: 9 }; there(rude.w.thirsty![i].bloom, true); }
      w5.last = { x: p.x, y: p.y };
    }
    const moon = this.w5<W5Moon>('moon'), a = this.moonOf(on), b = this.moonOf(to);
    if (moon && (a || b)) {
      const s = isEasy() ? 'easy' : 'normal', all = [a, b].filter((q): q is MoonPlace => !!q);
      const holds = (t: number) => all.every((q) => { const w = breathAt(t, q.m.phase, q.m.turn ?? s); return q.petal ? w.petal : w.bark; });
      // (each flower's own clock, one started by its room included, moved on together: a wait. The longest time to come that keeps them all)
      const m0 = all[0].m, now = moon.clock(m0), T = breathOf(m0.turn ?? s);
      let best = 0, len = -1;
      for (let w = 0; w < T; w += 0.1) {
        let u = 0;
        while (u < T && holds(now + w + u)) u += 0.1;
        if (u > len + 0.05) { best = w; len = u; }
      }
      moon.t += best;
      (moon as unknown as { place(): void }).place();
      if (a?.petal && p.grounded) p.y = this.platformById(on!)!.y;
      w5.last = { x: p.x, y: p.y };
    }
  }

  /**
   * Dot's tug (w5Rude.ts Tug), asked for the way the game asks: from every reached floor it hangs over he stands still by its ribbon until
   * she has pulled the drawer out, or the cloth off. And the thirsty flower: he stays by it until the butler's pours have it standing. True
   * when one of them changed the way on
   */
  private workRude(): boolean {
    const rude = REACH_W5.tug ? this.w5<{ view: { w: RudeRows; tugs: readonly TugState[]; thirsty: readonly ThirstyState[] } }>('rude') : null;
    if (!rude) return false;
    const sim = this.sim, w = rude.view.w;
    let changed = false;
    const by = (x: number, y: number, reach: number) => [...this.reached.values()].find((q) => q.kind === 'p' && Math.abs(q.y! - y) < 4 && q.b! >= x - reach && q.a! <= x + reach);
    const stay = (x: number, y: number, reach: number, secs: number, done: () => boolean): boolean => {
      const a = by(x, y, reach);
      if (!a) return false;
      sim.stand(Math.max(a.a!, Math.min(a.b!, x)), a.y!);
      this.setPieces(a.id, undefined);
      for (let f = 0; f < secs / DT && !done() && !sim.died; f++) { sim.frame(); this.frames++; }
      if (done()) { this.openArea.clear(); changed = true; }
      return done();
    };
    (w.tugs ?? []).forEach((g, i) => {
      if (g.refuse || this.tugged.has(i) || !by(g.x, g.y, TUG.reach - 20)) return;
      if (stay(g.x, g.y, TUG.reach - 20, 20, () => tugOut(rude.view.tugs[i]))) this.tugged.add(i);
      this.notes.push(`tug ${g.id ?? i} at x ${Math.round(g.x)}: ${this.tugged.has(i) ? 'pulled' : 'NOT pulled'}`);
    });
    (w.thirsty ?? []).forEach((f, i) => {
      if (this.bloomed.has(i) || !by(f.x, f.y, 200)) return;
      if (stay(f.x, f.y, 200, 90, () => bloomUp(rude.view.thirsty[i]))) this.bloomed.add(i);
      this.notes.push(`the thirsty flower at x ${Math.round(f.x)}: ${this.bloomed.has(i) ? 'stands' : 'does NOT stand'}`);
    });
    return changed;
  }

  // ───────────── a move ─────────────

  /** where a move ended (a place), or that he fell to his death; `hit` when it reached the target */
  private run(from: Anchor, m: MoveSpec, target: Target): { end: Anchor | null; hit: boolean; died: boolean } {
    const sim = this.sim;
    this.trials++;
    this.placeAt(from, m, target);
    if (m.clock !== undefined) sim.vineClock = m.clock * TIMED.period;
    // (by way of her wake: he waits at the lip for her next blow and goes as it starts)
    const wake = m.via !== undefined ? this.wakeRow[m.via] : -1;
    const dive = wake >= 0 ? (sim.e as unknown as { pieces?: Array<{ kind: string; lifts?: (x: number, y: number) => boolean }> }).pieces?.find((q) => q.kind === 'dive') : undefined;
    // (her great dive needs no clock set: the move walks him on past its mark, and its wake blows within the move, MAX_FRAMES_VIA)
    if (wake >= 0 && !this.diveRows[wake].once) sim.t = nextWakeStart(this.diveRows[wake], sim.t);
    // [ENG-W5F] (by way of a pot: he goes as it starts to pour)
    const pot = m.via !== undefined ? this.steams[m.via - this.steamFrom] : undefined;
    const dare = pot ? ((sim.e as unknown as { pieces?: Array<{ kind: string }> }).pieces?.find((q) => q.kind === 'dare') as import('./pieces/darePiece.ts').DarePiece | undefined) : undefined;
    if (pot?.breath && dare) { const b = pot.breath; dare.steams[m.via! - this.steamFrom] = { ...newSteam(pot), t: b.rest + b.rattle + b.rise + steamPeriod(pot) - b.offset }; }
    const p = sim.p;
    const startVine = from.kind === 'v' || from.kind === 'l' ? from.id : -1;
    const startY = p.y;
    let air = -1; // frames since he left what he started on
    let pressed = false;
    let landedFor = 0;
    let end: Anchor | null = null;
    const c = target.c;
    // by way of warm air: 0 gliding to it, 1 riding it up, 2 drifting out to the aim
    const u = m.via !== undefined ? this.drafts[m.via] : undefined;
    let ride = u ? 0 : 2;
    let slow = 0;
    let limit = u || m.letBreak ? MAX_FRAMES_VIA : MAX_FRAMES;
    const feast = m.letBreak ? this.feast() : null;
    const eng = sim.e as unknown as { mossRide?: MossRide | null };
    let rodeLast = false;
    let lipPressed = false;
    /** left the moss in this move (thrown, or jumped off it) and not down yet */
    let offMoss = false;
    for (let f = 0; f < limit; f++) {
      // (on the moss: the slide plays itself, left and right do nothing on a slope; stopped on level moss he walks for the aim. The move
      //  goes on while he rides (MOSS_FRAMES more at most), and thrown off a lip a gliding move presses then and holds)
      const riding = !!eng.mossRide;
      if (riding) {
        if (limit < MAX_FRAMES + MOSS_FRAMES) limit = MAX_FRAMES + MOSS_FRAMES;
        const pad: Pad = {};
        const want = Math.max(-PHYS.maxRun, Math.min(PHYS.maxRun, (m.aim - p.x) * 4));
        if (want - p.vx > 30) pad.right = true;
        else if (want - p.vx < -30) pad.left = true;
        // (a gliding move that presses at the lip: the next step, on a copy, throws him; Jump pressed now, held from here)
        if (m.glide && m.lip === 'press' && !lipPressed && mossStep(this.mossPaths, { ...eng.mossRide! }, { dir: pad.right ? 1 : pad.left ? -1 : 0, easy: isEasy() }, DT).kind === 'air') {
          pad.press = true;
          pad.jump = true;
          lipPressed = true;
        }
        sim.frame(pad);
        this.frames++;
        if (air < 0) air = 0;
        landedFor = 0;
        rodeLast = !lipPressed;
        offMoss = !eng.mossRide && !p.grounded;
        if (c && c.collected) return { end: null, hit: true, died: false };
        if (sim.died) return { end: null, hit: false, died: true };
        if (p.grounded && !eng.mossRide && sim.standingOn >= 0) {
          const pl = this.platformById(sim.standingOn);
          if (pl) { end = this.standAnchor(pl, p.x); break; }
        }
        continue;
      }
      if (rodeLast && m.glide && m.lip !== 'press' && !p.grounded) {
        // (thrown off the moss: the press at the lip, held from here)
        rodeLast = false;
        sim.frame({ press: true, jump: true });
        this.frames++;
        air = 1;
        continue;
      }
      rodeLast = false;
      if (p.grounded) offMoss = false;
      const pad: Pad = {};
      const steer = (aim: number) => {
        // (flung off the moss: the engine keeps a moss throw's speed unless pressed against (engine.ts mossCarry). Short of a floor he is
        //  going to, nothing is pressed; past its edge, or for a pickup, his own speed is the cap, not his run's, so he brakes only where
        //  he would overshoot. Capped at run speed, the way back was pressed against the throw and he fell short of a gap the engine
        //  crosses: 4-7's 680 px leaf gap, ENG-MOSSEND)
        if (offMoss && target.kind !== 'c' && (aim - p.x) * p.vx > 0 && (p.vx > 0 ? p.x < target.x0 : p.x > target.x1)) return;
        const cap = offMoss ? Math.max(PHYS.maxRun, Math.abs(p.vx)) : PHYS.maxRun;
        const want = Math.max(-cap, Math.min(cap, (aim - p.x) * 4));
        const d = want - p.vx;
        if (d > 30) pad.right = true;
        else if (d < -30) pad.left = true;
      };
      const aimNow = u && ride < 2 ? (u.x0 + u.x1) / 2 : m.aim;
      if (air < 0) {
        // the start: get going
        if (m.letBreak) {
          // (he stands still till it breaks under him)
        } else if (from.kind === 'p') {
          if (m.dir > 0) pad.right = true;
          else if (m.dir < 0) pad.left = true;
          else if (m.takeoff === null) steer(aimNow);
          if (m.grab) pad.up = true;
          if (m.takeoff !== null && !pressed && (m.dir === 0 || (m.dir > 0 ? p.x >= m.takeoff! - 1 : p.x <= m.takeoff! + 1))) {
            pad.press = true;
            pressed = true;
          }
        } else if (from.kind === 'v') {
          if (m.dir > 0) pad.right = true;
          else if (m.dir < 0) pad.left = true;
          if (m.exit === 'leap' && f >= 1 && !pressed) {
            pad.press = true;
            pressed = true;
          } else if (m.exit === 'vault') pad.up = true;
          else if (m.exit === 'down') {
            pad.down = true;
            pad.left = pad.right = false;
          }
        } else if (from.kind === 'n') {
          // (off a net: a jump leaps off, up at its top vaults onto a ledge there, down at its foot lets go; across takes the net beside)
          if (m.dir > 0) pad.right = true;
          else if (m.dir < 0) pad.left = true;
          if (m.exit === 'leap' && f >= 1 && !pressed) {
            pad.press = true;
            pressed = true;
          } else if (m.exit === 'vault') pad.up = true;
          else if (m.exit === 'down') {
            pad.down = true;
            pad.left = pad.right = false;
          }
        } else if (from.kind === 'r') {
          if (m.dir > 0) pad.right = true;
          else if (m.dir < 0) pad.left = true;
          if (m.exit === 'leap' && f >= 9 && !pressed) {
            pad.press = true;
            pressed = true;
          } else if (m.exit === 'down' && f >= 9) {
            pad.down = true;
            pad.left = pad.right = false;
          }
        } else if (from.kind === 'l') {
          if (m.dir > 0) pad.right = true;
          else if (m.dir < 0) pad.left = true;
          if (f >= (m.wait ?? 0) + 8 && !pressed) {
            pad.press = true;
            if (m.exit === 'drop') pad.down = true;
            pressed = true;
          }
        } else {
          steer(aimNow);
          pad.jump = true;
        }
      } else if (feast && !offMoss) {
        // (falling with the broken cookie: nothing to press till the jelly throws him)
      } else {
        // in the air: steer for where he is going, the second jump, the leaf (Jump held), up held for a trunk or a rope
        steer(aimNow);
        pad.jump = m.glide || p.vy < 0 || (m.dbl !== undefined && air < m.dbl);
        if (m.dbl !== undefined) {
          if (air === m.dbl - 1) pad.jump = false;
          if (air === m.dbl) pad.press = true;
        }
        if (m.up || m.grab) pad.up = true;
      }
      sim.frame(pad);
      this.frames++;
      if (air < 0 && !p.grounded && !p.climbing && !p.hanging && !p.isVineSwinging) air = 0;
      else if (air >= 0) air++;
      // (the jelly's throw: his speed over the cliff is kept unless pressed against, as a moss throw's is)
      if (feast?.st.fling && !offMoss) { offMoss = true; air = 1; }
      if (u && ride < 2) {
        const inside = dare ? dare.lifts(p.x, p.y - 32) : wake >= 0 ? !!dive?.lifts?.(p.x, p.y - 32) : sim.w4!.inUpdraft(p.x, p.y - 32);
        if (ride === 0 && inside) ride = 1;
        if (ride === 1) {
          slow = inside && p.vy > -25 ? slow + 1 : 0;
          if (slow >= 6 || p.y - 32 < u.top + 6 || (!inside && air > 40)) ride = 2;
        }
      }
      if (c && c.collected) return { end: null, hit: true, died: false };
      if (sim.died) return { end: null, hit: false, died: true };
      // caught something: a net (the part of it he holds), a trunk, a liana, a rope
      if (p.climbing && p.netId !== undefined) {
        const n = this.netById(p.netId);
        const na = n ? this.netAnchor(n, p.x, p.y) : null;
        if (na && na.key !== from.key) {
          end = na;
          break;
        }
      }
      if (p.climbing && p.netId === undefined && (air >= 0 || from.kind !== 'v')) {
        const v = sim.e.nearTreeVine as Vine | null;
        if (v && v.id !== startVine) {
          end = { key: `v${v.id}`, kind: 'v', id: v.id };
          break;
        }
      }
      if (p.isVineSwinging && (air >= 0 || from.kind !== 'l')) {
        const vid = p.swingVineId!;
        if (vid !== startVine || air > 20) {
          end = { key: `l${vid}`, kind: 'l', id: vid, swing: sim.swingState() };
          break;
        }
      }
      if (p.hanging && air >= 0 && !(from.kind === 'r' && sim.e.ropeId === from.id && air < 6)) {
        const r = sim.ropes.find((q) => q.id === sim.e.ropeId);
        if (r) {
          end = { key: `r${r.id}`, kind: 'r', id: r.id };
          break;
        }
      }
      if (p.bounce && p.bounce.t < DT * 1.5 && air >= 0) {
        const mush = sim.platforms.find((q) => q.type === 'bouncy' && p.x + 12 > q.x && p.x - 12 < q.x + q.width && Math.abs(p.y - q.y) < 30);
        if (mush && !(from.kind === 'b' && from.id === mush.id) && !(m.letBreak && offMoss)) {
          end = { key: `b${mush.id}`, kind: 'b', id: mush.id, x: p.x, y: mush.y };
          break;
        }
      }
      if (p.grounded && (air >= 0 || from.kind !== 'p')) {
        if (++landedFor >= 2 && sim.standingOn >= 0) {
          const pl = this.platformById(sim.standingOn);
          if (pl) end = this.standAnchor(pl, p.x);
          break;
        }
      } else landedFor = 0;
      if (air > limit - 40) break;
      // well below both where he started and where he is going, and still falling: this move has missed (wherever he lands is
      // found by a move aimed there)
      if (this.early && air > 0 && p.vy > 0 && !u && !m.letBreak && p.y > Math.max(target.kind === 'c' ? target.y + 54 : target.y, startY) + 90) break;
    }
    if (c && c.collected) return { end: null, hit: true, died: false };
    return { end, hit: !!end && this.hits(end, target), died: false };
  }

  /** did getting to this place reach the target? */
  private hits(end: Anchor, t: Target): boolean {
    if (t.kind === 'p') return end.kind === 'p' && end.id === t.id && end.b! >= t.x0 - 6 && end.a! <= t.x1 + 6;
    return end.key === t.key;
  }

  // ───────────── which moves to try ─────────────

  /** the best rise he could get from a place (px), with a little to spare */
  private rise(a: Anchor): number {
    // (measured in the engine: a double jump at its best lifts his feet 166 px; a leap off a trunk and a second jump about as much)
    if (a.kind === 'b') return 330;
    if (a.kind === 'l') return 420;
    if (a.kind === 'r') return 175;
    return 185;
  }

  /** where a move from this place starts, for the bound: its height, and its x range */
  private from(a: Anchor, t: Target): { fy: number; x0: number; x1: number } {
    const sim = this.sim;
    if (a.kind === 'p') return { fy: a.y!, x0: a.a!, x1: a.b! };
    if (a.kind === 'v') {
      const v = sim.vines.find((q) => q.id === a.id)!;
      return { fy: Math.max(v.topY - 12, Math.min(v.bottomY, t.y + 60)), x0: v.x, x1: v.x };
    }
    if (a.kind === 'r') {
      const r = sim.ropes.find((q) => q.id === a.id)!;
      return { fy: r.y + HANG_DROP, x0: r.x0, x1: r.x1 };
    }
    if (a.kind === 'l') {
      const v = sim.vines.find((q) => q.id === a.id)!;
      return { fy: v.topY + (a.swing?.len ?? 100), x0: v.x - 140, x1: v.x + 140 };
    }
    if (a.kind === 'n') return { fy: Math.max(a.top!, Math.min(a.bottom!, t.y + 60)), x0: a.a!, x1: a.b! };
    return { fy: a.y!, x0: a.x!, x1: a.x! };
  }

  /** the furthest a jump or a glide carries him across, for a target dy px above (the model's numbers, generously) */
  private far(dy: number): number {
    const d = Math.max(-1800, Math.min(140, dy));
    return Math.max(reachJump(d, true), this.hasGlide ? reachGlide(d, true) : -1, reachJump(d, false));
  }

  /** the highest point of a target that counts (feet height) */
  private targetTop(t: Target, fy: number): number {
    if (t.kind === 'c') return t.y + 54;
    if (t.kind === 'v' || t.kind === 'l') return Math.min(t.bottom! + 25, Math.max(t.top! - 12, fy));
    if (t.kind === 'r') return t.y + 70;
    if (t.kind === 'n') return Math.min(t.bottom!, Math.max(t.top!, fy));
    return t.y;
  }

  /** could a plain move (no warm air) from this place plausibly get to that target? (generous: the model's furthest reach, and more) */
  private boundPlain(a: Anchor, t: Target): boolean {
    const { fy, x0, x1 } = this.from(a, t);
    const dy = fy - this.targetTop(t, fy);
    if (dy > this.rise(a)) return false;
    const gap = Math.max(0, t.x0 - x1, x0 - t.x1);
    if (gap === 0) return true;
    const r = this.far(dy);
    const extra = a.kind === 'l' ? 260 : a.kind === 'b' ? 120 : a.kind === 'v' || a.kind === 'n' ? 80 : 40;
    return r >= 0 ? gap <= r * 1.15 + extra : dy < 0 && gap <= 700;
  }

  /** the warm air a glide from this place could ride to the target */
  private viaDrafts(a: Anchor, t: Target): number[] {
    if (!this.hasGlide || !this.drafts.length || a.kind === 'l') return [];
    const { fy, x0, x1 } = this.from(a, t);
    const deep = this.sim.stage.deepFall;
    const out: number[] = [];
    this.drafts.forEach((u, i) => {
      // in: a glide down to its bottom; out: a glide from its top
      const gapIn = Math.max(0, u.x0 - x1, x0 - u.x1);
      // (warm air whose top is deeper under him than the stage's deep fall is reached only by falling into the mist first)
      if (deep !== undefined && u.top - fy > deep) return;
      if (u.bottom < fy - 40 || gapIn > this.far(fy - (u.bottom - 40)) * 1.15 + 60) return;
      const hover = u.top + 36;
      const dyOut = hover - this.targetTop(t, hover);
      if (dyOut > 120) return;
      const gapOut = Math.max(0, t.x0 - u.x1, u.x0 - t.x1);
      if (gapOut > this.far(dyOut) * 1.15 + 60) return;
      out.push(i);
    });
    return out;
  }

  /** THE MOSS SLIDE (mossSlide.ts): the stage's runs, and per standing place the platforms a slide from it can bring him to (mossReach.ts
   *  mossOutcomes, the level check's own flight of the slide: the engine then plays each move, this only says which are worth trying) */
  private readonly mossPaths: MossPath[];
  private readonly mossTo = new Map<string, Set<number>>();
  private viaMoss(a: Anchor, t: Target): boolean {
    if (!this.mossPaths.length || a.kind !== 'p') return false;
    let to = this.mossTo.get(a.key);
    if (!to) {
      const sim = this.sim, A = a.a!, B = a.b!, y = a.y!;
      const floors: ReachFloor[] = sim.platforms.filter((q) => !q.broken && q.type !== 'bouncy').map((q) => ({ key: String(q.id), x: q.x, y: q.y, width: q.width }));
      const entries = [];
      for (const [i, m] of this.mossPaths.entries()) {
        const P = m.run.pts;
        if (Math.abs(P[0].x - B) < 3 && Math.abs(P[0].y - y) < 1) entries.push({ run: i, s: 0.5, v: PHYS.maxRun * Math.cos(mossAt(m, 0.5).a) });
        if (Math.abs(P[P.length - 1].x - A) < 3 && Math.abs(P[P.length - 1].y - y) < 1) entries.push({ run: i, s: m.len - 0.5, v: -PHYS.maxRun * Math.cos(mossAt(m, m.len - 0.5).a) });
        // (off either end onto a run under it: on where the surface is under the end)
        for (const ex of [A, B]) if (ex > m.x0 && ex < m.x1 && mossAt(m, mossS(m, ex)).y > y) entries.push({ run: i, s: mossS(m, ex), v: (ex === B ? 1 : -1) * PHYS.maxRun * 0.8 });
      }
      const atEnd = (run: number, end: 0 | 1) => {
        const P = this.mossPaths[run].run.pts, q = end === 0 ? P[0] : P[P.length - 1];
        const f = sim.platforms.find((p) => !p.broken && Math.abs(p.y - q.y) < 1 && q.x >= p.x - 1 && q.x <= p.x + p.width + 1);
        return f ? String(f.id) : null;
      };
      const out = entries.length ? mossOutcomes(this.mossPaths, floors, entries, atEnd, { easy: isEasy(), leaf: this.hasGlide, bodyW: sim.p.width, foot: sim.stage.config.levelHeight + 100, deep: sim.stage.deepFall ?? Infinity, lift: (x, yy) => !!sim.w4?.inUpdraft(x, yy) }) : new Set<string>();
      this.mossTo.set(a.key, (to = new Set([...out].map(Number))));
    }
    if (!to.size) return false;
    if (t.kind === 'p') return t.id !== undefined && to.has(t.id);
    // (a pickup: near a platform the slide reaches, or over a run he can come onto from here)
    return [...to].some((id) => { const q = this.platformById(id); return !!q && t.x0 <= q.x + q.width + 150 && t.x1 >= q.x - 150 && q.y - t.y >= -14 && q.y - t.y <= 190; })
      || this.mossPaths.some((m) => t.x0 >= m.x0 && t.x0 <= m.x1 && mossAt(m, mossS(m, t.x0)).y - t.y <= 130);
  }

  private bound(a: Anchor, t: Target): boolean {
    // (a target deeper under him than the stage's deep fall is past a fall into the mist (w4Play deepFall: measured from the ground he
    // last stood on, and riding warm air touches no ground), never a way down: without this, 4-7's ledges a tier or two above counted
    // as near a ledge below, used up its tries, and the ledge right before it was never let try)
    const deep = this.sim.stage.deepFall;
    if (deep !== undefined) {
      const { fy } = this.from(a, t);
      if (this.targetTop(t, fy) - fy > deep) return false;
    }
    return this.boundPlain(a, t) || this.viaDrafts(a, t).length > 0 || this.viaMoss(a, t) || this.viaDrop(a, t);
  }

  /**
   * the moves to try from a place toward a target, best guesses first. Toward a liana from anywhere but another liana, each move is tried
   * at several moments of the vines' swing (they swing on their own, physics.ts: a player waits for the vine to come); from a liana the
   * swing's own clock carries over, and the moments to let go are the choice
   */
  private moves(a: Anchor, t: Target): MoveSpec[] {
    const raw = this.movesFrom(a, t);
    if (t.kind !== 'l' || a.kind === 'l') return raw;
    const out: MoveSpec[] = [];
    for (const m of raw) for (let k = 0; k < SWING_MOMENTS; k++) out.push({ ...m, clock: k / SWING_MOMENTS });
    return out;
  }

  private movesFrom(a: Anchor, t: Target): MoveSpec[] {
    const out: MoveSpec[] = [];
    const glides = this.hasGlide ? [true, false] : [false];
    const sim = this.sim;
    const point = t.kind === 'c' || t.kind === 'v' || t.kind === 'l';
    const aimFor = (fromX: number) => (point ? (t.x0 + t.x1) / 2 : Math.max(t.x0 + 26, Math.min(t.x1 - 26, fromX)));
    const up = t.kind === 'v' || t.kind === 'r';
    // (toward a net: Up held all the way, standing or in the air, so the engine's grab takes it as his hands come inside it)
    const grab = t.kind === 'n' ? true : undefined;
    const plain = this.boundPlain(a, t);
    const via = this.viaDrafts(a, t);
    if (a.kind === 'p') {
      const A = a.a!, B = a.b!;
      const cx = (t.x0 + t.x1) / 2;
      const dir: -1 | 0 | 1 = t.x0 > B ? 1 : t.x1 < A ? -1 : 0;
      const higher = this.targetTop(t, a.y!) < a.y! - 60;
      const dbls = higher ? [10, 7, 13, 4, 16, 20, undefined] : [undefined, 10, 6, 14, 3, 18, 24];
      const takeoffs: Array<{ start: number; takeoff: number | null; dir: -1 | 0 | 1; aim?: number }> = [];
      const clampAB = (x: number) => Math.max(A, Math.min(B, x));
      if (dir !== 0) {
        const edge = dir > 0 ? B : A;
        // (a stretch narrower than the list, a slot between two blocks, still gets its jumps: from wherever it allows)
        const tks = [...new Set([2, 14, 34, 64, 110, 180, 260].map((k) => Math.round(clampAB(edge - dir * k))))];
        for (const tk of tks) takeoffs.push({ start: clampAB(tk - dir * 40), takeoff: tk, dir });
        takeoffs.push({ start: clampAB(edge - dir * 60), takeoff: null, dir });
      } else {
        if (t.y > a.y! + 30 && t.x0 < A - 30 && t.x1 > B + 30) {
          // below and wider than this ledge: off either end, walking or with a jump, and down past it
          takeoffs.push({ start: clampAB(A + 30), takeoff: null, dir: -1, aim: A - 60 });
          takeoffs.push({ start: clampAB(B - 30), takeoff: null, dir: 1, aim: B + 60 });
          takeoffs.push({ start: clampAB(A + 40), takeoff: clampAB(A + 2), dir: -1, aim: A - 90 });
          takeoffs.push({ start: clampAB(B - 40), takeoff: clampAB(B - 2), dir: 1, aim: B + 90 });
        } else {
          // overhead or across: jump from under it, or run in from either side
          const under = clampAB(cx);
          takeoffs.push({ start: under, takeoff: under, dir: 0 });
          for (const off of [-90, 90, -170, 170, -40, 40]) {
            const tk = clampAB(cx + off);
            const d: -1 | 1 = off < 0 ? 1 : -1;
            takeoffs.push({ start: clampAB(tk - d * 40), takeoff: tk, dir: d });
          }
          if (t.y > a.y! + 30) {
            // below: walk off the ends
            takeoffs.unshift({ start: clampAB(A + 30), takeoff: null, dir: -1 }, { start: clampAB(B - 30), takeoff: null, dir: 1 });
          }
        }
      }
      // (a net over or beside this ledge: first walked to and taken with Up, no jump)
      if (grab && plain) {
        const nx = clampAB(Math.max(t.x0, Math.min(t.x1, (A + B) / 2)));
        out.push({ start: clampAB(nx - (dir || 1) * 40), takeoff: null, dir: 0, glide: false, aim: Math.max(t.x0, Math.min(t.x1, nx)), up, grab });
      }
      if (plain) for (const d of dbls) for (const g of glides) for (const tk of takeoffs) out.push({ start: tk.start, takeoff: tk.takeoff, dir: tk.dir, dbl: d, glide: g, aim: tk.aim ?? aimFor(tk.takeoff ?? tk.start), up, grab });
      // by way of warm air: off the end nearer it, gliding all the way
      const viaMoves: MoveSpec[] = [];
      for (const i of via) {
        const u = this.drafts[i];
        const ux = (u.x0 + u.x1) / 2;
        const d: -1 | 1 = ux > (A + B) / 2 ? 1 : -1;
        const edge = d > 0 ? B : A;
        for (const k of [2, 30, 80]) for (const db of [undefined, 10]) viaMoves.push({ start: clampAB(edge - d * (k + 40)), takeoff: clampAB(edge - d * k), dir: d, dbl: db, glide: true, aim: aimFor(ux), via: i });
        viaMoves.push({ start: clampAB(edge - d * 60), takeoff: null, dir: d, glide: true, aim: aimFor(ux), via: i });
        // (a pot on his own floor, away from its ends: a run at it and up into it, the leaf held; 5-5, ENG-W5D)
        if (REACH_W5.pot && i >= this.steamFrom && ux > A + 90 && ux < B - 90) {
          const on: MoveSpec[] = [];
          for (const db of [undefined, 10]) for (const e of [1, -1] as const) on.push({ start: clampAB(ux - e * 120), takeoff: clampAB(ux - e * 60), dir: e, dbl: db, glide: true, aim: aimFor(ux), via: i });
          viaMoves.unshift(...on);
        }
      }
      // by way of the moss: walked off either end onto the slide, the leaf held or not (the slide plays itself; at a lip a held move
      // presses as it is thrown: run())
      const mossMoves: MoveSpec[] = [];
      if (this.viaMoss(a, t)) {
        for (const d of [1, -1] as const) for (const g of glides) for (const lip of g ? (['press', 'thrown'] as const) : [undefined]) {
          mossMoves.push({ start: clampAB((d > 0 ? B : A) - d * 60), takeoff: null, dir: d, glide: g, aim: aimFor(d > 0 ? B : A), moss: true, lip });
        }
      }
      // (let it break: still on the cookie's middle, or toward either end of it; then a bare throw, a second jump, the leaf)
      const dropMoves: MoveSpec[] = [];
      if (this.viaDrop(a, t)) for (const g of glides.slice().reverse()) for (const d of [undefined, 14, 22]) for (const k of [0.5, 0.25, 0.75]) dropMoves.push({ start: A + (B - A) * k, takeoff: null, dir: 0, dbl: d, glide: g, aim: aimFor((A + B) / 2), letBreak: true });
      // (warm air first when nothing plain reaches it in the model)
      return plain ? [...out.slice(0, 8), ...viaMoves, ...mossMoves, ...dropMoves, ...out.slice(8)] : [...viaMoves, ...mossMoves, ...dropMoves];
    }
    if (a.kind === 'v') {
      const v = sim.vines.find((q) => q.id === a.id)!;
      const cx = (t.x0 + t.x1) / 2;
      const dir: -1 | 1 = cx >= v.x ? 1 : -1;
      const ty = t.kind === 'c' ? t.y + 20 : t.y;
      const hs = [...new Set([ty + 30, ty - 20, ty + 90, ty + 160, ty - 90, v.topY, v.bottomY, (v.topY + v.bottomY) / 2].map((h) => Math.round(Math.max(v.topY - 4, Math.min(v.bottomY + 4, h)))))];
      for (const d of [8, undefined, 4, 12, 16, 22]) for (const g of glides) for (const h of hs) for (const ex of ['leap', 'hop'] as const) out.push({ h, exit: ex, dir, dbl: d, glide: g, aim: aimFor(v.x), up });
      const ends: MoveSpec[] = [];
      for (const g of glides) for (const d of [undefined, 8]) {
        ends.push({ h: v.topY, exit: 'vault', dir, dbl: d, glide: g, aim: aimFor(v.x), up });
        ends.push({ h: v.bottomY, exit: 'down', dir, dbl: d, glide: g, aim: aimFor(v.x), up });
      }
      return [...out.slice(0, 6), ...ends, ...out.slice(6)];
    }
    if (a.kind === 'n') {
      const n = this.netById(a.id)!;
      const cx = (t.x0 + t.x1) / 2;
      const ty = t.kind === 'c' ? t.y + 20 : t.y;
      const clampX = (x: number) => Math.round(Math.max(a.a!, Math.min(a.b!, x)));
      const clampY = (y: number) => Math.round(Math.max(a.top!, Math.min(a.bottom!, y)));
      const xs = [...new Set([clampX(cx), a.a!, a.b!, clampX((a.a! + a.b!) / 2)])];
      const hs = [...new Set([ty + 30, ty - 20, ty + 90, a.top!, a.bottom!, (a.top! + a.bottom!) / 2].map(clampY))];
      const toward = (nx: number): -1 | 0 | 1 => (cx > nx + 4 ? 1 : cx < nx - 4 ? -1 : 0);
      const ends: MoveSpec[] = [];
      // (the way off it the target asks for first: up over its top to a ledge above, down its foot to one below, across to a net beside)
      const above = this.targetTop(t, a.top!) < a.top! + 30;
      for (const nx of xs) {
        const vault: MoveSpec = { nx, h: a.top!, exit: 'vault', dir: toward(nx), glide: false, aim: aimFor(nx), up, grab };
        const down: MoveSpec = { nx, h: a.bottom!, exit: 'down', dir: 0, glide: false, aim: aimFor(nx), up, grab };
        ends.push(...(above ? [vault, down] : [down, vault]));
      }
      for (const side of [-1, 1] as const) {
        const nx = side < 0 ? a.a! : a.b!;
        if ((side < 0 ? n.x0 : n.x1) === nx && this.nets().some((q) => q !== n && !q.off && (side < 0 ? Math.abs(q.x1 - n.x0) <= 4 : Math.abs(q.x0 - n.x1) <= 4))) {
          for (const h of hs.slice(0, 3)) ends.unshift({ nx, h, exit: 'across', dir: side, glide: false, aim: aimFor(nx), up, grab });
        }
      }
      const leaps: MoveSpec[] = [];
      for (const d of [8, undefined, 4, 12, 16, 22]) for (const g of glides) for (const h of hs) for (const nx of xs) leaps.push({ nx, h, exit: 'leap', dir: toward(nx) || (cx >= nx ? 1 : -1), dbl: d, glide: g, aim: aimFor(nx), up, grab });
      return [...ends.slice(0, 3), ...leaps.slice(0, 5), ...ends.slice(3), ...leaps.slice(5)];
    }
    if (a.kind === 'r') {
      const r = sim.ropes.find((q) => q.id === a.id)!;
      const cx = (t.x0 + t.x1) / 2;
      const xs = [...new Set([Math.max(r.x0, Math.min(r.x1, cx)), r.x0, r.x1, (r.x0 + r.x1) / 2].map(Math.round))];
      for (const d of [undefined, 8, 4, 12, 16]) for (const g of glides) for (const rx of xs) {
        const dir: -1 | 1 = cx >= rx ? 1 : -1;
        out.push({ rx, exit: 'leap', dir, dbl: d, glide: g, aim: aimFor(rx), up });
        out.push({ rx, exit: 'down', dir, dbl: d, glide: g, aim: aimFor(rx), up });
      }
      for (const g of glides) for (const dir of [-1, 1] as const) out.push({ rx: dir > 0 ? r.x1 - 2 : r.x0 + 2, exit: 'end', dir, glide: g, aim: aimFor(dir > 0 ? r.x1 : r.x0), up });
      return out;
    }
    if (a.kind === 'l') {
      const v = sim.vines.find((q) => q.id === a.id)!;
      const cx = (t.x0 + t.x1) / 2;
      const dir: -1 | 1 = cx >= v.x ? 1 : -1;
      // the moments to let go, the sweet spot first (the swing is stepped on a copy to find them)
      const waits: Array<{ w: number; sweet: boolean }> = [];
      // (over a whole swing of the vine)
      for (let w = 0; w < Math.round(TIMED.period / DT); w += 2) {
        const s = { ...a.swing! };
        for (let i = 0; i < w + 8; i++) swingStep(s, v, DT, dir);
        waits.push({ w, sweet: inSweetSpot(s, dir) });
      }
      waits.sort((x, y) => Number(y.sweet) - Number(x.sweet));
      for (const d of [undefined, 8, 4, 12, 18]) for (const g of glides) for (const { w } of waits) out.push({ wait: w, exit: 'leap', dir, dbl: d, glide: g, aim: aimFor(v.x), up });
      for (const { w } of waits.slice(0, 12)) out.push({ wait: w, exit: 'drop', dir, glide: false, aim: aimFor(v.x), up });
      return out;
    }
    for (const d of [undefined, 8, 4, 12, 16, 20]) for (const g of glides) out.push({ dir: 0, dbl: d, glide: g, aim: aimFor(a.x!), up });
    // (off a bridge's jelly as it swells, the second jump at the top of its throw: the higher way, tried first for a pickup)
    const row = REACH_FEAST.swell ? this.feast()?.row.bridges.find((b) => b.ids.includes(a.id) && b.ids.some((q) => q !== a.id && this.reached.has(`b${q}`))) : undefined;
    if (row && this.platformById(a.id)?.swellV) {
      const high: MoveSpec[] = [];
      for (const d of [14, 11, 17, 8, 20, undefined]) for (const g of [false, ...glides.filter(Boolean)]) high.push({ dir: 0, dbl: d, glide: g, aim: aimFor(a.x!), up, swell: true });
      return t.kind === 'c' ? [...high, ...out] : [...out, ...high];
    }
    return out;
  }

  /** every place not reached yet: each platform's parts not walked yet (and not buried under a block), trunks, lianas, ropes, mushrooms */
  private openTargets(): Target[] {
    const sim = this.sim;
    this.wholeCrumble();
    const out: Target[] = [];
    for (const pl of sim.platforms) {
      // (a closing orchid shut just now opens again: it is still somewhere to get to)
      if (pl.broken && pl.art !== 'orchid' && !this.comes(pl.id)) continue; // (nor a leaf of the web's, ENG-W5E; nor what else of World 5's comes and goes, ENG-W5D)
      if (pl.type === 'bouncy') {
        if (!this.reached.has(`b${pl.id}`)) out.push({ key: `b${pl.id}`, kind: 'b', x0: pl.x, x1: pl.x + pl.width, y: pl.y, id: pl.id });
        continue;
      }
      const walked = this.stretches.get(pl.id) ?? [];
      for (const [x0, x1] of this.standable(pl)) {
        let parts: Array<[number, number]> = [[x0, x1]];
        for (const s of walked) parts = parts.flatMap(([a, b]) => (s.b + 6 <= a || s.a - 6 >= b ? [[a, b] as [number, number]] : ([[a, s.a - 6], [s.b + 6, b]] as Array<[number, number]>).filter(([p, q]) => q - p >= STAND_MIN)));
        for (const [a, b] of parts) out.push({ key: `p${pl.id}@${Math.round(a)}`, kind: 'p', x0: a, x1: b, y: pl.y, id: pl.id });
      }
    }
    for (const v of sim.vines) {
      const k = v.vineType === 'swing_liana' ? 'l' : 'v';
      if (!this.reached.has(`${k}${v.id}`)) out.push({ key: `${k}${v.id}`, kind: k, x0: v.x, x1: v.x, y: v.bottomY, top: v.topY, bottom: v.bottomY });
    }
    for (const r of sim.ropes) if (!this.reached.has(`r${r.id}`)) out.push({ key: `r${r.id}`, kind: 'r', x0: r.x0, x1: r.x1, y: r.y });
    for (const n of this.nets()) {
      if (n.off) continue;
      this.partsOf(n).boxes.forEach((b, i) => {
        const key = `n${n.id}.${i}`;
        if (!this.reached.has(key)) out.push({ key, kind: 'n', x0: b.x0, x1: b.x1, y: b.bottom, top: b.top, bottom: b.bottom });
      });
    }
    return out;
  }

  private stillOpen(t: Target): boolean {
    if (t.kind === 'p') {
      for (const s of this.stretches.get(t.id!) ?? []) if (s.b + 6 > t.x0 && s.a - 6 < t.x1) return false;
      return true;
    }
    return !this.reached.has(t.key);
  }

  /** try the moves from one place to one target; true when it got there */
  private tryTarget(a: Anchor, t: Target, limit = this.opts.perTarget): boolean {
    const tried = this.failed.get(a.key) ?? new Set<string>();
    if (tried.has(t.key)) return false;
    // (a target not reached yet also counts as got to when a move lands on it by the way, or walks onto it)
    const open = t.kind !== 'c' && this.stillOpen(t);
    let i = 0;
    for (const m of this.moves(a, t).filter((q) => !this.opts.single || q.dbl === undefined).slice(0, limit)) {
      this.prepareTime(a, t, m);
      const f0 = this.frames;
      const r = this.run(a, m, t);
      if (r.died) this.deaths.add(a.key);
      if (r.end) this.add(r.end, a.key);
      this.flushPending();
      if (r.hit || (open && !this.stillOpen(t))) {
        this.stats.hitAt[Math.min(i, 63)]++;
        this.stats.hitFrames += this.frames - f0;
        return true;
      }
      this.stats.missFrames += this.frames - f0;
      i++;
    }
    this.stats.gaveUp++;
    tried.add(t.key);
    this.failed.set(a.key, tried);
    return false;
  }

  /** the moment to move: a calm spell in any wind nearby (a player can wait for these) */
  private prepareTime(a: Anchor, target?: Target, m?: MoveSpec) {
    const sim = this.sim;
    const x = a.kind === 'p' ? (a.a! + a.b!) / 2 : a.x ?? sim.p.x;
    // (a surging fall counts when the move goes through its water: from where he sets off, by his take-off, to where he aims to come down,
    //  his body's half either side; without a move, any within 900 px. Two surges side by side half a beat apart are never quiet together,
    //  and a player climbs one in its own quiet spell and waits on the dry ledge between: 4-3's last terraces. Not the whole target: a
    //  ledge that runs on into the next fall's water is landed on short of it)
    const span = m && target ? [m.start, m.takeoff ?? undefined, m.aim].filter((v): v is number => typeof v === 'number') : [];
    const crosses = (w: { x: number; width: number }) => (span.length ? w.x < Math.max(...span) + 19 && w.x + w.width > Math.min(...span) - 19 : Math.abs(w.x - x) < 900);
    const zones = (sim.stage.zones ?? []).filter((z) => z.kind === 'wind' && z.x0 < x + 1200 && z.x1 > x - 1200);
    const surges: Array<{ surge: { pour: number; ease: number; quiet: number; offset: number } }> = (sim.w4?.w4?.falls ?? []).filter((w: { surge?: unknown; plug?: unknown; x: number; width: number }) => w.surge && !w.plug && crosses(w));
    if (!zones.length && !surges.length) return;
    // how long it stays calm from t: until the next gust blows (its warning is still calm)
    const calmFor = (t: number) => {
      let m = 4;
      for (const z of zones) {
        const s = cyclePos(t, z.offset, z.period);
        const quiet = z.period - z.active;
        m = Math.min(m, s < quiet ? quiet - s : 0);
      }
      // a surging fall: its quiet spell, and the last of its easing (waterfalls.ts surgeFlow)
      for (const { surge: q } of surges) {
        const T = q.pour + q.ease + q.quiet;
        const c = cyclePos(t, q.offset, T);
        m = Math.min(m, c >= q.pour + q.ease * 0.7 ? T - c : 0);
      }
      return m;
    };
    let best = sim.t;
    let bestFor = -1;
    for (let k = 0; k < 400; k++) {
      const t = sim.t + k * 0.1;
      const f = calmFor(t);
      if (f > bestFor + 0.05) {
        best = t;
        bestFor = f;
        if (f >= 3.5) break;
      }
    }
    sim.t = best;
  }

  // ───────────── World 4's pieces ─────────────

  private standingNear(x0: number, x1: number, y: number, reach: number): Anchor | undefined {
    for (const a of this.reached.values()) if (a.kind === 'p' && Math.abs(a.y! - y) <= reach && a.b! >= x0 && a.a! <= x1) return a;
    return undefined;
  }

  /**
   * 4-9's spire doors (spire/spireDoor.ts), gone through the way the game asks: from every reached floor stretch that holds a door's
   * mouth he stands in the mouth and holds Up (the slide up on the glass; engine.ts stepSpireDoor reads the input's up there, never a
   * jump), lets go once the engine has him inside, and the frames run until he stands again: in the far mouth (a door through) or back
   * out where he went in (a dead end). Where he stands is reached, by that door from that stretch. True when that found somewhere new.
   */
  private workDoors(): boolean {
    const sim = this.sim;
    const doors: readonly SpireDoor[] = sim.stage.spire?.doors ?? [];
    if (!doors.length) return false;
    const eng = sim.e as unknown as { doorRun: unknown; exitTotemReached: boolean };
    let found = false;
    for (const a of [...this.reached.values()]) {
      if (a.kind !== 'p') continue;
      for (const d of doors) {
        // (the mouth on this stretch: his middle within its half width, his feet on its floor; engine doorAt)
        if (Math.abs(a.y! - d.y) >= 2 || d.x < a.a! - DOOR.half || d.x > a.b! + DOOR.half) continue;
        const key = `${a.key}>door${Math.round(d.x)}`;
        if (this.doorsTried.has(key)) continue;
        this.doorsTried.add(key);
        eng.exitTotemReached = false;
        sim.stand(Math.max(a.a!, Math.min(a.b!, d.x)), a.y!);
        let inside = false, landedFor = 0, end: Anchor | null = null;
        const limit = Math.ceil((DOOR.inT + Math.max(DOOR.turnT, DOOR.alcoveT) + DOOR.outT) / DT) + 30;
        for (let f = 0; f < limit && !sim.died; f++) {
          // (Up held until the engine has him inside the mouth, then let go, as a thumb lifts)
          sim.frame(inside ? {} : { up: true });
          this.frames++;
          if (eng.doorRun) inside = true;
          else if (inside && sim.p.grounded && sim.standingOn >= 0) {
            if (++landedFor >= 2) {
              const pl = this.platformById(sim.standingOn);
              if (pl) end = this.standAnchor(pl, sim.p.x);
              break;
            }
          }
        }
        if (!inside) {
          this.notes.push(`door at x ${Math.round(d.x)}: Up in its mouth from ${a.key} did not take him in`);
          continue;
        }
        if (sim.died) this.deaths.add(a.key);
        if (!end) continue;
        const fresh = !this.reached.has(end.key);
        this.add(end, a.key);
        if (fresh) {
          found = true;
          this.notes.push(`door at x ${Math.round(d.x)}: from ${a.key} to ${end.key}`);
        }
      }
    }
    return found;
  }

  /**
   * A chair that comes to a ledge (ENG-W5C; w5Chairs.ts LADDER), used the way the game asks: from every reached stretch of its floor under
   * the ledge he stands at the ledge's face with his back to it, till it has come and stopped (the engine moves it; it comes watched or
   * not in 12 s), then goes up by its wooden back: a hop onto the wood, and a double from there. Only where the engine stands him counts.
   */
  private workLadders(): boolean {
    const chairs = (this.sim.e.w5 as unknown as { chairs?: ChairsPlay | null } | null)?.chairs;
    if (!REACH_CHAIR.ladder || !chairs) return false;
    const sim = this.sim, eng = sim.e as unknown as { exitTotemReached: boolean };
    let found = false;
    for (const a of [...this.reached.values()]) for (const [s, { row }] of chairs.view.entries()) {
      const L = row.ladder;
      if (!L || a.kind !== 'p' || Math.abs(a.y! - row.y) >= 2) continue;
      const d = ladderDir(row), at = L.x - d * 24, key = `${a.key}>chair${Math.round(L.x)}`;
      if (at < a.a! - 24 || at > a.b! + 24 || this.doorsTried.has(key)) continue;
      this.doorsTried.add(key);
      eng.exitTotemReached = false;
      sim.stand(Math.max(a.a!, Math.min(a.b!, at)), row.y);
      const go = (way: number) => (way > 0 ? { right: true } : { left: true });
      const come = () => chairs.view[s].st.chairs.find((c) => c.latched);
      for (let f = 0; f < 40 / DT && !come() && !sim.died; f++) { sim.frame(f < 6 ? go(d) : {}); this.frames++; }
      if (!come()) { this.notes.push(`the chair for the ledge at x ${Math.round(L.x)} never came`); continue; }
      let end: Anchor | null = null;
      for (let up = 0, f = 0; f < 8 / DT && !sim.died && !end; f++) {
        // (a one-screen room begun again takes its chair back to where it started: this try is over; 5-9, ENG-W5D)
        const chair = come();
        if (!chair) break;
        const p = sim.p, { back } = chairParts(row, chair), dx = (back.x0 + back.x1) / 2 - p.x;
        if (p.grounded && Math.abs(p.y - L.y) < 3) { const pl = this.platformById(sim.standingOn); if (pl) end = this.standAnchor(pl, p.x); break; }
        if (p.grounded && Math.abs(p.y - back.y) < 3) { up = 1; sim.frame({ ...go(d), jump: true, press: true }); }
        else if (up && !p.grounded) { const u = up++ * DT; sim.frame({ ...go(d), jump: u < 0.26 || u > 0.31, press: u > 0.31 && u < 0.31 + DT * 1.5 }); }
        else { up = 0; sim.frame(!p.grounded ? { ...(Math.abs(dx) > 8 ? go(dx) : {}), ...(p.vy < 0 ? { jump: true } : {}) } : Math.abs(dx) < 110 ? { ...go(dx), jump: true, press: true } : go(dx)); }
        this.frames++;
      }
      if (sim.died) this.deaths.add(a.key);
      if (!end) { this.notes.push(`the ledge at x ${Math.round(L.x)}: not reached by its chair from ${a.key}`); continue; }
      const fresh = !this.reached.has(end.key);
      this.add(end, a.key);
      if (fresh) found = true;
    }
    return found;
  }

  /** stand still where Dot picks a knot, and on a frond's spot, wherever those spots have been reached */
  /** where the lamp road's light ended when he last looked */
  private lit = -Infinity;
  /** how often he has tried each stump, each way */
  private readonly stumpTries = new Map<string, number>();
  /** [ENG-W9FIRE] the lamp road's stand that holds him, and the slow coal: played where he has got to; true when the light went on (REACH_FIRE) */
  private workFire(): boolean {
    const sim = this.sim, all = sim.e.pieces as ReadonlyArray<{ kind: string }>, road = all.find((q) => q.kind === 'lampRoad') as unknown as LampRoadPiece | undefined, tap = all.find((q) => q.kind === 'tapCoal') as unknown as TapCoalPiece | undefined;
    let changed = false;
    const n = road?.now;
    // (the light has gone on, by whatever he did on a move of his: where he stood at its end he can walk on now)
    const end = road?.end ?? 0;
    if (road && end !== this.lit) {
      this.lit = end;
      const ends = road.row.stands.flatMap((q) => [q.edge, ...(q.edges ?? [])]).filter((e) => e < end);
      for (const a of [...this.reached.values()]) if (a.kind === 'p' && ends.some((e) => a.b! > e - 60 && a.b! < e)) { const pl = sim.platforms.find((q) => q.id === a.id), m = this.reached.size; this.stretches.set(a.id, (this.stretches.get(a.id) ?? []).filter((k) => k.b !== a.b)); if (pl) this.add(this.standAnchor(pl, a.b! - 2), a.key); changed ||= this.reached.size > m; }
    }
    if (n && !n.s.on) {
      // (where he stands is what it flies at: the first footing of the stand he has got to from which something thrown there reaches the wick)
      const kinds: FireKind[] = n.s.copies || n.s.shows || n.s.rounds ? ['low', 'high'] : n.s.throws, wick = n.s.lamps.find((l, k) => !l.petal && n.r.lit[k] < 0) ?? n.s.lamps[0]; // (all of them lit, and the light not gone on yet: he waits there)
      const spots = [...this.reached.values()].filter((a) => a.kind === 'p' && a.b! > n.s.x0 && a.a! < n.s.edge && a.y! <= n.s.floor).sort((a, b) => b.y! - a.y!);
      const a = spots.find((q) => kinds.some((kind) => catches(wick, n.s.floor, { kind, y: q.y!, side: 1 })));
      if (a) {
        sim.stand((Math.max(n.s.x0 + 20, a.a!) + Math.min(n.s.edge - 40, a.b!)) / 2, a.y!);
        for (let f = 0; f < 30 * 24 && !n.r.done; f++, this.frames++) {
          const p = sim.p, ask = fireAsks(road!.fires.list, { x: p.x, y: p.y, vx: p.vx, grounded: p.grounded, ducking: p.ducking }, 0.3);
          // (where the light goes first, he does it after it; where they do what he does, he begins)
          const want = !road!.fires.list.length && p.grounded && !p.ducking && f % 24 === 0 ? wantOf(n.s, n.r) : null;
          sim.frame({ press: (ask?.act === 'hop' || want === 'low') && p.grounded, jump: !p.grounded || ask?.act === 'hop' || want === 'low', down: ask?.act === 'duck' || want === 'high' });
        }
        changed = n.r.done;
        this.notes.push(`lamp road, stand ${n.i + 1}: ${changed ? 'lit' : 'still dark'}`);
      }
    }
    // (a stump across the top of a branch a tap flips him on: under it and up again beyond, as he goes on foot. And the flame at the end: he stands still under it with the pot)
    const boughs = this.boughs();
    // (and an ember that sits on its top, `sits`: past it below, the same way, only onward)
    for (const r of boughs?.roots ?? []) for (const q of [...(r.stumps ?? []), ...boughs!.sitters(r)]) for (const way of 'sits' in q ? [1] as const : [1, -1] as const) {
      const key = `${r.id}:${q.x0}:${way}`, near = way > 0 ? q.x0 - 30 : q.x1 + 30, a = r.tap && REACH_FIRE.flips && !this.stumps.has(key) ? this.standingNear(near - 12, near + 12, r.y, 40) : undefined;
      if (!a) continue;
      sim.stand(near, r.y);
      const from = 1 + 22 * (this.stumpTries.get(key) ?? 0) /* (each time he goes at another moment) */; for (let f = 0; f < 200 + from && !(f > 60 + from && sim.p.grounded); f++, this.frames++) { const p = sim.p, past = way > 0 ? p.x > q.x1 + 30 : p.x < q.x0 - 30; if (f < from) { sim.frame({}); continue; } sim.frame({ punch: (f === from && p.grounded) || (past && p.hanging && f % 14 === 0), right: way > 0 && !past && p.hanging, left: way < 0 && !past && p.hanging }); }
      const on = sim.p.grounded && Math.abs(sim.p.y - r.y) < 2 && (sim.p.x - q.x0) * way > 0 ? sim.platforms.find((k) => k.id === sim.standingOn) : undefined;
      // (an ember may have had him there: he tries it again, five times)
      { const n = (this.stumpTries.get(key) ?? 0) + 1; this.stumpTries.set(key, n); if (on || n >= 5) this.stumps.add(key); else changed = true; }
      this.notes.push(`the ${'sits' in q ? 'ember that sits' : 'stump'} at ${Math.round(q.x0)}, ${way > 0 ? 'on' : 'back'}: ${on ? 'under it' : 'no way'}`);
      if (on) { this.add(this.standAnchor(on, sim.p.x), a.key); changed = true; }
    }
    // (a branch that is somebody: from where he has got on it he rides it across, out of the way of each ember by a tap; where it is then he can get off. One that lets itself down is there from then on)
    const sticks = all.find((q) => q.kind === 'stickInsect') as unknown as StickInsectPiece | undefined;
    sticks?.runs.forEach((s, i) => {
      const r = sticks.roots[i], id = r.tops![0].id, pl = sim.platforms.find((q) => q.id === id)!, a = [...this.reached.values()].findLast((q) => q.kind === 'p' && q.id === id && q.a! < r.x1 && q.b! > r.x0), next = sticks.rows[i].next;
      // (it was afraid, and he has gone first: on the ground over there he waits, and it comes and lies down as his way on)
      // (or it has done so already, while he tried his ways over there)
      if (next && !this.stumps.has(`stick:${i}:dared`) && (s.part || ['home', 'afraid', 'creeps', 'over'].includes(s.phase))) {
        const g = [...this.reached.values()].find((q) => q.kind === 'p' && Math.abs(q.y! - r.y - s.lift) < 40 && q.b! > next.lands[0] + 4 && q.a! < next.lands[1]);
        if (!g || !REACH_FIRE.rides) return;
        this.stumps.add(`stick:${i}:dared`);
        sim.stand((next.lands[0] + next.lands[1]) / 2, r.y + s.lift);
        for (let f = 0; f < 30 * 25 && !s.part; f++, this.frames++) sim.frame({});
        this.notes.push(`stick insect ${i + 1}: ${s.part ? 'it dared' : 'it did not come'}`);
        if (s.part) { this.stretches.delete(id); this.openArea.clear(); this.add(this.standAnchor(pl, r.x0 + 40), g.key); changed = true; }
        return;
      }
      // (it has gone across with him while he tried his ways on it: he can get off there all the same)
      if (s.phase === 'home' && !sticks.rows[i].comes && REACH_FIRE.rides && !this.stumps.has(`stick:${i}:${s.part}`)) { const b = [...this.reached.values()].findLast((q) => q.kind === 'p' && q.id === id); this.stumps.add(`stick:${i}:${s.part}`); if (b) { this.notes.push(`stick insect ${i + 1}: it was across already`); this.stretches.delete(id); this.openArea.clear(); this.add(this.standAnchor(pl, r.x0 + 150), b.key); changed = true; } return; }
      if (s.phase === 'home') { if (sticks.rows[i].comes && !this.stumps.has(`stick:${i}`)) { this.stumps.add(`stick:${i}`); this.requeue(); changed = true; } return; }
      if (!a || !REACH_FIRE.rides || !sticks.rows[i].steps.length || s.phase === 'climbs' || s.phase === 'up') return;
      sim.stand(r.x0 + 150, r.y);
      let wait = 0;
      for (let f = 0; f < 30 * 60 && (s.phase as string) !== 'home'; f++, this.frames++) { // (a ride takes some 40 s on Easy, with its rows)
        const p = sim.p, q = sticks.fires.list.find((k) => k.phase === 'fly' && !k.past && k.x > p.x - 10 && k.x - p.x < 190), flip: boolean = !!q && (q.spec.side < 0) === !!p.hanging && wait <= 0, best = sticks.best(i), go = best === null || p.hanging ? 0 : best - p.x, up: boolean = best !== null && !!p.hanging && wait <= 0 && !(q && q.spec.side > 0);
        wait = flip || up ? 14 : wait - 1; sim.frame({ punch: flip || up, right: go > 20, left: go < -20 });
      }
      this.notes.push(`stick insect ${i + 1}: ${(s.phase as string) === 'home' ? 'across' : 'not across'}`);
      if ((s.phase as string) !== 'home') return;
      this.stumps.add(`stick:${i}:${s.part}`); this.stretches.delete(id); this.openArea.clear(); this.add(this.standAnchor(pl, r.x0 + 150), a.key); changed = true;
    });
    const f0 = boughs?.row.flame;
    if (f0 && !boughs!.drip.done && this.standingNear(f0.x - 10, f0.x + 10, f0.floor, 40)) {
      sim.stand(f0.x, f0.floor);
      for (let f = 0; f < 240 && !boughs!.drip.done; f++, this.frames++) sim.frame({});
      if (boughs!.drip.done) changed = true;
    }
    tap?.rows.forEach((r, i) => {
      const c = tap.runs[i], a = c.phase === 'lit' || !r.lamp || !REACH_FIRE.taps ? undefined : this.standingNear(r.x - 60, r.x + 60, r.floor, 40);
      if (!a) return;
      sim.stand(Math.max(a.a!, Math.min(a.b!, r.x)), r.floor);
      for (let f = 0; f < 30 * 60 && c.phase !== 'lit'; f++, this.frames++) { const p = sim.p, d = c.x - p.x, down = c.phase === 'spot', far = down && Math.abs(d) > 70; sim.frame({ punch: down && !far && f % 12 === 0, right: far && d > 0, left: far && d < 0 }); }
      if (c.phase === 'lit') changed = true;
      this.notes.push(`the slow coal: ${c.phase === 'lit' ? 'up in its lamp' : 'still in play'}`);
    });
    if (changed) sim.wait(0.2);
    return changed;
  }

  private workPieces(): boolean {
    const sim = this.sim;
    // (each in turn, all of them; ENG-W5D)
    if ([this.workRude(), this.workMoon(), this.workRail(), this.workFire()].some(Boolean)) return true;
    const w4 = sim.w4?.w4;
    if (!w4) return false;
    let changed = false;
    (w4.knots ?? []).forEach((k: DotKnot, i: number) => {
      if (sim.w4!.knots[i].phase === 'free') return;
      // (a knot whose spot is on a net's mesh is asked from the net: below)
      if (k.mesh) return;
      const a = this.standingNear(k.x0, k.x1, k.ground, 40);
      if (!a) return;
      sim.stand((Math.max(k.x0, a.a!) + Math.min(k.x1, a.b!)) / 2, a.y!);
      sim.wait(4.2);
      this.frames += 126;
      if (sim.w4!.knots[i].phase === 'free') {
        changed = true;
        this.notes.push(`knot ${i} freed`);
      } else this.notes.push(`knot ${i}: standing under it did not free it`);
    });
    if (this.workNets()) changed = true;
    (w4.patience ?? []).forEach((s: { kind: string; x0: number; x1: number; y: number; fill: number }, i: number) => {
      if (s.kind !== 'frond' || sim.w4!.frondDone(i)) return;
      const a = this.standingNear(s.x0, s.x1, s.y, 40);
      if (!a) return;
      sim.stand((Math.max(s.x0, a.a!) + Math.min(s.x1, a.b!)) / 2, a.y!);
      sim.wait(s.fill + 1);
      this.frames += Math.round((s.fill + 1) * 30);
      if (sim.w4!.frondDone(i)) {
        changed = true;
        this.openArea.clear();
        this.notes.push(`frond ${i} unrolled`);
      } else this.notes.push(`frond ${i}: standing on its spot did not unroll it`);
    });
    return changed;
  }

  /**
   * the knots and slits on nets (w4Kit.ts DotKnot.mesh, w4Net.ts Slit), worked the way the engine asks, wherever a net part he has got to
   * holds the spot: he hangs still there (net.ts stillOnNet). A slit held open sends Dot through to its far knot. A knot whose trip is
   * timed may turn her back (a rock, a gust): he asks again. One that snags her (DotKnot.snag) has him climb beside her and keep still.
   * True when any came free.
   */
  private workNets(): boolean {
    const sim = this.sim;
    const w4 = sim.w4?.w4;
    const st = sim.w4 as unknown as { knots: Array<{ phase: string }>; slits: Array<{ phase: string }> } | null;
    if (!w4 || !st || !this.nets().length) return false;
    let changed = false;
    const knots: DotKnot[] = w4.knots ?? [];
    const hang = (x: number, y: number, within: number, secs: number): boolean => {
      const h = this.netHoldsNear(x, y, within)[0];
      if (!h || !this.holdAt(h.n, h.a.part!, x, y, within)) return false;
      sim.wait(secs);
      this.frames += Math.round(secs * 30);
      return true;
    };
    // (Dot snagged at a knot: he climbs beside her and keeps still until she is out)
    const unsnag = (k: DotKnot, i: number) => {
      if (st.knots[i]?.phase !== 'caught') return;
      const d = caughtAt(k);
      if (!hang(d.x, d.y + 45, CAUGHT.beside - 4, 4)) this.notes.push(`knot ${i}: snagged, and no net he got to holds a place beside her`);
    };
    (w4.slits ?? []).forEach((s: Slit, i: number) => {
      if (st.slits[i]?.phase === 'done') return;
      for (let tries = 0; tries < 4 && st.slits[i]?.phase !== 'done'; tries++) {
        if (!hang((s.x0 + s.x1) / 2, s.feet, 30, 4)) return;
        if (st.knots[s.knot]) {
          // (she goes on through to its knot: he waits on, still holding)
          sim.wait(4);
          this.frames += 120;
          unsnag(knots[s.knot], s.knot);
        }
      }
      this.notes.push(`slit ${i}: ${st.slits[i]?.phase === 'done' ? 'held open' : 'NOT held open'}`);
    });
    knots.forEach((k, i) => {
      if (!k.mesh || st.knots[i]?.phase === 'free') return;
      for (let tries = 0; tries < 6 && st.knots[i]?.phase !== 'free'; tries++) {
        if (st.knots[i]?.phase !== 'caught' && !hang(knotSpotX(k), k.ground, 30, 4.2)) return;
        unsnag(k, i);
      }
      this.notes.push(`knot ${i} (on a net): ${st.knots[i]?.phase === 'free' ? 'freed' : `NOT freed (${st.knots[i]?.phase})`}`);
    });
    for (let i = 0; i < knots.length; i++) if (st.knots[i]?.phase === 'free' && !this.netFreed.has(i)) {
      this.netFreed.add(i);
      changed = true;
    }
    return changed;
  }

  private netFreed = new Set<number>();

  /** a pickup held on a net: he climbs to it (put at the holds of each net part he got to near it) and the engine says if he took it */
  private touchOnNet(c: Collectible) {
    const sim = this.sim;
    for (const dy of [50, 20, 80, 110, -10]) for (const dx of [0, -20, 20]) {
      if (c.collected) return;
      const h = this.netHoldsNear(c.x + dx, c.y + dy, 24)[0];
      if (!h || !this.holdAt(h.n, h.a.part!, c.x + dx, c.y + dy, 24)) continue;
      for (let f = 0; f < 3 && !c.collected; f++) sim.frame();
      this.frames += 3;
    }
  }

  /** push the boulders he can stand beside into their channels; true if any moved */
  private pushBoulders(): boolean {
    const sim = this.sim;
    const falls: Array<{ plug?: { platformId: number; atX: number } }> = sim.w4?.w4?.falls ?? [];
    let changed = false;
    for (const pl of sim.platforms as Array<Platform & { pushSaved?: Platform['push'] }>) {
      if (!pl.pushSaved) continue;
      const fall = falls.find((w) => w.plug?.platformId === pl.id);
      // he pushes from the side away from the slot
      const toward: -1 | 1 = fall && fall.plug!.atX < pl.x ? -1 : 1;
      const sideX = toward > 0 ? pl.x - 21 : pl.x + pl.width + 21;
      const groundY = pl.y + pl.height;
      const a = [...this.reached.values()].find((q) => q.kind === 'p' && Math.abs(q.y! - groundY) < 8 && sideX >= q.a! - 4 && sideX <= q.b! + 4);
      if (!a) continue;
      pl.push = pl.pushSaved;
      pl.pushSaved = undefined;
      const x0 = pl.x;
      sim.stand(Math.max(a.a!, Math.min(a.b!, sideX - toward * 30)), a.y!);
      const plugged = () => !!fall && (toward > 0 ? pl.x >= fall.plug!.atX - 2 : pl.x <= fall.plug!.atX + 2);
      for (let f = 0; f < 900 && !plugged(); f++) {
        sim.frame(toward > 0 ? { right: true } : { left: true });
        this.frames++;
      }
      sim.wait(2.5);
      changed = true;
      this.notes.push(`boulder ${pl.id}: pushed from ${Math.round(x0)} to ${Math.round(pl.x)}${fall ? (plugged() ? ' (plugged its fall)' : ` (NOT in its slot at ${fall.plug!.atX})`) : ''}`);
      // the stretches near where it was and where it is are walked again
      const lo = Math.min(x0, pl.x) - 400, hi = Math.max(x0, pl.x) + pl.width + 400;
      for (const [id, list] of this.stretches) {
        const q = this.platformById(id);
        if (q && q.x < hi && q.x + q.width > lo) this.stretches.set(id, list.filter((s) => s.b < lo || s.a > hi));
      }
      this.openArea.clear();
      for (const r of [...this.reached.values()]) if (r.kind === 'p' && r.b! >= lo && r.a! <= hi) this.add(this.standAnchor(this.platformById(r.id)!, (r.a! + r.b!) / 2), r.key);
      this.flushPending();
    }
    return changed;
  }

  // ───────────── the search ─────────────

  /** how many places have given up on a target: after a few it waits for the deep pass */
  private giveUps = new Map<string, number>();
  private nearestTried = new Map<string, number>();

  private explore() {
    this.flushPending();
    // (and a spire door gone through from each reached mouth, wherever explore is called: what it opens is explored in turn, workDoors)
    while (this.queue.length || this.workDoors() || this.workLadders()) {
      if (!this.queue.length) continue;
      const a = this.reached.get(this.queue.shift()!)!;
      for (const t of this.openTargets()) {
        const g = t.key;
        // (a place nearer the target than every one that gave up on it still gets its try)
        const near = gapToTarget(a, t);
        if (((this.giveUps.get(g) ?? 0) >= this.opts.giveUps && near >= (this.nearestTried.get(g) ?? Infinity) - 10) || !this.stillOpen(t) || !this.bound(a, t)) continue;
        if (!this.tryTarget(a, t) && this.stillOpen(t)) {
          this.giveUps.set(g, (this.giveUps.get(g) ?? 0) + 1);
          this.nearestTried.set(g, Math.min(near, this.nearestTried.get(g) ?? Infinity));
        }
      }
    }
  }

  /** after something changed (a vine let down, a bridge, a boulder): every place tries again */
  private requeue() {
    this.failed.clear();
    this.giveUps.clear();
    this.nearestTried.clear();
    this.queue = [...this.reached.keys()];
  }

  private collect(): void {
    const sim = this.sim;
    for (const c of sim.collectibles) {
      if (c.collected || c.type === 'exit_totem' || c.type === 'thorn_gate') continue;
      const t: Target = { key: `c${c.id}`, kind: 'c', x0: c.x, x1: c.x, y: c.y, c };
      if (this.nets().length) this.touchOnNet(c);
      if (c.collected) continue;
      this.waitAtStump(c);
      if (c.collected) continue;
      this.creepFor(c); // (ENG-W5D)
      if (!c.collected) this.fromTray(c); // (ENG-W5D)
      if (c.collected) continue;
      const places = [...this.reached.values()].filter((a) => this.bound(a, t));
      places.sort((p, q) => distTo(p, c) - distTo(q, c));
      for (const a of places.slice(0, this.opts.deepPlaces * 2)) {
        if (c.collected) break;
        if (c.type === 'cage' || (c.type === 'find' && c.hidden) || (c.type === 'relic' && c.hidden)) {
          if (a.kind === 'p') this.reachOnFoot(a, c);
          continue;
        }
        this.tryTarget(a, t, this.opts.deepMoves);
      }
    }
  }

  /** a petal that lies by a stump (World 5, w5Kit.ts stumps: walked past it stays, it is his when he stops there): on ground he has walked he
   *  stands still beside it a few seconds. The engine says if he took it (ENG-W5D) */
  private waitAtStump(c: Collectible) {
    const w5 = this.sim.e.w5 as unknown as { w5?: { stumps?: Array<{ x: number; y: number; petalId?: number }> } } | null;
    const st = w5?.w5?.stumps?.find((q) => q.petalId === c.id);
    if (!st) return this.waitAtNote(c);
    const a = [...this.reached.values()].find((q) => q.kind === 'p' && Math.abs(q.y! - st.y) < 2 && st.x >= q.a! && st.x <= q.b!);
    if (!a) return;
    this.sim.stand(st.x, a.y!);
    for (let f = 0; f < 30 * 6 && !c.collected; f++) { this.sim.frame(); this.frames++; }
  }

  /**
   * The moonflowers whose steps stay once they are lit (w5Moon.ts): under a dark one he stands near its first step till Flicker has lit all three; from the
   * great one he walks away, on and on, and its steps open ahead of his feet. True when a step came
   */
  private litMoons = new Set<Moon>();
  private workMoon(): boolean {
    const moon = REACH_W5.moon ? this.w5<W5Moon>('moon') : null, sim = this.sim;
    let changed = false;
    (moon?.moons ?? []).forEach((m, i) => {
      if ((!m.dark && !m.follow) || this.litMoons.has(m)) return;
      const first = m.steps[0], dir = m.steps[m.steps.length - 1].x >= first.x ? 1 : -1, at = m.dark ? first.x - dir * (first.w / 2 + 60) : m.x + dir * 40;
      const a = [...this.reached.values()].find((q) => q.kind === 'p' && Math.abs(q.y! - (m.dark ? first.y : m.y)) < 200 && at >= q.a! - 30 && at <= q.b! + 30);
      if (!a) return;
      sim.stand(Math.max(a.a!, Math.min(a.b!, at)), a.y!);
      this.setPieces(a.id, undefined);
      const done = () => (m.dark ? moon!.dark[i]!.lit >= m.steps.length : moon!.follow[i]!.opened.every((t) => t >= 0));
      for (let f = 0; f < 20 / DT && !done() && !sim.died; f++) { sim.frame(m.dark ? {} : dir > 0 ? { right: true } : { left: true }); this.frames++; }
      this.notes.push(`the ${m.dark ? 'dark' : 'great'} flower at x ${Math.round(m.x)}: its steps ${done() ? 'are lit' : 'are NOT all lit'}`);
      if (!done()) return;
      this.litMoons.add(m);
      this.openArea.clear();
      changed = true;
    });
    return changed;
  }

  /** a trolley on a rail (w5Kit.ts stepRail; 5-6): its rail's row, and where it is now */
  private rails(): Array<{ tr: Trolley; at: () => number }> {
    if (!REACH_W5.rail) return [];
    const w = this.sim.e.w5 as unknown as { trolleyView?: ReadonlyArray<{ tr: Trolley; st: { x: number } }> } | null;
    return (w?.trolleyView ?? []).flatMap((q, i) => (q.tr.rail ? [{ tr: q.tr, at: () => w!.trolleyView![i].st.x }] : []));
  }
  private ridden = new Set<string>();
  /** a place he got to on the bank that holds x (the trolley, come to meet him, may stand in the way of the rest of it) */
  private onBank(tr: Trolley, x: number): Anchor | undefined {
    return [...this.reached.values()].find((n) => { const pl = n.kind === 'p' && Math.abs(n.y! - tr.y) < 2 ? this.platformById(n.id) : undefined; return !!pl && x >= pl.x && x <= pl.x + pl.width; });
  }
  /** put him on a rail trolley's tray where it stands at the bank he comes from (`side`: that bank); its top's platform, or null */
  private onTray(q: { tr: Trolley; at: () => number }, side: -1 | 1): Platform | null {
    const sim = this.sim, tr = q.tr, bank = side < 0 ? tr.rail!.x0 - 30 : tr.rail!.x1 + 30;
    const a = this.onBank(tr, bank);
    const body = tr.body === undefined ? undefined : this.platformById(tr.body);
    if (!a || !body) return null;
    // (he waits on the bank for it: it comes back over for him)
    sim.stand(Math.max(a.a!, Math.min(a.b!, bank + side * 120)), tr.y);
    let still = 0, was = q.at();
    for (let f = 0; f < 40 / DT && still < 20; f++) { sim.frame(); this.frames++; still = Math.abs(q.at() - was) < 0.01 && Math.abs(q.at() - bank) < 200 ? still + 1 : 0; was = q.at(); }
    if (still < 20) return null;
    sim.stand(body.x + body.width / 2, body.y);
    (sim.e.w5 as unknown as { last: { x: number; y: number } }).last = { x: sim.p.x, y: sim.p.y };
    return body;
  }
  /** he steps onto a rail trolley's tray and stands: it carries him over the gap, and he walks off on the far bank. True when that found somewhere new */
  private workRail(): boolean {
    const sim = this.sim;
    let found = false;
    for (const q of this.rails()) for (const side of [-1, 1] as const) {
      const key = `rail${Math.round(q.tr.rail!.x0)}${side}`, from = side < 0 ? q.tr.rail!.x0 - 30 : q.tr.rail!.x1 + 30;
      const a = this.onBank(q.tr, from);
      if (!a || this.ridden.has(key)) continue;
      this.ridden.add(key);
      const body = this.onTray(q, side);
      if (!body) { this.notes.push(`the rail at x ${Math.round(q.tr.rail!.x0)}: its trolley never came to him`); continue; }
      const over = side < 0 ? q.tr.rail!.x1 : q.tr.rail!.x0;
      for (let f = 0; f < 40 / DT && !sim.died && (sim.p.x - over) * -side < 0; f++) { sim.frame(); this.frames++; }
      let end: Anchor | null = null;
      for (let f = 0; f < 3 / DT && !sim.died && !end; f++) {
        sim.frame(side < 0 ? { right: true } : { left: true });
        this.frames++;
        const pl = sim.p.grounded && sim.standingOn !== body.id && sim.standingOn >= 0 ? this.platformById(sim.standingOn) : undefined;
        if (pl && pl.id !== q.tr.seatId) end = this.standAnchor(pl, sim.p.x);
      }
      this.notes.push(`the rail at x ${Math.round(q.tr.rail!.x0)} from its ${side < 0 ? 'left' : 'right'}: ${end ? `over to ${end.key}` : 'NOT over'}`);
      if (!end) continue;
      const fresh = !this.reached.has(end.key);
      this.add(end, a.key);
      this.flushPending();
      if (fresh) found = true;
    }
    return found;
  }
  /** a pickup over a rail's gap: he rides under it and jumps as he comes to it */
  private fromTray(c: Collectible) {
    for (const q of this.rails()) {
      const r = q.tr.rail!;
      if (c.x < r.x0 - 60 || c.x > r.x1 + 60 || c.y > q.tr.y || c.y < q.tr.y - 330) continue;
      for (const side of [-1, 1] as const) for (const dbl of [undefined, 10]) for (const early of [10, 40, -10]) {
        if (c.collected) return;
        if (!this.onTray(q, side)) break;
        const sim = this.sim, d = -side;
        let f = 0;
        for (; f < 30 / DT && !sim.died && !c.collected && (c.x - sim.p.x) * d > early; f++) { sim.frame(); this.frames++; }
        for (let u = 0; u < 45 && !sim.died && !c.collected; u++) { const dx = c.x - sim.p.x; sim.frame({ press: u === 0 || u === dbl, jump: u !== (dbl ?? 0) - 1, ...(Math.abs(dx) > 12 ? (dx > 0 ? { right: true } : { left: true }) : {}) }); this.frames++; }
      }
    }
  }

  /** a pickup under a long tablecloth (w5Rude.ts Cloth; 5-6): in at either end, the slide down held, creeping, and still a moment beside a hidden one */
  private creepFor(c: Collectible) {
    const rude = REACH_W5.creep ? this.w5<{ view: { w: RudeRows } }>('rude') : null, sim = this.sim;
    for (const q of rude?.view.w.cloths ?? []) {
      if (c.x < q.x0 || c.x > q.x1 || Math.abs(c.y + 26 - q.y) > 40) continue;
      for (const d of [1, -1] as const) {
        const at = d > 0 ? q.x0 - 40 : q.x1 + 40;
        const a = [...this.reached.values()].find((n) => n.kind === 'p' && Math.abs(n.y! - q.y) < 2 && at >= n.a! - 20 && at <= n.b! + 20);
        if (!a || c.collected) continue;
        sim.stand(Math.max(a.a!, Math.min(a.b!, at)), q.y);
        const go = d > 0 ? { right: true } : { left: true };
        let still = 0;
        for (let f = 0; f < 30 * 30 && !sim.died && !c.collected && (sim.p.x - (d > 0 ? q.x1 : q.x0)) * d < 20; f++) {
          const by = Math.abs(sim.p.x - c.x) < 8 && still < 90;
          if (by) still++;
          sim.frame(by ? { down: true } : { down: true, ...go });
          this.frames++;
        }
      }
    }
  }

  /** the note on the camp's empty chair (w5Rude.ts NoteChair: past it, it stays; stopped by it, Dot brings it him): he stands still there (ENG-W5D) */
  private waitAtNote(c: Collectible) {
    const n = REACH_W5.note ? this.w5<{ view: { w: RudeRows } }>('rude')?.view.w.noteChairs?.find((q) => q.note === c.id) : undefined;
    const a = n && [...this.reached.values()].find((q) => q.kind === 'p' && Math.abs(q.y! - n.y) < 2 && n.x >= q.a! && n.x <= q.b!);
    if (!n || !a) return;
    this.sim.stand(n.x, a.y!);
    for (let f = 0; f < 30 * 6 && !c.collected; f++) { this.sim.frame(); this.frames++; }
  }

  /** a nest's netting (punched open) or a keepsake in a fern (crouched beside): walked up to, then worked */
  private reachOnFoot(a: Anchor, c: Collectible) {
    const sim = this.sim;
    if (Math.abs(a.y! - (c.y + 26)) > 30) return;
    for (const side of [-1, 1]) {
      const x = c.x + side * (c.type === 'cage' ? 36 : 10);
      if (x < a.a! - 2 || x > a.b! + 2) continue;
      sim.stand(x, a.y!);
      sim.frame(side < 0 ? { right: true } : { left: true });
      for (let k = 0; k < 4 && !c.collected; k++) {
        if (c.type === 'cage') {
          sim.frame({ punch: true });
          for (let w = 0; w < 14; w++) sim.frame();
        } else for (let w = 0; w < 40; w++) sim.frame({ down: true });
        this.frames += 40;
      }
      if (c.collected) return;
    }
  }

  /** a stretch he can walk to the shrine along */
  private atShrine(a: Anchor): boolean {
    const pl = this.exitPlatform();
    const x = this.sim.stage.exitTotemX;
    return !!pl && a.kind === 'p' && a.id === pl.id && x >= a.a! - 40 && x <= a.b! + 40;
  }

  private exitPlatform(): Platform | undefined {
    const st = this.sim.stage;
    return this.sim.platforms.find((q) => st.exitTotemX >= q.x - 30 && st.exitTotemX <= q.x + q.width + 30 && Math.abs(q.y - st.exitTotemY) < 8);
  }

  /** can he get from each place to the shrine? */
  private findTraps(): { traps: Anchor[]; dieOnly: Anchor[] } {
    this.early = false;
    const exitPl = this.exitPlatform();
    const good = new Set<string>();
    for (const [k, a] of this.reached) if (this.atShrine(a)) good.add(k);
    // two stretches of one platform that overlap are one walk (a stretch is walked again after a boulder moves)
    const joinStretches = () => {
      const ps = [...this.reached.values()].filter((a) => a.kind === 'p');
      for (const p of ps) for (const q of ps) {
        if (p !== q && p.id === q.id && p.b! >= q.a! - 6 && p.a! <= q.b! + 6) {
          if (!this.edges.has(p.key)) this.edges.set(p.key, new Set());
          this.edges.get(p.key)!.add(q.key);
        }
      }
    };
    joinStretches();
    const spread = () => {
      for (let grew = true; grew; ) {
        grew = false;
        for (const [k, out] of this.edges) {
          if (good.has(k)) continue;
          for (const m of out) if (good.has(m)) { good.add(k); grew = true; break; }
        }
      }
    };
    spread();
    // a place with no known way on: look for a move into somewhere that has one, the nearest first (and then anywhere near: a place
    // found only as a target may never have had a move tried from it)
    const gapTo = (a: Anchor, t: Target) => {
      const ax0 = a.kind === 'p' || a.kind === 'r' || a.kind === 'n' ? a.a! : anchorX(a), ax1 = a.kind === 'p' || a.kind === 'r' || a.kind === 'n' ? a.b! : anchorX(a);
      return Math.max(0, t.x0 - ax1, ax0 - t.x1) + Math.abs((a.y ?? t.y) - t.y) * 0.3;
    };
    for (let pass = 0; pass < 4; pass++) {
      let found = false;
      for (const [k, a] of this.reached) {
        if (good.has(k)) continue;
        const near = (keys: Iterable<string>) =>
          [...keys].filter((g) => g !== k).map((g) => this.anchorTarget(this.reached.get(g)!)).filter((t): t is Target => !!t && this.bound(a, t)).sort((p, q) => gapTo(a, p) - gapTo(a, q));
        const goals = [...near(good).slice(0, 6), ...near([...this.reached.keys()].filter((g) => !good.has(g))).slice(0, 4)];
        if (process.env.TRAPDBG === k) console.log('trap goals for', k, goals.map((t) => t.key).join(' '));
        for (const t of goals) {
          this.failed.get(k)?.delete(t.key);
          const ok = this.tryTarget(a, t, 40);
          if (process.env.TRAPDBG === k) console.log('  ->', t.key, ok, [...(this.edges.get(k) ?? [])].join(' '));
          joinStretches();
          spread();
          if (good.has(k)) break;
        }
        if (good.has(k)) found = true;
      }
      if (!found) break;
    }
    const traps: Anchor[] = [];
    const dieOnly: Anchor[] = [];
    for (const [k, a] of this.reached) {
      if (good.has(k)) continue;
      if (this.deaths.has(k)) dieOnly.push(a);
      else traps.push(a);
    }
    return { traps, dieOnly };
  }

  private anchorTarget(a: Anchor): Target | null {
    if (a.kind === 'p') return { key: a.key, kind: 'p', x0: a.a! - 11, x1: a.b! + 11, y: a.y!, id: a.id };
    if (a.kind === 'v' || a.kind === 'l') return { key: a.key, kind: a.kind, x0: a.x!, x1: a.x!, y: a.bottom!, top: a.top, bottom: a.bottom };
    if (a.kind === 'r') return { key: a.key, kind: 'r', x0: a.a!, x1: a.b!, y: a.y! - HANG_DROP };
    if (a.kind === 'n') return { key: a.key, kind: 'n', x0: a.a!, x1: a.b!, y: a.bottom!, top: a.top, bottom: a.bottom };
    const pl = this.platformById(a.id);
    return pl ? { key: a.key, kind: 'b', x0: pl.x, x1: pl.x + pl.width, y: pl.y, id: pl.id } : null;
  }

  /** the whole search */
  search(): ReachReport {
    const sim = this.sim;
    const st = sim.stage;
    const startPl = sim.platforms.find((q) => st.spawnX >= q.x - 4 && st.spawnX <= q.x + q.width + 4 && Math.abs(q.y - st.spawnY) < 6);
    if (!startPl) throw new Error('no platform under the start');
    this.add(this.standAnchor(startPl, st.spawnX));
    // everything reachable, working the knots and fronds as their spots are reached, then each boulder as it is reached
    for (let round = 0; round < 12; round++) {
      this.explore();
      if (this.workPieces()) {
        this.requeue();
        continue;
      }
      if (this.pushBoulders()) {
        this.requeue();
        continue;
      }
      break;
    }
    // what the level check says he can stand on and the moves above have not found: tried again, harder, from the places nearest it
    this.notes.push(`explore: ${this.trials} moves, ${this.frames} frames`);
    // (going for a pickup can find a place nothing had got to: the ways on from there are looked for in turn, and what lies along them; 5-5, ENG-W5D)
    for (let again = 0; again < 6; again++) {
      const had = this.reached.size;
      // (and every trunk, liana, rope and mushroom not got to yet, since a way to those ledges may go by one)
      for (let pass = 0; pass < 2; pass++) {
        let found = false;
        for (const t of this.openTargets()) {
          if (t.kind === 'p' || t.kind === 'b' ? !this.opts.claimed?.has(t.id!) : false) continue;
          // (a sliver of a platform already stood on elsewhere is left: the level check knows platforms, not the stretches walls cut)
          if (t.kind === 'p' && t.x1 - t.x0 < 150 && [...this.reached.values()].some((a) => a.kind === 'p' && a.id === t.id)) continue;
          const near = [...this.reached.values()].filter((a) => this.bound(a, t));
          near.sort((p, q) => gapToTarget(p, t) - gapToTarget(q, t));
          for (const a of near.slice(0, this.opts.deepPlaces)) {
            this.failed.get(a.key)?.delete(t.key);
            if (this.tryTarget(a, t, this.opts.deepMoves)) break;
          }
          if (!this.stillOpen(t)) found = true;
        }
        if (!found) break;
        this.giveUps.clear();
        this.explore();
      }
      this.notes.push(`deep: ${this.trials} moves, ${this.frames} frames`);
      this.collect();
      if (this.reached.size === had) break;
      this.requeue();
      this.explore();
    }
    this.notes.push(`collect: ${this.trials} moves, ${this.frames} frames`);
    const { traps, dieOnly } = this.opts.traps ? this.findTraps() : { traps: [], dieOnly: [] };
    const exitPl = this.exitPlatform();
    const platforms = new Set([...[...this.reached.values()].filter((a) => a.kind === 'p' || a.kind === 'b').map((a) => a.id), ...this.budPadsStood()]);
    // (and a top lying flush under a floor he stood on: stood on with it, coveredTops)
    for (const id of this.coveredTops(platforms)) platforms.add(id);
    return {
      reached: this.reached,
      platforms,
      collected: new Set(sim.collectibles.filter((c) => c.collected).map((c) => c.id)),
      missed: sim.collectibles.filter((c) => !c.collected && c.type !== 'exit_totem' && c.type !== 'thorn_gate'),
      traps,
      dieOnly,
      exitReached: [...this.reached.values()].some((a) => this.atShrine(a)),
      trials: this.trials,
      frames: this.frames,
      notes: this.notes,
    };
  }

  /**
   * The tops stood on with the floor over them (ENG-SPIRE2 job 4 (A), the lead's ruling 12-19): a platform whose top lies at the same y
   * as floors that cover its whole width (4-9's pillars and buttresses, each under the ring floor that runs over it) is stood on when he
   * stands there, though the engine names the floor; it counts as stood on when every floor covering it was. A crumbling floor covers
   * nothing: once it gives, the top under it is a floor of its own. `stood`: the platforms stood on; the ids it adds.
   */
  private coveredTops(stood: ReadonlySet<number>): number[] {
    const out: number[] = [];
    for (const pl of this.sim.platforms) {
      if (stood.has(pl.id) || pl.broken) continue;
      const over = this.sim.platforms.filter((q) => q !== pl && !q.broken && Math.abs(q.y - pl.y) < 0.5 && q.x < pl.x + pl.width && q.x + q.width > pl.x);
      if (!over.length || over.some((q) => q.type === 'fragile' || !stood.has(q.id))) continue;
      // (the whole width covered: the covering floors' spans, joined, run from the top's left end to its right)
      let x = pl.x;
      for (const q of [...over].sort((a, b) => a.x - b.x)) if (q.x <= x + 0.5) x = Math.max(x, q.x + q.width);
      if (x >= pl.x + pl.width - 0.5) out.push(pl.id);
    }
    return out;
  }

  /** the platform parts the engine stood on (for comparing with the level check: a platform buried under another counts as nothing) */
  buried(id: number): boolean {
    const pl = this.platformById(id);
    // (a solved puzzle room's lift plank, stood aside for its trunk, is not somewhere to get to)
    return !pl || this.standable(pl).length === 0 || this.liftPlanks.has(id);
  }
}

/** how far a place is from a target (sideways, and a little for height) */
function gapToTarget(a: Anchor, t: Target): number {
  const ax0 = a.kind === 'p' || a.kind === 'r' || a.kind === 'n' ? a.a! : anchorX(a), ax1 = a.kind === 'p' || a.kind === 'r' || a.kind === 'n' ? a.b! : anchorX(a);
  // (a climb counts for more than the same distance across or down)
  const up = (a.y ?? t.y) - t.y;
  return Math.max(0, t.x0 - ax1, ax0 - t.x1) + (up > 0 ? up : -up * 0.3);
}

function anchorX(a: Anchor): number {
  if (a.kind === 'p') return (a.a! + a.b!) / 2;
  return a.x ?? 0;
}

function distTo(a: Anchor, c: Collectible): number {
  if (a.kind === 'p' || a.kind === 'r') return Math.max(0, a.a! - c.x, c.x - a.b!) + Math.abs(a.y! - c.y) * 0.5;
  if (a.kind === 'v' || a.kind === 'l') return Math.abs(a.x! - c.x) + Math.max(0, a.top! - c.y, c.y - a.bottom!) * 0.5;
  if (a.kind === 'n') return Math.max(0, a.a! - c.x, c.x - a.b!) + Math.max(0, a.top! - (c.y + 50), c.y + 50 - a.bottom!) * 0.5;
  return Math.abs(anchorX(a) - c.x) + Math.abs((a.y ?? c.y) - c.y) * 0.5;
}
