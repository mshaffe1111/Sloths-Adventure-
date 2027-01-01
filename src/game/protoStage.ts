/**
 * protoStage — what the game shares with the old hand-built stages of Worlds 1, 3 and 4 (and 2-8, still built by w2Stages.ts): their names (HAND_STAGES: whom the loading screen and the generator still ask about), what a built stage carries besides its pieces
 * (ProtoExtras, StageHint), the dice, the dressing pass, and how the pushed log, the golden seed and the leaves over a nook are drawn. The builders themselves are oldStages.ts, for tests and tools alone since every level
 * is laid by hand (12-31, ENG-W6LEAF); no game file may import that one (oldKitsGone.test.ts).
 */
import { newStagesOn } from './extraStages.ts';
import type { GeneratedStage } from './stageGenerator.ts';
import type { Collectible, LevelConfig, Platform } from './types.ts';
import type { Difficulty } from './difficulty.ts';
import type { Bush, WatchZone } from './watcher.ts';
import type { SkillId } from './skills.ts';
import type { W3Decor } from './w3Art.ts';
import type { ThornVine } from './thornVine.ts';
import type { W4Extras } from './w4Play.ts';
import { clearLookalikes, DRESS_WORLDS, dressSets } from './artDress.ts';
import { w1DressWidth } from './w1NewArt.ts';
import { specFor as specForAll } from './mixer/stages.ts';
import { dressSize } from './dressArt.ts';
import { inDoorBox } from './mixer/propSupport.ts';
import type { RoomSpec, RoomTips } from './puzzleKit.ts';
/** a stage's mixer spec (mixer/stages.ts) */
// (the mixer's specs: 1-1's alone since 1-5 rolls on gen2, w1Arc15.ts)
export const specFor = (id: string) => specForAll(id as never);

/** every stage built the new way so far (behind the New stages switch): stage id -> its plan */
export type StagePlan = '1-1' | '1-9' | '3-2' | '3-3' | '3-4' | '3-5' | '3-6' | '3-7' | '3-8' | '3-9' | '4-1' | '4-2' | '4-3' | '4-4' | '4-5' | '4-6' | '4-7' | '4-8' | '4-9' | '5-1' | '5-2' | '5-3' | '5-4' | '5-5' | '5-6' | '5-7' | '5-8' | '5-9' | '6-1' | '6-8' | '6-3' | '6-5';
export const HAND_STAGES: Record<string, StagePlan> = { '1-1': '1-1', '3-2': '3-2', '3-3': '3-3', '3-4': '3-4', '3-5': '3-5', '3-6': '3-6', '3-7': '3-7', '3-8': '3-8', '3-9': '3-9', '4-1': '4-1', '4-2': '4-2', '4-3': '4-3', '4-4': '4-4', '4-5': '4-5', '4-6': '4-6', '4-7': '4-7', '4-8': '4-8', '4-9': '4-9', '5-1': '5-1', '5-2': '5-2', '5-3': '5-3', '5-4': '5-4', '5-6': '5-6', '6-8': '6-8' };
HAND_STAGES['5-5'] = '5-5'; // (the direct level direct/level55.ts)
HAND_STAGES['5-6'] = '5-6'; // (the direct level direct/level56.ts)
HAND_STAGES['5-7'] = '5-7'; // (the direct level direct/level57.ts: listed, or the loading screen fetches the old generator's five animals and not World 5's props)
HAND_STAGES['5-8'] = '5-8'; // (the direct level direct/level58.ts)
HAND_STAGES['6-3'] = '6-3'; // (the direct level direct/level63.ts)
HAND_STAGES['6-5'] = '6-5'; // (the direct level direct/level65.ts)
HAND_STAGES['5-9'] = '5-9'; // (the direct level direct/level59.ts, listed for the same reason as 5-7)
HAND_STAGES['6-1'] = '6-1'; // (the direct level direct/level61.ts)
// 7-4 The Way Down (Matt, 2026-10-29: not a climb; the floor crumbles into a slide seen from behind: w7Slide.ts)

/**
 * The door for tests and tools (ENG-W6LEAF, 12-31): the builder of the old stages above, set by oldStages.ts when a test or a tool opens that file, so an old plan still plays in the real engine
 * through the game's own generateStage. The game never opens it: every stage of the table is laid by hand and taken before (oldKitsGone.test.ts holds both).
 */
export const oldBuilder: { build: ((config: LevelConfig, seed: number, difficulty: Difficulty, finish: (st: GeneratedStage) => GeneratedStage) => GeneratedStage) | null } = { build: null };

/** the stage's length target: a quick, sure player (Matt) needs at least this long (s) */
export const EXPERT_SECONDS = 140;

/** the hand-built stages (HAND_STAGES) are played instead of the generated ones (saved on the device; ?proto=1 also turns it on) */
export function protoStageEnabled(): boolean {
  // the stages rebuilt from the stage plan are the game's stages since 2026-10-24 (Matt tested them; no switch since 2026-10-26).
  // Outside a browser (the generator's own tests) the generated stages are what is being checked, so they are built there; the
  // hand-built stages have their own tests (stage1x.test.ts and the rest), which call buildProtoStage directly. A check of the played
  // stages asks for them outside a browser too (extraStages.ts asPlayed): the one switch for both, newStagesOn
  return newStagesOn();
}
/** ground height, the water line, and the height of a bank of earth */
export const G = 580;

/** a short line shown above Pokey the first time he passes x */
/** `text` is for screen gestures (the default), `pad` and `keys` for the on-screen pad and a keyboard */
export interface StageHint {
  x: number; text: string; pad: string; keys: string; shown?: boolean;
  /** a water line (openWater.ts, ENG-SWIM): what it teaches. Once he has done it the line goes, and one still to come is never said */
  does?: 'swim' | 'dive' | 'leap' | import('./clawRoot.ts').ClawMove | /* [ENG-W6BASKET] in a basket; sat out a look; out and into the next one; on down the line */ 'hide' | 'still' | 'over' | 'line';
  done?: boolean;
  /** only when Pokey is this low or lower (fell to the floor) */
  belowY?: number;
  /** only when Pokey is this high or higher (a climbing stage: the hint waits for his height, not his x) */
  aboveY?: number;
  /** only while Pokey is left of this x (a line about something he has already gone by is not said late, from further on) */
  beforeX?: number;
  /**
   * [top, bottom]: only while his feet (y + height) are inside this height band, in the air or not (R-165.236). A rolled stage's tip
   * carries its section's band (gen2 pipeline `tipBand`): on a climbing stage x alone fired 1-4's four teach tips on the start floor in
   * the first 3 s, 1,200-3,500 px under what they teach. On a flat stage the band holds every place he can be over the section, so the
   * tip fires at the frame x alone fired (src/game/tipBand.test.ts)
   */
  band?: readonly [number, number];
  /**
   * a move tip about one spot (a wide gap, a tall stump): once he stands on the ground past this x the moment has passed, and the line
   * goes, done or not (engine.ts; QA 5-1, 2026-10-26: "Wide gap!" stayed up from the gap on to the next stumps)
   */
  passX?: number;
  /**
   * the thing this line teaches the first time (a mechanic, a creature, a hazard): said once on this device, in the first stage that
   * reaches it, never again in a later stage (Matt's rule: a lesson line is said once per save). Without it the line is the stage's own
   * (said the first time that stage is played)
   */
  firstOf?: string;
  /**
   * a stage's own TEACH line (its first trap, a new creature's way): Dot says it as a teach line, which waits for a clear moment (up
   * to TEACH_WAIT_MS) rather than being old news after a few seconds, stays its full reading time, and is never cut by a stock lesson
   * (dotLines.ts engineGuideLine `teach`). The stage's data says so; the engine names no stage
   */
  teach?: true;
  /**
   * the THING this line teaches (a dotTips.ts FIRST_OF thing: 'chimes'): the level's data names it, so the line is that thing's teach.
   * Tips says a thing once per save, by whichever line comes first (this one, a kit's tip about it, a zone's fallback); Help once a
   * stage. A line that names no thing is as before (ENG-CHIME: 4-2's gust row and the kit's chime tip were both said)
   */
  thing?: string;
  /**
   * a stage's own STORY beat (2-7's hand-over and race challenge, a line said once after a moment): said by this speaker as a story
   * line, on the story switch on every help setting (engine.ts GuideOpts `who`; dotLines.ts engineGuideLine). Without it a plain line
   * is chatter to Tips, Normal's default, and is dropped there (dotGuideHelp.ts helpAllows; ENG-JETTY's scan). The data says so
   */
  story?: import('./speaker.ts').SayWho;
  /** the wants (ids) the line is about, as its level says (direct/lay.ts Say.about): done, up or waiting, when one is calmed
   *  (GuideLine.about) */
  about?: readonly string[];
  /** it waits for this moment too (engine.ts `moments`: a calmed want's `want:<id>:<part>`, wantPlay.ts wantMoments); its x a floor */
  on?: string;
  /** said only once he has been this long (s) in its place (x to beforeX, its band), and never once the moment `unless` has come; `spent`: how
   *  long he has been there this run (waitLine.ts; ENG-W5T) */
  after?: number;
  unless?: string;
  spent?: number;
  /** as it is said the picture goes over to this place and comes back, the card up all the while (lookAlong.ts SAY_LOOK; ENG-W7DIG) */
  look?: readonly [number, number];
  /** when it was said this run (s): a carving may wait till it is read (pieces/picturePiece.ts PictureRow.hears) */
  saidAt?: number;
  /**
   * a stage's WARNING before what costs a life (the pipeline's water line before the first deep river): Dot says it as a must, on every
   * help setting (engine.ts GuideOpts `warn`; dotLines.ts engineGuideLine). Without it the words decide, and "This river's deep. Don't
   * touch the water!" read as information and was dropped on Tips, Normal's default (R-165.412). The data says so
   */
  warn?: true;
}
/** leaves drawn in front of a hidden nook; they part when Pokey comes close */
export interface LeafCover { x: number; y: number; w: number; h: number }

/** what a stage's drawn water is, which picks its art: deadly and teaching water is the world's murky pit water, calm is swim water */
export type WaterKind = 'calm' | 'deadly' | 'teaching';
/** the art a kind of water draws with: one rule, read by the draw (engine.ts) and the mixer's element gate */
export const waterArt = (kind: WaterKind | undefined): 'pit' | 'calm' => (kind === 'calm' ? 'calm' : 'pit');

export interface ProtoExtras {
  hints: StageHint[];
  covers: LeafCover[];
  /** the stage's cast and drop traps, when its brief names a cast (castPlay.types.ts): the kit runs these animals, not predatorAI.ts */
  cast?: import('./castPlay.types.ts').CastData;
  /** the stage's wants (the want kit, wants/types.ts; laid by direct/lay.ts, run by wantPlay.ts) */
  wants?: import('./wantPlay.ts').WantLaid[];
  /** the beats, for the blueprint and the tests: [x0, x1, name] */
  beats: Array<[number, number, string]>;
  /** pickups the last pass had to move to where he can get them (flowerReach.ts): a hand-built stage should need none */
  movedPickups?: number;
  /** the stage places every petal itself (the mixer's stages): the petal pass adds none; mixer/post.ts ownPetals keeps the pass's rules */
  ownPetals?: boolean;
  /** scenery trunks behind the boughs (not climbs: protoArt.ts setDecoTrunks), the mixer's stages */
  trunks?: Array<{ x: number; topY: number; bottomY: number; w?: number; holdY?: number }>;
  /** leafy clumps at the boughs' free ends, behind them (the mixer's stages; protoArt.ts setDecoTrunks) */
  leaves?: Array<{ x: number; y: number; w: number; flip?: boolean }>;
  /** far-off twinkles, dressing only (the mixer's 1-5 n9: "Something shiny, far away"), engine.ts drawGlint */
  glints?: Array<{ x: number; y: number }>;
  /** dressing from World 1's new painted pieces (w1NewArt.ts, the mixer's stage spec `dress`): a frame name, its centre x and the ground
   *  it stands on (1-1: the squirrels who watch him leave); the bootprint clue is its own decal, flush on the piece top at b (w1NewArt.ts drawW1Clue) */
  mixDress?: Array<{ n: string; x: number; b: number; flip?: boolean }>;
  /** where the stage's find stands (gen2: the first 'findSpot' socket a laid brick carries): x, and the top b of the piece it is on.
   *  stageGenerator addFinds puts the find there (26 px over b, as on any spot) instead of on a ledge picked by a hash */
  findSpot?: { x: number; b: number };
  /** drawn water a stage declares (engine.ts drawWaterAndFlags): from x0 to x1, its surface at y, a body to below the ground. Its `kind`
   *  picks its art (the designer, 11-05): 'deadly' (the default) and 'teaching' are the world's painted pit water (World 1's murky creek,
   *  stageArt.ts drawPitWater), 'calm' is the clear swim water (calmWaterArt.ts), only where he swims, from 6-7 on. Lily pads over it draw
   *  on its surface; falling in is a splash, then under it, then the stage's own fall */
  water?: Array<{ x0: number; x1: number; y: number; kind?: WaterKind }>;
  /** hollows in climb trunks (1-4): drawn on the trunk at this height, glowing once he is close */
  hollows?: Array<{ x: number; y: number }>;
  /**
   * a ring of branches walled at its far end (1-9): snakes drop from the canopy in waves when he comes in, and the wall opens when
   * every one of them is down. Each drop names the surface it lands on. In 3-9's ring the prowlers leap in out of the dark instead.
   */
  ring?: { x0: number; x1: number; wallId: number; waves: Array<Array<{ x: number; surface: number; kind: 'snake' | 'boa' | 'ocelot' | 'jaguar' }>> };
  /** the dirty tide that comes in under him as he climbs (6-8: risingTide.ts) */
  tide?: import('./risingTide.ts').TidePlan;
  /**
   * the top of a climb opening onto the next world (6-8: the ruins of World 7): from height `from` to `full` (world y) the backdrop turns
   * to `strips` (backdrop stems) in golden light, loaded once he is above `load`; standing on the crown (`crown`, its top) the view pulls back
   */
  reveal?: { from: number; full: number; load: number; crown: number; strips: { far: string; mid: string; near: string } };
  /** 6-8's dressing from Matt's painted World 6 pieces: hides and arches on the shelves, the root wall behind (w6StiltArt.ts) */
  stilt?: import('./w6StiltArt.ts').StiltDecor[];
  /** 6-8's ledges painted in Matt's other World 6 pieces (their platforms are art 'stilt': w6StiltArt.ts) */
  stiltLedges?: import('./w6StiltArt.ts').StiltLedge[];
  /** a stage that shows more of the world than usual (engine applyZoom: world px tall sideways, wide upright), as 4-7's w4.view */
  view?: { land: number; port: number };
  /** bushes to hide in, and the stretches the eagle watches (1-7: watcher.ts) */
  bushes?: import('./watcher.ts').Bush[];
  watch?: import('./watcher.ts').WatchZone[];
  /**
   * the little ones freed from its cages follow him home (2-3 "Walk Them Home": follow.ts, run by followPlay.ts): the world's follow row
   * (World 2's W2_FOLLOW). On such a stage the watched stretches are herons that read the line, never him, and the goal counts the little
   * ones home, not freed (goals.ts rescueCount)
   */
  follow?: import('./follow.ts').FollowRow;
  /** the little ones he LEADS home at their own pace (3-9's blind salamander: lead.ts, one per row; direct/lay.ts Beat.leads) */
  leads?: import('./lead.ts').LeadRow[];
  /** World 4's rocks, patience spots, falls and pools, chimes, Dot's knots, capuchins and fruit (w4Play.ts) */
  w4?: import('./w4Play.ts').W4Extras;
  /** World 5's chairs, cakes, teapots, threads, sheets, orchids, cocoons, carvings and spiders (w5Kit.ts, run by w5Play.ts) */
  w5?: import('./w5Kit.ts').W5Extras;
  /** the new generator's own extras (gen2/pipeline.ts fillSockets): the water-warning signs at the water's edge */
  gen2?: { waterWarnings?: Array<{ x: number; y: number }> };
  /** Meeca's stage (5-M, after 5-5): the column, the trees she carves, the ferns and the guards' rhythms (meecaStage.ts, run by meecaPlay.ts) */
  meeca?: import('./meecaStage.ts').MeecaStage;
  /** 7-4's slide (w7Slide.ts): the crumble, the chute's courses and the chamber (run by w7SlideRun.ts) */
  slide?: import('./w7Slide.ts').SlideStage;
  /** World 3's sleeping thorn vines (3-5: thornVine.ts) */
  thorns?: import('./thornVine.ts').ThornVine[];
  /** World 3's painted dressing: stalactites, glowworm threads, ferns, the grotto mouth (protoStage.ts, drawn by w3Art.ts) */
  w3decor?: import('./w3Art.ts').W3Decor[];
  /** Matt's World 3 and 4 puzzle sheets set in as dressing once the stage is built (artDress.ts): pictures only */
  kitDecor?: import('./puzzleArt.ts').KitDecor[];
  /** dressing pieces the start clearance could find no clear spot for within a screen (placeDress), by name and where they stood */
  dressDropped?: Array<{ n: string; x: number; b: number }>;
  /** Worlds 1, 2 and 5: the bank, hanging and clutter sets (artDress.ts dressSets; pictures only) */
  dress?: import('./dressArt.ts').DressPiece[];
  /** any inventory piece a stage's data places as dressing, by catalog id, at the inventory's scale (art/invDress.ts; pictures only) */
  invDress?: import('./art/invDress.ts').InvDress[];
  /** World 2's painted dressing: reeds, lily pads, the village's doors and signs, and its folk (w2Stages.ts, drawn by riverArt.ts) */
  decor?: import('./riverArt.ts').W2Decor[];
  /** 2-6: the house's inside climbs are drawn as the village's ladders (riverArt.ts drawLadder), not trunks (w2Arc26.ts finish26) */
  ladders?: boolean;
  /** 4-1 and 4-6's catch branches under the hop gaps of the climb (platform id, the gap's two planks) */
  catches?: Array<{ plat: number; planks: [number, number] }>;
  /** 2-6: the face of the river bank the village is dug into, behind the whole climb (w2Arc26.ts finish26; drawn by protoArt.ts drawEarthWall) */
  bankWall?: { x0: number; x1: number; top: number; bottom: number };
  /** moves this stage lends him whether or not he has learned them yet (the control test's rope stretch needs Shimmy Rope) */
  grant?: SkillId[];
  /** the old control test's mix (R-165.151: the course is deleted and nothing sets it; engine.ts still reads it, B14's file: it goes with
   *  engine.ts's next change) */
  mix?: string;
}

/** a small seeded random stream (mulberry32): the same seed always builds the same stage */
export function stream(seed: number) {
  let a = (seed * 2654435761) >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    f: next,
    /** a number between a and b */
    r: (a: number, b: number) => a + (b - a) * next(),
    /** a whole number from a to b */
    i: (a: number, b: number) => a + Math.floor(next() * (b - a + 1)),
    chance: (p: number) => next() < p,
    pick: <T,>(xs: readonly T[]) => xs[Math.floor(next() * xs.length)],
    shuffle: <T,>(xs: T[]) => {
      for (let k = xs.length - 1; k > 0; k--) {
        const j = Math.floor(next() * (k + 1));
        [xs[k], xs[j]] = [xs[j], xs[k]];
      }
      return xs;
    },
  };
}

/** Pokey's body width (engine.ts: the hero is 44 px wide) */
const HERO_W = 44;
/** a dressing piece clear of the spawn (one body width either side of his body) and of the stage's own set dressing */
export function dressClear(d: { n: string; x: number; b: number }, st: { spawnX: number; spawnY: number; exitTotemX?: number; exitTotemY?: number; proto?: ProtoExtras }): boolean {
  // (nothing in front of the way out: the exit door's box, the door gate's own (the lead, 11-05: gen2 1-1's rolls dressed the door))
  if (inDoorBox(d, st)) return false;
  let w = 60, h = 60;
  try { ({ w, h } = dressSize(d.n as never)); } catch { /* a piece with no frame: 60 px */ }
  const x0 = d.x - w / 2, x1 = d.x + w / 2;
  // (the spawn's clear zone: his body, x .. x + 44, and one body width either side; only pieces near his feet's height)
  if (x1 > st.spawnX - HERO_W && x0 < st.spawnX + 2 * HERO_W && Math.abs(d.b - st.spawnY) < 120) return false;
  for (const m of st.proto?.mixDress ?? []) {
    const mw = w1DressWidth(m.n) || 60;
    if (x1 > m.x - mw / 2 && x0 < m.x + mw / 2 && Math.abs(d.b - m.b) < 80) return false;
  }
  // (a stage's own set piece its finish marked `clear` (2-9's court): nothing dresses it, with a margin (BUILD-29-p: Easy's quay frog sat
  // in a lily carpet, its crab on the dais's edge))
  for (const m of st.proto?.decor ?? []) {
    if (!m.clear) continue;
    const mw = (m.w ?? 100) / 2 + DECOR_CLEAR;
    if (x1 > m.x - mw && x0 < m.x + mw && Math.abs(d.b - m.b) < 80) return false;
  }
  return true;
}
/** px a dressing piece keeps from a `clear` set piece's side (dressClear) */
export const DECOR_CLEAR = 24;

/** a screen's width (px, sideways): the farthest a dressing piece is moved to clear the start */
const DRESS_MOVE_MAX = 1400;
/**
 * The start clearance (the designer's ruling, 11-05 1:02 PM, ENGINE-SPEC 3744e38a0): a dressing piece on Pokey at the start or on a set
 * piece is MOVED, never deleted. Along its own surface (the landing whose top it stands on), away from the spawn so it keeps its side of
 * him, to the first spot where it is clear (dressClear) and overlaps no other dressing piece there; its facing and its layer are its own
 * still. Dropped only when no clear spot lies within a screen on that surface: each such piece is returned in `dropped`.
 */
export function placeDress<T extends { n: string; x: number; b: number }>(ds: T[], st: { spawnX: number; spawnY: number; exitTotemX?: number; exitTotemY?: number; platforms: readonly Platform[]; proto?: ProtoExtras }): { kept: T[]; dropped: T[] } {
  const kept: T[] = [], dropped: T[] = [];
  const width = (d: T) => { try { return dressSize(d.n as never).w; } catch { return 60; } };
  const free = (d: T, x: number, others: T[]) => others.every((o) => o === d || Math.abs(o.b - d.b) >= 80 || Math.abs(o.x - x) >= (width(o) + width(d)) / 2);
  for (const d of ds) {
    if (dressClear(d, st)) { kept.push(d); continue; }
    const w = width(d);
    const on = st.platforms.find((q) => Math.abs(q.y - d.b) < 4 && d.x >= q.x && d.x <= q.x + q.width);
    const lo = on ? on.x + w / 2 : -Infinity, hi = on ? on.x + on.width - w / 2 : Infinity;
    // (away from the door when it stands in the door's box, else away from the spawn, keeping its side of him)
    const dir = inDoorBox(d, st) ? (d.x >= st.exitTotemX! ? 1 : -1) : d.x >= st.spawnX + HERO_W / 2 ? 1 : -1;
    let at: number | undefined;
    for (let dx = 10; dx <= DRESS_MOVE_MAX && at === undefined; dx += 10) {
      const x = Math.round(d.x + dir * dx);
      if (x < lo || x > hi) break;
      if (dressClear({ ...d, x }, st) && free(d, x, [...kept, ...ds])) at = x;
    }
    if (at === undefined) dropped.push(d);
    else { d.x = at; kept.push(d); }
  }
  return { kept, dropped };
}

/**
 * Worlds 1, 2, 5 and 8-10: the dressing sets (artDress.ts dressSets), on any of their stages (hand-built, World 2's, the new
 * generator's, and Worlds 8-10's old-generator stages, which have no `proto`: theirs go on the stage's own `dress`)
 */
export function addDress(st: GeneratedStage & { proto?: ProtoExtras; kit?: { rooms: RoomSpec[] } }, seed: number) {
  const c = st.config;
  if (!DRESS_WORLDS.includes(c.worldIndex as (typeof DRESS_WORLDS)[number]) || c.objectiveType === 'boss_lair') return;
  // (Worlds 1-7's old-generator stages, 5-6, 5-8, 7-2, 7-8: dressed too since hf-props, 2026-10-31; theirs go on the stage's own `dress`)
  if (!st.proto && c.worldIndex < 8 && c.secret) return;
  // (decor never looks like a danger: a piece showing a foe this stage fields is swapped or left out, artDress.ts HAZARD_LOOKALIKE)
  const foes = new Set<string>(st.enemies.map((e) => e.type));
  let ds = clearLookalikes(dressSets({ world: c.worldIndex, stage: c.miniIndex, seed, platforms: st.platforms, rooms: st.kit?.rooms ?? [], collectibles: st.collectibles, checkpoints: st.checkpoints }), foes);
  // (nothing stands on Pokey at the start, and nothing on a stage's own set dressing: no piece within one body width (44 px) of his
  // spawn, none overlapping a set piece such as 1-1's squirrels (the lead, 11-05: the frog sat on a squirrel). On every stage the engine
  // builds from its spec; the shipped stages' 60 start pieces (hollows, logs, cages at some worlds' starts) wait on the designer's ruling,
  // as some may be designed start scenes)
  // (moved clear, never deleted: the designer's 1:02 ruling, placeDress; what finds no spot is listed on the stage, proto.dressDropped)
  if (specFor(c.id) || st.proto?.decor?.some((m) => m.clear)) {
    const { kept, dropped } = placeDress(ds, st);
    ds = kept;
    if (dropped.length && st.proto) st.proto.dressDropped = dropped.map((d) => ({ n: d.n, x: d.x, b: d.b }));
  }
  if (!ds.length) return;
  // (a stage's own set dressing, laid by its builder before the sets (1-5's leaf-signs and root tunnel, its emitters; her marks in their
  // trunks, World 1's finish), is kept and drawn over the sets: the sets used to replace it)
  if (st.proto) st.proto.dress = [...ds, ...clearLookalikes(st.proto.dress ?? [], foes)];
  else st.dress = ds;
}
export const KNOT_PULLEY_TIPS: RoomTips = { enter: 'I knotted us a pulley!', hold: 'Stand on the lift. Tap to drop it in.', open: 'Up you go!', nudge: 'That basket looks empty.', move: 'Fill the basket to raise the lift.' };

// ---------------------------------------------------------------------------------------------------------------------------
// golden seeds: the secrets, saved per stage

const seedKey = (stageId: string, n: string) => `sloth_seed_${stageId}_${n}`;
export function seedFound(stageId: string, n: string): boolean {
  try {
    return localStorage.getItem(seedKey(stageId, n)) === '1';
  } catch {
    return false;
  }
}
export function markSeedFound(stageId: string, n: string) {
  try {
    localStorage.setItem(seedKey(stageId, n), '1');
  } catch {
    /* ignore */
  }
}

// ---------------------------------------------------------------------------------------------------------------------------
// drawing: the log, the seeds and the leaves over the nook

export function drawPushLog(ctx: CanvasRenderingContext2D, p: Platform, t: number) {
  const { x, y, width: w, height: h } = p;
  const r = h / 2;
  ctx.save();
  // shadow
  ctx.fillStyle = 'rgba(20, 30, 10, 0.28)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h + 2, w * 0.55, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // body
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#9a6a3c');
  g.addColorStop(0.45, '#7a4f2a');
  g.addColorStop(1, '#4f321b');
  ctx.fillStyle = g;
  ctx.strokeStyle = '#2e1d0f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + r * 0.5, y);
  ctx.lineTo(x + w - r * 0.5, y);
  ctx.ellipse(x + w - r * 0.5, y + r, r * 0.5, r, 0, -Math.PI / 2, Math.PI / 2);
  ctx.lineTo(x + r * 0.5, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // bark lines
  ctx.strokeStyle = 'rgba(46, 29, 15, 0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const yy = y + h * (0.22 + i * 0.19);
    ctx.beginPath();
    ctx.moveTo(x + r * 0.6 + i * 6, yy);
    ctx.bezierCurveTo(x + w * 0.4, yy - 4, x + w * 0.6, yy + 4, x + w - r * 0.7, yy);
    ctx.stroke();
  }
  // moss on top
  ctx.fillStyle = '#5f9a3a';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.45, y + 3, w * 0.32, 6, 0, Math.PI, 0);
  ctx.fill();
  // the hollow end, facing the player
  ctx.fillStyle = '#b98a55';
  ctx.strokeStyle = '#2e1d0f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(x + r * 0.5, y + r, r * 0.5, r, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2b1a0c';
  ctx.beginPath();
  ctx.ellipse(x + r * 0.5, y + r, r * 0.3, r * 0.66, 0, 0, Math.PI * 2);
  ctx.fill();
  // a small "push me" shimmer the first seconds of the stage
  const a = 0.25 + 0.2 * Math.sin(t * 3);
  ctx.strokeStyle = `rgba(255, 236, 160, ${a})`;
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 3, y - 3, w + 6, h + 6);
  ctx.restore();
}

export function drawSeed(ctx: CanvasRenderingContext2D, c: Collectible, t: number) {
  const bob = Math.sin(t * 2.2 + c.bobPhase) * 4;
  const x = c.x, y = c.y + bob;
  ctx.save();
  const glow = ctx.createRadialGradient(x, y, 2, x, y, 34);
  glow.addColorStop(0, 'rgba(255, 226, 120, 0.85)');
  glow.addColorStop(1, 'rgba(255, 200, 60, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, 34, 0, Math.PI * 2);
  ctx.fill();
  // the seed: a fat golden teardrop with a little sprout
  const g = ctx.createLinearGradient(x - 10, y - 14, x + 10, y + 14);
  g.addColorStop(0, '#fff3b0');
  g.addColorStop(0.5, '#f2b632');
  g.addColorStop(1, '#b8741a');
  ctx.fillStyle = g;
  ctx.strokeStyle = '#6b3d0c';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x, y - 15);
  ctx.bezierCurveTo(x + 13, y - 4, x + 12, y + 14, x, y + 14);
  ctx.bezierCurveTo(x - 12, y + 14, x - 13, y - 4, x, y - 15);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#58a33c';
  ctx.strokeStyle = '#24451a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x + 6, y - 17, 7, 3.5, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // sparkle
  const s = (Math.sin(t * 4 + c.bobPhase) + 1) / 2;
  ctx.fillStyle = `rgba(255,255,255,${0.5 + 0.5 * s})`;
  ctx.beginPath();
  ctx.arc(x - 4, y - 5, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** leaves in front of the hidden nook: thick until Pokey comes within reach, then they part */
export function drawLeafCover(ctx: CanvasRenderingContext2D, cv: LeafCover, px: number, py: number, t: number) {
  const near = Math.max(0, 1 - Math.hypot(px - (cv.x + cv.w / 2), py - (cv.y + cv.h / 2)) / 260);
  const alpha = 1 - 0.8 * Math.min(1, near * 1.6);
  if (alpha <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  const n = 14;
  for (let i = 0; i < n; i++) {
    const fx = cv.x + ((i * 37) % cv.w);
    const fy = cv.y + ((i * 53) % cv.h);
    const sway = Math.sin(t * 1.3 + i) * 3;
    ctx.fillStyle = i % 3 === 0 ? '#2f6b2a' : i % 3 === 1 ? '#3f8a35' : '#24521f';
    ctx.beginPath();
    ctx.ellipse(fx + sway, fy, 34, 16, (i % 5) * 0.6 - 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
