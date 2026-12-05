/**
 * THE FINISH PROBE (R-165.662; KIT-W3a-aj, the lead's ruling 12-01, law 22: the missing check is added, nothing is bent). Matt on the 3-1
 * preview: "3-1 cant be finished. I get stuck on a platform and cant get down... No way down I could see". On 21 of 3-1's 100 listed
 * layouts the storey under the sky lip spans the tower wall to wall and its only way on is a climb trunk whose top is flush with that
 * floor: 'hold down' climbs him down it, and climbing DOWN is taught nowhere. No check asked whether a listed roll can be FINISHED.
 *
 * The probe plays the roll AS PLAY BUILDS IT (the listed seed's proven plan, the row's finish, the setting's own transform: the engine's
 * own generateStage, through a one-seed list planted for the run) on the REAL engine (realPlay.ts), from the START, using only the moves
 * the game teaches by the stage (TAUGHT): walk and run off each end (held on, or pulled back at the edge to drop), a jump off each end (the hop: a touch flick, pressed at the edge,
 * held toward), and climbing UP a trunk (grabbed from the ground or by a flick into it from a ledge) to its top's vault. A breadth-first
 * search over the pieces he comes to rest on, each move a real run of frames; the roll FINISHES when he reaches the exit door.
 *
 * THE VERDICT (the lead's ruling (A), 12-01: the tower is BUILT on climbing down, 5-6 trunks a roll, so the climb down is a move of the
 * stage; box aj's scope, reference/qa-reports/KIT-W3a/boxaj/scope-100.txt) is judged with the climb down allowed (hold down at a trunk's
 * top, the What's New line whatsNew.ts:200):
 *   REFUSED by name: 'no way to the exit': even with the climb down he never reaches the exit door; the lowest piece he reaches is named.
 *   REPORTED (a count line, not a refusal): 'a closed floor whose only way down is a climb down': the taught moves alone (TAUGHT) do not
 *     finish; the first floor he leaves only by climbing down, and its trunk, are named.
 * Applied by the seed list (tools/engine/seedlist.ts: every write and every --check) to every listed stage whose route travels DOWN (a down
 * tower: stagePlan.ts `travel`), on both settings.
 */
import '../../src/game/headlessDom.ts';
import { RealPlay, type Pad } from '../../src/game/realPlay.ts';
import { packPlan, plantSeedList } from '../../src/game/gen2/seedList.ts';
import { DIFFICULTY_KEY, difficulty as settingNow, setDifficulty } from '../../src/game/difficulty.ts';
import { GRAB_REACH } from '../../src/game/vinePair.ts';
import { usualZoom, VIEW_PHONES } from '../../src/game/cameraFollow.ts';
import type { BuildRequest } from '../../src/game/gen2/types.ts';
import type { LevelConfig, Platform, Vine } from '../../src/game/types.ts';

type Replay = NonNullable<BuildRequest['replay']>;
type Setting = 'normal' | 'easy';

/** the moves the probe may use: the ones the game teaches by a down tower (walk, run, jump; climbing UP: 3-1's 'Slide your thumb up to
 *  climb', 'Flick up into the trunk to grab it'). Climbing DOWN is not among them: no line in the game teaches it (box ai's search) */
export const TAUGHT = ['walk', 'run', 'jump', 'climb up'] as const;

/** the stages the probe judges: a listed stage whose route travels down (a down tower) */
export const probesFinish = (cfg: Pick<LevelConfig, 'travel'>): boolean => cfg.travel === 'down';

/** where he stands at rest: the piece (the engine's own standingOnId) and his feet */
interface Spot { id: number; x: number; y: number }
/** a move, as the search ran it: its kind, the way he held (dir), the side held through a vault (side), its trunk (by id) */
export interface Act { kind: 'walk' | 'drop' | 'jump' | 'climb' | 'flick' | 'down'; dir?: -1 | 1; side?: -1 | 0 | 1; trunk?: number }
/** one move of the search, from a piece to the piece he came to rest on (to -1: the exit door) */
export interface Step { from: number; to: number; move: string; act: Act; trunk?: Vine }
export interface Probe {
  /** the setting the engine played (its own flag, engine.ts easy) */
  setting: Setting;
  finished: boolean;
  /** every piece he came to rest on, with the move that first got him there */
  reached: Map<number, { spot: Spot; step?: Step }>;
  /** the moves to the exit, in order (finished only) */
  way: Step[];
  /** frames run, all moves */
  frames: number;
  /** the stage as played (the introduce verdict reads it): its pieces, its hurt places (gen2 heartFalls: a hurt bed on Normal, Easy's
   *  soft one), its width */
  scene?: { plats: Array<Pick<Platform, 'id' | 'x' | 'y' | 'width' | 'type'>>; hurts: Array<{ x0: number; x1: number; y?: number; soft?: boolean }>; width: number; height: number };
  /** following a way: where and when the run started (his rest at the start, the stage clock), and each move's first frame */
  start?: { x: number; y: number; t: number };
  marks?: Array<{ frame: number; move: string; x: number; y: number }>;
}

const STANDABLE = new Set(['solid', 'bouncy', 'crumble', 'oneway', 'platform']);
/** how far from an end a jump is pressed (px): his feet still on the piece */
const EDGE = 14;
/** the frames a flick holds the jump (a full touch jump, realPlay.ts useRealInput's note: 0.63 s) */
const FLICK = 9;

/**
 * Play the listed roll `replay` of stage `cfg` on `difficulty` from its start with the taught moves (and, with `climbDown`, the untaught
 * climb down too). The engine is the game's own; the only harness moves are realPlay's: standing him where a move left him at rest.
 */
export function finishProbe(cfg: LevelConfig, replay: Replay, difficulty: Setting, opts: { climbDown?: boolean; follow?: Step[]; tape?: Pad[]; realInput?: boolean; startT?: number } = {}): Probe {
  // (the setting as the game sets it: difficulty.ts caches its first read, so a stored key alone did not move a second run in one
  // process, box aj's own miss: the list's 'easy' probe played Normal; each run says what the engine played, Probe.setting)
  const store = (globalThis as { localStorage?: Storage }).localStorage;
  const was = store?.getItem(DIFFICULTY_KEY) ?? null;
  const prev = settingNow();
  setDifficulty(difficulty);
  const dict: string[] = [];
  // (the one listed seed, as Play builds a listed seed: its proven plan replayed; variant 0 is the list's 0th seed)
  const undo = plantSeedList(cfg.id, { dict, seeds: [replay.seed], plans: [packPlan(replay, dict)] });
  try {
    const rp = new RealPlay(cfg.id, 0, cfg);
    // (`realInput`: the thumbs go through the game's own InputEngine, the touch layer's calls (RealPlay.useRealInput), so the tape plays the
    // same on the built page, tools/testlink/tapeplay.mjs; unset: the probe's FakeInput, as the seed list judges)
    if (opts.realInput) rp.useRealInput();
    // (`startT`: the stage clock as the run starts (a spore cloud's puffs follow it, zones.ts zoneEffect): the page starts its tape there)
    if (opts.startT !== undefined) rp.t = opts.startT;
    return search(rp, !!opts.climbDown, opts.follow, opts.tape);
  } finally {
    undo();
    setDifficulty(prev);
    if (was === null) store?.removeItem(DIFFICULTY_KEY); else store?.setItem(DIFFICULTY_KEY, was);
  }
}

/**
 * The search (or, given `follow`, a found way played straight through from the start with NO harness move at all: each move starts where
 * the last one left him, the thumbs only; every frame's thumbs written to `tape`, so the same run can be played on the built page)
 */
function search(rp: RealPlay, climbDown: boolean, follow?: Step[], tape?: Pad[]): Probe {
  const e = rp.e as Record<string, any>;
  const st = rp.stage as unknown as { spawnX: number; spawnY: number; exitTotemX: number; exitTotemY: number };
  let frames = 0;
  const done = () => !!e.exitTotemReached;
  const piece = (id: number): Platform | undefined => rp.platforms.find((p) => p.id === id);
  /** one frame; false when the move is over (a fall that kills, or the exit) */
  const step = (pad: Pad): boolean => {
    tape?.push(pad);
    rp.frame(pad);
    frames++;
    return !rp.died && !done();
  };
  /** no thumbs: wait until he rests on a piece (grounded on the same piece, still, 8 frames) */
  const rest = (max = 120): Spot | null => {
    let on = -1, held = 0;
    for (let f = 0; f < max; f++) {
      if (!step({})) return null;
      const p = rp.p;
      if (p.grounded && !p.climbing && rp.standingOn >= 0 && Math.abs(p.vx) < 5) {
        if (on === rp.standingOn) held++; else { on = rp.standingOn; held = 0; }
        if (held >= 8) return { id: on, x: p.x, y: p.y };
      } else { on = -1; held = 0; }
    }
    return null;
  };
  /** stand him at a spot he rested on, the spores waited out (a player waits for a cloud to pass); following a way, he is already there */
  const at = (s: Spot) => {
    if (follow) {
      for (let f = 0; f < 240 && e.drowsy > 0; f++) step({});
      return;
    }
    rp.stand(s.x, s.y);
    for (let f = 0; f < 240 && e.drowsy > 0; f++) step({});
    rp.stand(s.x, s.y);
  };
  /** after a drive: on another piece (or the same) at rest, or null (died, the exit, nowhere) */
  const landed = (from: Spot, s: Spot | null): Spot | null => (s && s.id !== from.id ? s : null);

  /** walk (or run) off an end, holding the way until he is on another piece; or (`drop`) letting go as he leaves the edge, to drop
   *  nearly straight down (the thumb pulled back as he leaves the edge, then lifted) */
  const walkOff = (s: Spot, dir: -1 | 1, drop = false): Spot | null => {
    at(s);
    const hold: Pad = dir < 0 ? { left: true } : { right: true };
    let lastX = rp.p.x, still = 0, off = false;
    for (let f = 0; f < 300; f++) {
      if (drop && !rp.p.grounded) off = true;
      // (dropped: the thumb pulls back against his run until he falls nearly straight, then lifts: the drift checked in the air)
      const back: Pad = off && rp.p.vx * dir > 20 ? (dir < 0 ? { right: true } : { left: true }) : {};
      if (!step(off ? back : hold)) return null;
      const p = rp.p;
      if (p.climbing) return null;
      if (p.grounded && rp.standingOn >= 0 && rp.standingOn !== s.id) return landed(s, rest());
      if (p.grounded && Math.abs(p.x - lastX) < 0.5) { if (++still > 10) return null; } else still = 0;
      lastX = p.x;
    }
    return null;
  };
  /** the hop: run to an end (or to what blocks him), press a full jump there and hold toward until he lands */
  const jumpOff = (s: Spot, dir: -1 | 1): Spot | null => {
    at(s);
    const P = piece(s.id);
    if (!P) return null;
    const side: Pad = dir < 0 ? { left: true } : { right: true };
    let lastX = rp.p.x, still = 0, t = -1;
    for (let f = 0; f < 360; f++) {
      const p = rp.p;
      const nearEnd = dir < 0 ? p.x - P.x < EDGE : P.x + P.width - p.x < EDGE;
      if (t < 0 && p.grounded && (nearEnd || still > 4)) t = 0;
      const pad: Pad = t < 0 ? side : t === 0 ? { ...side, press: true, jump: true } : t <= FLICK ? { ...side, jump: true } : side;
      if (!step(pad)) return null;
      if (t >= 0) t++;
      if (rp.p.climbing) return climbOn(s, dir, 0);
      if (t > 3 && rp.p.grounded && rp.standingOn >= 0) return landed(s, rest());
      if (t < 0 && rp.p.grounded && Math.abs(rp.p.x - lastX) < 0.5) still++; else still = 0;
      if (t < 0 && !rp.p.grounded) return null; // (off the end before the press: a walk-off, walkOff's)
      lastX = rp.p.x;
    }
    return null;
  };
  /** holding a trunk: climb UP it, holding `side` (0: none) through its top's vault, until he rests */
  const climbOn = (s: Spot, side: -1 | 0 | 1, _x: number): Spot | null => {
    const pad: Pad = { up: true, ...(side < 0 ? { left: true } : side > 0 ? { right: true } : {}) };
    let climbed = false;
    for (let f = 0; f < 300; f++) {
      if (!step(pad)) return null;
      if (rp.p.climbing) { climbed = true; continue; }
      if (climbed && rp.p.grounded && rp.standingOn >= 0) return landed(s, rest());
    }
    return null;
  };
  /** walk along his piece to x (grounded on it all the way); false if he leaves it or is blocked */
  const walkTo = (s: Spot, x: number): boolean => {
    let still = 0, lastX = rp.p.x;
    for (let f = 0; f < 300; f++) {
      const dx = x - rp.p.x;
      if (Math.abs(dx) <= 3) {
        for (let g = 0; g < 4; g++) if (!step({})) return false;
        return rp.p.grounded && rp.standingOn === s.id;
      }
      if (!step(dx < 0 ? { left: true } : { right: true })) return false;
      if (!rp.p.grounded || rp.standingOn !== s.id) return false;
      if (Math.abs(rp.p.x - lastX) < 0.5) { if (++still > 10) return false; } else still = 0;
      lastX = rp.p.x;
    }
    return false;
  };
  /** where on his piece he stands to take a trunk: over it, or at the piece's end nearest it */
  const standX = (s: Spot, T: Vine) => { const P = piece(s.id)!; return Math.max(P.x + 3, Math.min(P.x + P.width - 3, T.x)); };
  /** climb UP a trunk whose foot he stands by (grabbed from the ground), vaulting its top each way */
  const climbUp = (s: Spot, T: Vine, side: -1 | 0 | 1): Spot | null => {
    at(s);
    if (!walkTo(s, standX(s, T))) return null;
    return climbOn(s, side, T.x);
  };
  /** a flick into a trunk beside his piece: run to the end nearest it, jump toward it with up held, then climb up it */
  const flickTo = (s: Spot, T: Vine, side: -1 | 0 | 1): Spot | null => {
    at(s);
    const P = piece(s.id);
    if (!P) return null;
    const dir: -1 | 1 = T.x < s.x ? -1 : 1;
    const toward: Pad = dir < 0 ? { left: true } : { right: true };
    let t = -1;
    for (let f = 0; f < 240; f++) {
      const p = rp.p;
      const nearEnd = dir < 0 ? p.x - P.x < EDGE : P.x + P.width - p.x < EDGE;
      if (t < 0 && p.grounded && (nearEnd || Math.abs(p.x - T.x) < 120)) t = 0;
      const pad: Pad = t < 0 ? toward : t === 0 ? { ...toward, press: true, jump: true } : t <= FLICK ? { ...toward, jump: true } : { ...toward, up: true };
      if (!step(pad)) return null;
      if (t >= 0) t++;
      if (rp.p.climbing) return climbOn(s, side, T.x);
      if (t > 3 && rp.p.grounded) return null;
      if (t < 0 && !rp.p.grounded) return null;
    }
    return null;
  };
  /** NOT TAUGHT (the naming run only): climb DOWN a trunk whose top is on his piece, holding down until he rests at its foot */
  const downTrunk = (s: Spot, T: Vine): Spot | null => {
    at(s);
    if (!walkTo(s, standX(s, T))) return null;
    for (let f = 0; f < 300; f++) {
      if (!step({ down: true })) return null;
      if (!rp.p.climbing && rp.p.grounded && rp.standingOn >= 0 && rp.standingOn !== s.id) return landed(s, rest());
    }
    return null;
  };

  // (the start: he comes to rest where the stage starts him)
  rp.stand(st.spawnX, st.spawnY);
  const start = rest(240);
  const reached = new Map<number, { spot: Spot; step?: Step }>();
  const probe: Probe = { setting: e.easy ? 'easy' : 'normal', finished: false, reached, way: [], frames: 0 };
  const sc = rp.stage as unknown as { heartFalls?: Array<{ x0: number; x1: number; y?: number; soft?: boolean }>; config: { levelWidth: number; levelHeight: number } };
  probe.scene = { plats: rp.platforms.map((p) => ({ id: p.id, x: p.x, y: p.y, width: p.width, type: p.type })), hurts: [...(sc.heartFalls ?? [])], width: sc.config.levelWidth, height: sc.config.levelHeight };
  if (!start) { probe.finished = done(); probe.frames = frames; return probe; }
  reached.set(start.id, { spot: start });
  const queue: Spot[] = [start];
  let exitStep: Step | undefined;
  const take = (from: Spot, to: Spot | null, move: string, act: Act, trunk?: Vine): boolean => {
    if (done()) { exitStep = { from: from.id, to: -1, move, act, trunk }; return true; }
    if (!to || reached.has(to.id)) return false;
    const P = piece(to.id);
    if (!P || !STANDABLE.has(P.type) || (P as { broken?: boolean }).broken) return false;
    reached.set(to.id, { spot: to, step: { from: from.id, to: to.id, move, act, trunk } });
    queue.push(to);
    return false;
  };
  if (follow) {
    // (a found way, played straight through: each move from where the last one left him)
    let s = start;
    probe.start = { x: start.x, y: start.y, t: rp.t };
    probe.marks = [];
    for (const w of follow) {
      probe.marks.push({ frame: frames, move: w.move, x: Math.round(rp.p.x), y: Math.round(rp.p.y) });
      const T = w.act.trunk !== undefined ? rp.vines.find((v) => v.id === w.act.trunk) : undefined;
      const a = w.act;
      const to = a.kind === 'walk' ? walkOff(s, a.dir!) : a.kind === 'drop' ? walkOff(s, a.dir!, true) : a.kind === 'jump' ? jumpOff(s, a.dir!)
        : a.kind === 'climb' ? climbUp(s, T!, a.side ?? 0) : a.kind === 'flick' ? flickTo(s, T!, a.side ?? 0) : downTrunk(s, T!);
      if (done()) { probe.finished = true; break; }
      if (!to || to.id !== w.to) break;
      probe.way.push(w);
      s = to;
    }
    probe.frames = frames;
    return probe;
  }
  search: while (queue.length) {
    const s = queue.shift()!;
    const P = piece(s.id);
    if (!P) continue;
    // (on the exit's own piece: walk to the door, each way)
    for (const dir of [-1, 1] as const) {
      if (take(s, walkOff(s, dir), dir < 0 ? 'walk left' : 'walk right', { kind: 'walk', dir })) break search;
      if (take(s, walkOff(s, dir, true), dir < 0 ? 'step off left' : 'step off right', { kind: 'drop', dir })) break search;
      if (take(s, jumpOff(s, dir), dir < 0 ? 'jump left' : 'jump right', { kind: 'jump', dir })) break search;
    }
    const trunks = rp.vines.filter((v) => v.vineType === 'tree_climb' && !v.off);
    for (const T of trunks) {
      // (in reach from his piece: within the engine's grab reach of a spot he can stand on, engine.ts nearTreeVine, vinePair.ts GRAB_REACH)
      const onIt = T.x > P.x - GRAB_REACH + 4 && T.x < P.x + P.width + GRAB_REACH - 4;
      // (from the ground: a trunk whose foot is at his piece, not its very top, where up is a jump: engine.ts's grab)
      if (onIt && P.y > T.topY + 14 && P.y <= T.bottomY + 25) {
        for (const side of [0, -1, 1] as const) if (take(s, climbUp(s, T, side), `climb up the trunk at x ${Math.round(T.x)}`, { kind: 'climb', side, trunk: T.id }, T)) break search;
      } else if (!onIt && Math.min(Math.abs(T.x - P.x), Math.abs(T.x - P.x - P.width)) < 200 && T.topY < P.y - 20 && T.bottomY > P.y - 140) {
        // (a flick into a trunk off his piece's end: 'Flick up into the trunk to grab it')
        for (const side of [0, -1, 1] as const) if (take(s, flickTo(s, T, side), `flick into the trunk at x ${Math.round(T.x)} and climb up`, { kind: 'flick', side, trunk: T.id }, T)) break search;
      }
      if (climbDown && onIt && P.y >= T.topY - 12 && P.y <= T.topY + 14) {
        if (take(s, downTrunk(s, T), `CLIMB DOWN the trunk at x ${Math.round(T.x)}`, { kind: 'down', trunk: T.id }, T)) break search;
      }
    }
  }
  probe.frames = frames;
  if (exitStep) {
    probe.finished = true;
    const way: Step[] = [exitStep];
    for (let id = exitStep.from; reached.get(id)?.step; id = reached.get(id)!.step!.from) way.unshift(reached.get(id)!.step!);
    probe.way = way;
  }
  return probe;
}

/** one setting's verdict: `refuse` (by name: no way to the exit, the climb down allowed) and `climbDown` (the reported line: the taught
 *  moves alone do not finish; undefined when they do, or when the roll is refused) */
export interface FinishVerdict { refuse: string[]; climbDown?: string }

/** the verdict the seed list applies (see the header), on one setting */
export function finishVerdict(cfg: LevelConfig, replay: Replay, difficulty: Setting): FinishVerdict {
  if (!probesFinish(cfg)) return { refuse: [] };
  const down = finishProbe(cfg, replay, difficulty, { climbDown: true });
  if (down.setting !== difficulty) throw new Error(`finish probe: asked for ${difficulty}, the engine played ${down.setting}`);
  const where = (p: Probe, id: number) => `the floor at y ${Math.round(p.reached.get(id)?.spot.y ?? NaN)} (piece #${id})`;
  if (!down.finished) {
    const low = [...down.reached.values()].sort((a, b) => b.spot.y - a.spot.y)[0];
    return { refuse: [`no way to the exit (${difficulty}): ${down.reached.size} pieces reached with the climb down, the lowest ${low ? where(down, low.spot.id) : 'none'}`] };
  }
  // (a way with no climb down on it is a taught way: nothing to report)
  if (!down.way.some((w) => w.move.startsWith('CLIMB DOWN'))) return { refuse: [] };
  const taught = finishProbe(cfg, replay, difficulty);
  if (taught.finished) return { refuse: [] };
  // (the first climb down on the way that leaves a floor the taught moves reach: the closed floor)
  const first = down.way.find((w) => w.move.startsWith('CLIMB DOWN') && taught.reached.has(w.from)) ?? down.way.find((w) => w.move.startsWith('CLIMB DOWN'))!;
  const T = first.trunk!;
  const intro = introduceMiss(down, first, difficulty);
  return { refuse: intro ? [intro] : [], climbDown: `a closed floor whose only way down is a climb down (${difficulty}): ${where(down, first.from)}, ${taught.reached.size} pieces reached with the taught moves; its way on is the trunk at x ${Math.round(T.x)} (top ${Math.round(T.topY)} to ${Math.round(T.bottomY)})` };
}

/** the narrowest view each way, in world px (cameraFollow.ts VIEW_PHONES at the usual zoom): the trunk top must be on it */
/** how far either side of a trunk's line its top must be on the view: the trunk (44 px at the floor) and its lit hole */
export const TOP_SEEN = 30;
export function viewWidths(levelH: number): { up: number; side: number } {
  const w = (ph: ReadonlyArray<readonly [number, number]>) => Math.min(...ph.map(([a, b]) => a / usualZoom(a, b, levelH)));
  return { up: w(VIEW_PHONES.up), side: w(VIEW_PHONES.side) };
}

/**
 * THE INTRODUCE (R-165.663, the lead's GO 12-02 on KIT-W3a-ak's plan: "the FIRST climb-down on every roll is an INTRODUCE beat: a safe
 * storey (no thorns, no pit under it) where the trunk going down is the only obvious way on"; and "the trunk top is on screen from where he
 * lands on that storey, upright and sideways"). The first closed floor on the way (the first climb down the taught moves cannot do
 * without) is judged; a miss is named, the roll refused:
 *   - a hurt place on its storey (a hurt bed, Normal's thorns or Easy's soft moss, under any gap in the run of wood he stands on), or under
 *     the trunk he climbs down;
 *   - the trunk's top off the view from where he first comes to rest on that storey (the camera centred on him, held inside the stage's
 *     width), on the narrowest upright or sideways phone.
 */
export function introduceMiss(down: Probe, first: Step, difficulty: Setting): string | undefined {
  const T = first.trunk!;
  const sc = down.scene;
  if (!sc) return undefined;
  const y = T.topY;
  // (the storey: every piece of wood level with the trunk's top (2 px), the gaps he jumps between them included: the thorn storey's
  //  hollows lie between its banks, so the run that holds the trunk alone (972-1280 on today's seed 7) would leave them out)
  const level = sc.plats.filter((p) => p.type !== 'fragile' && Math.abs(p.y - y) <= 2);
  const a = Math.min(T.x, ...level.map((p) => p.x)), b = Math.max(T.x, ...level.map((p) => p.x + p.width));
  const pre = `the first climb-down is not an introduce (${difficulty}): the trunk at x ${Math.round(T.x)} off the floor at y ${Math.round(y)} (x ${Math.round(a)}-${Math.round(b)})`;
  // (a hurt place on that storey: a bed under its floor's line, inside the run's span, within the storey's own depth; or under the trunk)
  const onStorey = sc.hurts.find((h) => h.x1 > a && h.x0 < b && (h.y ?? Infinity) > y && (h.y ?? Infinity) < y + 400);
  if (onStorey) return `${pre}: its storey has a hurt place (x ${Math.round(onStorey.x0)}-${Math.round(onStorey.x1)}, y ${Math.round(onStorey.y ?? NaN)}${onStorey.soft ? ', soft' : ''})`;
  const under = sc.hurts.find((h) => h.x0 <= T.x && h.x1 >= T.x && (h.y ?? Infinity) > y && (h.y ?? Infinity) <= T.bottomY + 60);
  if (under) return `${pre}: a hurt place lies under the trunk (x ${Math.round(under.x0)}-${Math.round(under.x1)}, y ${Math.round(under.y ?? NaN)})`;
  // (where he first comes to rest on that storey, on the way)
  const k = down.way.indexOf(first);
  let land: Spot | undefined;
  for (let i = 0; i <= k; i++) {
    const sp = down.reached.get(down.way[i].from)?.spot;
    if (sp && Math.abs(sp.y - y) <= 2 && sp.x >= a - 2 && sp.x <= b + 2) { land = sp; break; }
  }
  if (!land) return undefined;
  const V = viewWidths(sc.height);
  for (const [side, vw] of [['upright', V.up], ['sideways', V.side]] as const) {
    const x0 = Math.max(0, Math.min(sc.width - vw, land.x - vw / 2));
    // (the trunk and its lit hole, 30 px each side of its line: the cut's box runs 55 px out in its roots, past a wall the view stops at)
    if (T.x - TOP_SEEN < x0 || T.x + TOP_SEEN > x0 + vw) return `${pre}: its top is off the ${side} view (${Math.round(vw)} px) from where he lands on the storey (x ${Math.round(land.x)})`;
  }
  return undefined;
}
