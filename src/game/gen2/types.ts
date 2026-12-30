/**
 * gen2/types — the data shapes of the new stage generator (DESIGN.md). Pure types and a few constants: no engine, no canvas.
 *
 *   WorldManifest     a world's toybox: moves, creatures (threat cost, terrain), props and linked prop pairs, decor sets, its band
 *   SectionTemplate   one hand-authored building block ("chunk"), in LOCAL pixel space: its pieces (platforms), entry and exit anchors,
 *                     tags (archetypes, Kishotenketsu phases), sockets, difficulty, mirrorable; optionally a puzzle room (puzzle kit)
 *   Socket            a slot inside a section, bound to one of its pieces + t along the top + a normal offset (never a fixed x, y)
 *   StageBudget       pass 1: what this stage must be (seconds, difficulty score D, margins, threat budget, quotas)
 *   MissionGraph      pass 2: the stage's beats as nodes (phase, tension, share of the clock, tags it wants)
 *   Placed* / Gen2Stage the result: a GeneratedStage the engine already plays, plus what was built (for tests, the inspector, curation)
 *
 * Coordinates: x grows right, y grows DOWN (the engine's). "dy" in a template is screen dy: negative is up.
 */
import type { Kept } from './kept.ts';
import type { Drop, DropSite, RollVerdict } from './verdicts.types.ts';
import type { Difficulty } from '../difficulty.ts';
import type { Anchor, PieceSpec, RoomSpec } from '../puzzleKit.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { ProtoExtras } from '../protoStage.ts';
import type { NodeAsks } from './nodeAsks.ts';
import type { Zone } from '../zones.ts';
import type { WorldVerdict } from './worldVerdicts.ts';
import type { ClockDef } from '../stageKit.types.ts';
import type { Collectible, Enemy, EnemyType, LevelConfig, ObjectiveType, Platform, Vine } from '../types.ts';
import type { Rng } from './variety.ts';
import type { RiverRow } from './riverLay.ts';

export type { Difficulty, Rng };

/** a fixed number, or a range [lo, hi] the roll picks from (uniformly) */
export type Range = number | readonly [number, number];

/** the stage kinds the generator builds (the guardian's lair is always hand-built) */
export type Archetype = Exclude<ObjectiveType, 'boss_lair'>;

/** Kishotenketsu (A1) plus the two book-ends and the breather */
export type Phase = 'start' | 'ki' | 'sho' | 'ten' | 'ketsu' | 'rest' | 'goal';

/** what Pokey can do. walk and jump always; the rest unlock through the game (skills.ts, the worlds' lessons) */
/** a move the stage may ask. 'bounce-air': the bounce + air jump combo (a lip only the air jump off a mushroom's bounce reaches): in a stage's
 *  moves only once a stage has taught it (skills.ts comboGuaranteedAt; the lead's ruling 11-15 3:02 PM ET), so a section that `needs` it
 *  leaves the pool until then */
export type Move = 'walk' | 'jump' | 'double' | 'climb' | 'swing' | 'rope' | 'glide' | 'punch' | 'carry' | 'throw' | 'hide' | 'push' | 'bounce-air';

// ───────────────────────────── the world ─────────────────────────────

/** a creature a socket may hold (drawn from the world's bag, paid for from the section's threat budget) */
export interface CreatureDef {
  id: string;
  enemy: EnemyType;
  /** what it costs from a section's threat budget (Gemini: 2 for a beetle, 4 for a cliff hopper) */
  threat: number;
  /** where it can stand: flat ground, a ledge, or in the air (a flier hangs over a stretch) */
  terrain: 'flat' | 'ledge' | 'air';
  /** the shortest patch of ground it may patrol (px) */
  minGround: number;
  /** body size (px) and hit points */
  w: number;
  h: number;
  hp: number;
  /** its feet sit this far under the patch's top (the engine's convention, e.g. World 5's spider at G - 12) */
  footY?: number;
  /** the fields its kind needs beyond the plain Enemy (World 5's spider: hitW, stompable, noThread) */
  extra?: Partial<Enemy>;
  /** Easy keeps it (the world's newest creature always stays on Easy, softened; the rest are paid from the 60% budget) */
  easyFirst?: boolean;
  tags?: string[];
}

/** a world prop a socket may hold (a chair, a cake, a teapot, a humming thread) */
export interface PropDef {
  id: string;
  /** what the sockets ask for */
  tags: string[];
  /** the space it takes along the route (px) and the least gap to another of its kind (Poisson R_min, C2) */
  w: number;
  minApart: number;
  /** a prop that hurts or slows (a cake, a teapot's steam): Easy drops it from sockets marked `easy: 'drop'` */
  hazard?: boolean;
  /** what it costs from a section's threat budget, in the creatures' units (a teapot's steam, the Butler: a prop that acts like an
   *  animal). A socket it would fill holds it only while the section has that much threat left, and it spends it, the way a creature
   *  does, in socket order. Default 0: scenery costs nothing */
  threat?: number;
  /** counts as an action beat for dead time (§2): jumping a thread, dodging steam. Scenery does not */
  beat?: boolean;
  /** the looks it can wear (art keys), rotated by the roll (artRoll.ts rollLook) */
  looks?: string[];
}

/** a linked pair (A7): a source is never placed without its receptor, within [min, max] px of it */
export interface PropPair {
  id: string;
  source: string;
  receptor: string;
  minApart: number;
  maxApart: number;
}

/** a decor set for one job (the garden's bushes, the canopy's moss), rotated by the roll with a cooldown (§4) */
export interface DecorSet {
  id: string;
  job: string;
  /** art keys and their width range */
  items: Array<{ n: string; w: Range }>;
  /** px between items along the ground */
  every: Range;
}

/** how a fall into a gap ends */
export type PitKind = 'soft' | 'water' | 'void';

export interface WorldManifest {
  world: number;
  name: string;
  /** the world's rolling nut and bouncing fruit on a laid chase (gen2/rollLay.ts: their pace, arc, run-in and spacing; World 1's
   *  worlds/w1Cast.ts W1_ROLL). A chase stage's 'roll' sockets need it; with it and no 'roll' socket, the hazards are laid by the
   *  chase's own ground (rollLay.ts layRolling). None: a chase lays no hazard (ENG-CL (6)) */
  rolls?: import('./rollLay.ts').RollLook;
  /** what each stage owns, by stage id (its own beats: a section whose `not` names one is never laid there) */
  owns?: Readonly<Record<string, readonly string[]>>;
  /** the moves a stage of this world may require (on top of walk and jump) */
  moves: Move[];
  /** the world's ground: its top (world y), the bank's depth, the look. `look` 'bough' (ENG-LOOK2, any stage whose kit says so: 1-8 The
   *  Long Branch): every bank and chase section is drawn as the painted bough along its top, over the mist, no soil (protoArt.ts
   *  drawBoughGround); copied onto the stage as GeneratedStage.groundLook */
  ground: { y: number; bankH: number; style: NonNullable<Platform['style']>; look?: 'bough' };
  /** a fall: soft pits (a mossy floor and a step out: a miss costs a climb), water (a life), or nothing (a life) */
  pit: PitKind;
  /** the world's own hazards and named clocks a node code may ask (`:#id`, `:#id@clock`; nodeAsks.ts hazardRegistry, ENG-ASKS R-165.501):
   *  each row names the bricks that lay it and the zone the built stage holds. None: only the four falls */
  hazards?: readonly import('./nodeAsks.ts').HazardDef[];
  /** how deep a soft pit's floor lies under its lips at most (px): a pit too narrow for wide steps out is shallower, its floor one
   *  plain hop under the far lip (pipeline pitSteps: every dip has a one-jump way out, every step a tread a thumb can land on) */
  pitDepth: number;
  /** the world's pit painter, how its falls LOOK (pipeline.ts dropsOf, read by the verdicts' drop.look-lies; INT-E 11-12, the lead: the
   *  world's pit rules, never a world number): today only World 1's, 'w1Pits' (w1Pits.ts paints a soft pit's floor, a marked fall as a
   *  drop and a hollow's hurt floor as the thorn bed, hurtFloor.art 'w1-thorn'). Absent, nothing paints a pit floor */
  pitPainter?: 'w1Pits';
  /** how a RATED node's bag is drawn (pipeline.ts choose; ENG-31FIX 12-05, the lead's ruling (c)). 'leaveOne': the bag draws one fewer
   *  than the node's live candidates, three at the most and one at the least, so the bag and not the nearest-first sort decides between
   *  two or three (3-1's kit: World 3's one root down was never dealt beside its two roots). Absent: three draws. The KIT declares it because
   *  a proven list's seeds must roll their listed plans (seedList.ts seedListBreaches): a kit that changes its draw re-proves its lists */
  ratedDraws?: 'leaveOne';
  /** the world's own judges (R-165.537, worldVerdicts.ts WORLD_VERDICTS): every judge named here runs on every roll, on its own setting,
   *  into gen2.errors (World 3: its dark brick's and its moon's). Absent, the world has none of its own */
  verdicts?: readonly WorldVerdict[];
  /**
   * World 1's floor families (the planner's floor road, engine-floorroad 4fd9e992; the designer's floor ruling, WORLD-RULEBOOK 9a22b846):
   * each roll draws a hop family by weight. A hop roll (h >= `hopRoll`) keeps every soft pit's floor `shallow` under its lips and leans
   * its ground joins to steps (the route reads hops); a jump roll (h <= `jumpRoll`) lays every soft pit's floor `deep` (past the route's
   * 200 px, so it reads jumps) and leans its joins to pits; a roll between mixes them, slot by slot. The stairs out are pitSteps' own.
   * Absent, the world's pits are `pitDepth` on every roll, as before.
   */
  floorRoll?: { hop: Array<{ range: [number, number]; weight: number }>; shallow: number; deep: number; hopRoll: number; jumpRoll: number;
    /** a catch bough under every gap that is not a pit (a jump between ledges, the canopy's: the designer's ac7a233c, 60-120 px), this far
     *  under the gap's lower lip, reaching from 30 px under the near ledge to 50 px under the far one; one jump back up */
    catchDrop?: number;
    /** the catches' looks, cycled in the order they are laid (['log', 'branch'] alternates); absent, every catch is a branch */
    catchStyles?: ReadonlyArray<'branch' | 'log'> };
  /**
   * World 1's per-roll tempo (the mixer's per-roll draw, w1mix.ts:1072 / spec.ts RollRanges; the designer's measured ranges from old 1-1,
   * 53c0b9960): each roll draws its median gap share (triangular min / mode / max) and its rise band (home, or the hilly break on
   * `hillyShare` of rolls), from its own stream. A section's jump shares are scaled by the roll's median over `gap.centre` (never past
   * `gap.p90`), its rises by the roll's band over `rise.centre`, inside the jump's own limits. The hop family is floorRoll's.
   */
  rollRanges?: { gap: { min: number; mode: number; max: number; p90: number; centre: number }; rise: { home: [number, number]; hilly: [number, number]; hillyShare: number; centre: number } };
  /**
   * The rolled stage graph (NODES.md §4, §6: World 1 first): in place of the one fixed SPINE, a stage of this world rolls one of its
   * archetype's graphs from `list` under its brief (`briefs`, by stage id), then rolls each node's shape and dials. The brief constrains
   * and the roll chooses: the stage's lessons (`lessons`) force its teach nodes, `ends` a finale or a quiet end, `trend` the shapes,
   * `branching` the fork count. Absent, or for a stage with no brief, the stage takes the SPINE, as before.
   */
  graphs?: {
    list: StageGraphDef[];
    briefs: Record<string, GraphBrief>;
    terrains?: string[];
    /** length from the chunk count (CHUNK-POOL-BRIEF step 3), never clock-filling: the stage holds round(its target seconds / this)
     *  sections; a quiet node (the arrival, a rest, a cooldown, the exit) one, the working nodes the rest by their shares. The length
     *  repair still adds or takes a whole section where the modelled clock misses the band */
    chunkSeconds?: number;
    /** the hard no-repeat (STAGE-RULES §0c.2), a construction rule: a section's cap when it names none (World 1: 1) */
    maxPerStage?: number;
    /** the world's content mix (NODES.md §7.3), shares of its content nodes, when a brief names no deal of its own */
    mix?: Readonly<Partial<Record<ContentType, number>>>;
    /** where a content type may stand, as a share of the stage's nodes (V12; 1-1's floating: [0.67, 1]) */
    windows?: Readonly<Partial<Record<ContentType, readonly [number, number]>>>;
    /** the move a content type needs taught first (V3; W1: bounce needs the bounce): never dealt to a node before that move's teach */
    typeNeeds?: Readonly<Partial<Record<ContentType, string>>>;
  };
  /** the vertical corridor clamp (Part 3 §1): the route's ground stays between these world y's; inside `soft` px of an edge the
   *  selector leans toward sections that drift back */
  corridor: { top: number; bottom: number; soft: number };
  /** a stage laid up or down (MissionGraph.flow, tower.ts): the tower's world width, px (unset: TOWER.width). A storey runs wall to
   *  wall of it before it turns, so it is how many sections a storey holds */
  tower?: { width: number; /** the look of a mid-stage column's walls and floor (legs.ts columnWalls; unset: the ground's style) */ wall?: Platform['style'] };
  /** the world's difficulty band (§1b), in D units; default: bandFor(world) */
  band?: readonly [number, number];
  creatures: CreatureDef[];
  props: PropDef[];
  pairs: PropPair[];
  decor: DecorSet[];
  /** the pickups the world lays (flower variants) */
  flowers: NonNullable<Collectible['botanicalVariant']>[];
  /** the world's building blocks */
  sections: SectionTemplate[];
  /** the share of the sections one roll favours (its theme: pipeline THEME); default THEME.share once the world holds THEME.from
   *  sections or more, else 1 (every roll draws from them all) */
  themeShare?: Range;
  /** px from the spawn that run as one unbroken ground before anything can hurt (Worlds 8-10's safe start, WIP-6: stageGenerator
   *  SAFE_START): the stitcher lays a plain bank after the start section for whatever the runway and the start leave short */
  safeStart?: number;
  /** on Normal a fall at a swing or a glide (a gap under a liana, a glide gap) costs a heart, not a life, and sets him back on the ledge he
   *  left (World 8, Matt 2026-10-31: "hurt, then cost a life"); no pit is laid under them. Easy's stay soft pits */
  heartFalls?: boolean;
  /** the world's hurt floor, laid under every place marked `hurt` (a roll that lays one with no row fails by name): a fall onto it costs
   *  a heart on Normal and sets him back (Easy: the set-back, no heart). `lesson`: the section `teaches` id that shows it first; `art`: the
   *  painted family the world's painter draws it with; `depth`: px under the gap's lower lip [min, max]; `clearStart`: no hollow this
   *  near the spawn, px */
  hurtFloor?: { lesson: string; art: string; depth: [number, number]; clearStart: number };
  /** the hurt floor's other looks, by name (a jump place's `floor`): the same floor (a heart and a set-back on Normal, a set-back on Easy)
   *  with its own art and depth, e.g. World 1's creek; a place naming a look the world lacks is a build error */
  hurtLooks?: Record<string, { art: string; depth: [number, number] }>;
  /** the world's creaky limb (SectionPiece.creak; gen2/creak.ts): the style its platform is drawn in (World 1: 'branch', drawn
   *  notched as branchCreak), how long it holds once stood on (s, by setting), and the section `teaches` id of its lesson (every limb
   *  laid up to the end of the lesson's section is never needed; after it one may be required anywhere, STAGE-RULES §1). A roll that
   *  lays a creaky limb in a world with no row fails by name */
  creak?: CreakRow;
  /** the stages of the world gen2 must never build (the signature stage, the guardian's lair) */
  handBuilt: string[];
  /**
   * stage id -> sections every roll of that stage holds once (6-7's water room): placed by the plan, never drawn by weight, at the
   * first slot of the first node they fit (of `phase`, when given) inside the corridor; never swapped out (a roll whose required section fails is rolled again) nor
   * trimmed. A required section that fits no node of the stage is an authoring mistake, and the build says so
   */
  required?: Record<string, Array<{ section: string; phase?: Phase }>>;
  /** this world's row for each engine slot a brick's piece may name (SectionPiece.slot, A13): the style its platform takes here and the
   *  inventory pieces that may draw it (built from the world's inventory file: gen2/brickSlots.ts worldSlots) */
  slots?: Readonly<Record<string, { style: NonNullable<Platform['style']>; art: readonly string[] }>>;
  /** this world's river table (place `river` names a row): World 2's W2_RIVERS. A world with none lays no river */
  rivers?: Readonly<Record<string, RiverRow>>;
  /** this world's pad table (place `pads` names a row): World 2's W2_PADS. A world with none lays no pads */
  pads?: Readonly<Record<string, import('./rideLay.ts').PadRow>>;
  /** this world's water wheel table (place `wheel` names a row; ENG-26): World 2's W2_WHEELS. A world with none lays no wheel */
  wheels?: Readonly<Record<string, import('./wheelLay.ts').WheelRow>>;
  /** mechanic -> the stage that teaches it first (a later stage takes it as known: no tip, and sections that use it are open) */
  lessons?: Record<string, string>;
  /** mechanic -> Dot's line for a 'tip' socket (under 10 words; a new line is marked "(new, needs Matt's approval)" until he says yes) */
  tips?: Record<string, string>;
  /** the tips (by mechanic, as `tips`) that are a stage's own TEACH line: Dot waits for a clear moment and keeps it up its reading
   *  time, and no stock lesson cuts it (protoStage.ts StageHint.teach) */
  teachTips?: readonly string[];
  /** the tips (by id, as `tips`) that are a stage's own STORY beat, each with who says it: said as a story line by that speaker, on every
   *  help setting while the story switch is on (protoStage.ts StageHint.story); a plain tip is dropped on Tips, Normal's default */
  storyTips?: Readonly<Record<string, 'Dot' | 'Pokey'>>;
}

// ───────────────────────────── a section ─────────────────────────────

/** a platform, or one of the two hanging pieces: a `liana` (a swing, placed by `swing`) and a `vine` (a climb, placed by `climb`) */
/** 'hollow': World 1's painted hollow log (w1NewArt.ts), its shell the landing and its inside clear to walk through: its height is the
 *  art's own (hollowLogSize), whatever the section says */
export type PieceShape = 'bank' | 'branch' | 'block' | 'stone' | 'bouncy' | 'liana' | 'vine' | 'hollow';

/**
 * A liana's own swing (Matt, 2026-10-28): it swings by itself, `amp` radians either side of hanging straight down, one there-and-back
 * every `period` seconds on the game clock; the player can't pump it (up and down climb, left and right only turn), and a jump off it
 * carries the vine's velocity at his grip, so letting go is a timing window (pipeline lianaRelease).
 */
export interface LianaSwing {
  amp: number;
  period: number;
  /** where he is expected to hold it (the `s` dial `grip`, pipeline GRIP): absent, the reach check takes the worse of two low holds;
   *  'low' only his foot hold (a FAR gap only the foot flies); 'high' only the top (a "hold high" gap: a riser has the foot) */
  grip?: LianaGrip;
}
/** a liana's grip dial (pipeline GRIP: the holds its reach check flies) */
export type LianaGrip = 'low' | 'high';

/**
 * Where a piece goes, relative to another piece of the same section (never a fixed x, y), so the rolls can stretch a piece and the
 * rest follows:
 *   start                the entry piece: its top-left is the section's local (0, 0)
 *   walk                 starts where `after` ends, its top `dy` from `after`'s (0: one long floor; a small step up or down)
 *   jump | double        a gap from the jump envelope: `share` (0..1) of the widest gap the difficulty allows for that rise
 *                        (pipeline maxGap: Easy 0.65, Normal 0.82 of the physical reach, never past what levelCheck accepts)
 *   pit                  a gap at the same height with a pit under it (soft: a floor and a step out); the jump kind decides its width
 *                        (`glide`: the leaf glide's reach, pipeline glideGap; Normal's is past the double jump, so the leaf is the way over;
 *                        its soft pit climbs back to the take-off, as a liana's does, so walking down and out the far side is no way over)
 *   on                   an obstacle standing on `on`'s top, `at` (0..1) along it, `h` px tall (a stump, a block)
 *   over                 a floating ledge over `on`, its left end `at` along it, its top `dy` above (negative) `on`'s top (over a
 *                        vine: `at` 0 is the vine, so `{ on: 'vine', at: 0, dy: 0 }` is a ledge whose left end is the vine's top)
 *   swing                a liana (shape 'liana') hanging past `after`'s end: its anchor `top` px above `after`'s top, `reach` px out
 *                        from the end (what a running jump grabs), swinging by itself (`amp` at most 0.45 rad, `period`: LianaSwing;
 *                        default the engine's, pipeline VINE: 0.45, Normal 2.85 s, Easy 3.3 s; `grip`: LianaSwing). Needs the 'swing' move. A gap with a pit under it runs from `after` to the
 *                        piece that lands from it
 *   land                 a ledge past a liana (`after` names the liana): its near end at `share` of the band where letting go lands
 *                        on it with a release window of at least LIANA.window (Easy 300 ms, Normal 167 ms), `dy` below (+) or above the
 *                        ledge the swing started from (a chain's last liana: from the ledge the chain left). A `swing` whose `after`
 *                        is a liana is a CHAIN (ENG-S5): caught off it in the air, no perch between (levelCheck links ledge -> liana ->
 *                        liana -> ledge; pipeline chainRelease), `share` along its band of anchors, `top` over the chain's first ledge
 *   climb                a climbing vine (shape 'vine') standing on `on`, `at` (0..1) along it, `h` px tall. Needs the 'climb' move
 *   rope                 a ledge `gap` px past `after` at its height, a shimmy rope hung across between them (rope.ts: ROPE_RISE over the
 *                        ledges, ROPE_OVERLAP over each): a gap past every jump and glide, so the rope is the way over (World 9's burnt
 *                        bridges, GRAB-BAG.md N8; World 8's rope blooms). Its gap is a liana's: a soft pit climbing back to `after` where
 *                        the world's falls are soft or `soft` says so, World 8 Normal's heart fall where the world asks for them
 * A gap rule (jump, double, pit, land) with `water: true` is water whatever the world's falls (World 6's creeks): nothing is laid under
 * it, the stage has its water line, a fall costs a life on Normal and on Easy alike, and Dot warns before it (WATER_WARN, Matt's rule)
 * A gap rule with `soft: true` has a soft pit under it whatever the world's falls (World 8: in a world whose falls cost a life, its gaps in
 * the dark keep a soft floor, so no jump in the dark is blind)
 */
export type PlaceRule =
  | { kind: 'start' }
  | { kind: 'walk'; after: string; dy?: Range }
  /** `gapPx` (the designer's pixel bands, 11-06: a double's TEACH 195-205, its TEST 205-230): the gap laid in this band exactly, in place of
   *  `share`, never scaled by the roll's tempo or the jump's reach; a band past the reach fails the section by name */
  /** `hurt` (a jump, double or pit place): the gap is a HOLLOW with the world's hurt floor under it (WorldManifest.hurtFloor), no steps out */
  /** `dyPx` (R-165.612, gapPx's twin; a down tower's declared drops and puff shelves): the drop (+) or rise (-) laid in this pixel band
   *  exactly, in place of `dy` (never both), never scaled by the roll's tempo; a band past the rise's cap fails the section by name */
  | { kind: 'jump' | 'double'; after: string; dy?: Range; dyPx?: [number, number]; share?: Range; gapPx?: [number, number]; water?: boolean; soft?: boolean; hurt?: boolean; floor?: string }
  | { kind: 'pit'; after: string; jump: 'jump' | 'double' | 'glide'; share?: Range; gapPx?: [number, number]; water?: boolean; soft?: boolean; hurt?: boolean }
  | { kind: 'on'; on: string; at: Range; h: Range }
  /** `hurt` (R-165.604 (b), 3-1.md :30): the shelf's top is the world's hurt floor, laid as a hollow's bed is (lips, zone; Easy its soft look) */
  | { kind: 'over'; on: string; at: Range; dy: Range; hurt?: boolean }
  /** `share` (a liana `after` a liana: a chain, ENG-S5): where along the band of anchors whose chain window is LIANA.window or more */
  | { kind: 'swing'; after: string; top?: Range; reach?: Range; amp?: Range; period?: Range; grip?: LianaGrip; len?: Range; share?: Range }
  /** `window` (a perch past a liana): the release window its band must leave on each setting (s), over LIANA.window's floor: World 1's
   *  FAR row keeps its perch inside the press windows the lead set (R-165.225: Normal 460-500 px, Easy where the foot keeps ~550 ms) */
  /** `hurt` (ENG-S5, 1-6 beat 4): on Normal the gap under the swing (or the whole chain) is a hollow with the world's hurt floor (thorns
   *  in World 1); Easy keeps the soft pit, its stair back up to the take-off (1-6.md: "Easy: moss under every chain") */
  | { kind: 'land'; after: string; dy?: Range; share?: Range; water?: boolean; soft?: boolean; hurt?: boolean; window?: { normal?: number; easy?: number } }
  | { kind: 'climb'; on: string; at: Range; h: Range }
  /** a ROOF ROOT (ENG-ROOT; 3-2.md NEW 2, R-165.452): a root hung `up` px over the walkable piece `on` (no posts: both its ends go into the
   *  roof's rock), `len` px long, from `at` along that piece, its whole length over it (never over a gap: walk under it, or hang and creep).
   *  The piece IS the root (shape 'vine', w its length): laid as a Rope with look 'root' and the root's own creep, ROOT_SPEED (rope.ts),
   *  never a platform. `up` by setting (3-2.md: Normal 190, a held jump catches; Easy 170, a tap does). `patches`: fixed glowworm patches on
   *  it, each `at` (0-1) along the root with its ring `r` by setting (3-2.md: Normal r 90, Easy r 60), `normalOnly` left out of Easy; each
   *  is a light of the dark zone over it ('lit = seen': in its ring the ocelot sees him at any height). A patch under no dark zone fails the
   *  stage by name (gen2/dark.ts rootPatches) */
  | { kind: 'root'; on: string; at: Range; len: Range; up: { normal: number; easy: number };
      patches?: ReadonlyArray<{ at: number; r: { normal: number; easy: number }; normalOnly?: boolean }> }
  | { kind: 'rope'; after: string; gap: Range; soft?: boolean;
      /** the rope is a try-it, never the way (a stage laid before the Shimmy skill is his, or a second road): its pit is soft with the
       *  plain steps out the far side, so he can always walk down and through, and the rope is hung `required: false` */
      free?: boolean;
      /** how the rope is drawn (Rope.look): 'vine', a painted vine between two living trees; unset, World 2's rope between posts */
      look?: 'vine' }
  /** a RIVER (ENG-W2b, the lead's sign-off 11:14 AM ET 11-15; riverLay.ts): the far bank lies the row's river width (riverLay riverWidth)
   *  past `after`, LEVEL with it; the water between is laid from the world's river table row `row` (WorldManifest.rivers): its logs drift
   *  across (riverLay layRiver), a fall costs a life, or splashes him back onto `after` when the row is `safe`. No dy and no share: the
   *  banks are level (a stepped far bank is a later row field, never a hack in a brick) and the width is the row's, so the logs sit evenly
   *  round the window. A row the world lacks fails the section by name, never a stand-in; a river in a leg laid left throws by name (not
   *  mirrored yet: ENG-W2b REPORT, ENGINE-WORTHY, ready by 2-7) */
  | { kind: 'river'; after: string; row: string }
  /** a POND OF SINKING PADS (ENG-22; rideLay.ts layPads): the far bank lies the row's width (rideLay padRowWidth) past `after`, LEVEL with
   *  it; still water between, crossed on the row's pads (a weight row: each sinks under him; a beat row: all on one breath) and stones,
   *  laid from the world's pad table row `row` (WorldManifest.pads). A fall costs a life, or splashes him back onto `after` when the row is
   *  `safe`. A row the world lacks fails the section by name; mirrored or laid left throws by name, as a river does.
   *  A SPUR row (PadRow.spur, FIX-22, the lead's ruling 4:17 PM ET 11-15; 2-2's beat X "there and back"): the row's far end is a dead-end
   *  stone and this piece the far bank standing over it, LEVEL with `rope` (a ledge ending no further on than `after` does: over it, or
   *  a high bank before it that he climbs back up to, by a vine), out of a double's reach from the stone; the way on is the rope hung from
   *  `rope` to it over the pond, so he goes out for the stone's flower, waits there for the pads, comes back and climbs. A spur row with
   *  no `rope`, a `rope` on a row that is no spur, or a ledge reaching over the pond fails the section by name */
  | { kind: 'pads'; after: string; row: string; rope?: string }
  /** a WATER WHEEL (ENG-26; wheelLay.ts; reference/design/2-6.md NEW 1): this piece is the STREET the wheel of the world's row `row`
   *  (WorldManifest.wheels) lifts him to from the jetty `after`, on the way the section runs: the wheel stands between them, its axle where
   *  a bucket's floor rises past the jetty's lip a log's step under it (wheel.ts WHEEL.drop), the street over the top where the row puts it
   *  (wheelLay.ts streetFromJetty: at the sweep's edge, in over the top, or a jump above it), the pond under the sweep (a fall splashes him
   *  back onto the jetty). No dy, no share: the row decides it all, so the laid wheel is the flown one (wheelFaults). A row the world lacks
   *  fails the section by name */
  | { kind: 'wheel'; after: string; row: string };

export interface SectionPiece {
  /** the piece's name inside its section (sockets and rooms point at it) */
  key: string;
  /** a BLOCK lands here (NODES.md §8.7 B1-B4): the way on needs the move. 'double': no single jump reaches this piece from anything
   *  before it; 'bounce': no double does, so only the mushroom's bounce lands it. Checked on the laid stage in a teach or test node
   *  (pipeline blockBreaches): a section whose block can be walked round there is swapped, never laid */
  block?: 'double' | 'bounce';
  /** a 'bounce' block's mushroom (the key of the bouncy piece it is reached from): its rise is clamped to the bounce's own reach from
   *  that cap (physics bounceV's rise plus one air jump, x 0.95), never a walk's or a jump's, so a bounce lip can stand 200-225 px up */
  from?: string;
  shape: PieceShape;
  /** width (px) */
  w: Range;
  /** thickness (px): a bank's depth below its top; an `on` block's is its own height */
  h?: number;
  place: PlaceRule;
  style?: Platform['style'];
  /** a BRICK's piece (GAME-MAP A13): the inventory's engine slot it fills (art/inventory.ts ArtRow.engine_slot, 'landing/platforms solid
   *  log'), in place of one world's `style`: the lay takes its look from the world's own row for the slot (WorldManifest.slots), so one
   *  section lays in every world that has the slot; a world with no row for it fails the section by name */
  slot?: string;
  /** a landing (a jump lands on it): Easy widens it by EASY_LANDING px on the side the jump comes from */
  landing?: boolean;
  /** part of the main route (what the repair pass may stretch or bridge); a high road's branch is not */
  main?: boolean;
  /**
   * a crumbling ruin tile (World 7, zones.ts CRUMBLE_TILE_W wide, holding crumbleTime(stage) s once stood on): never on the main route
   * and never needed (STAGE-RULES §1: a tile is a shortcut or a hurry; pipeline checkStage proves the stage without its tiles). The
   * section's tiles lie in one crumble zone (its rules: levelCheck's runs of at most CRUMBLE_RUN_MAX, steps of at most CRUMBLE_STEP), so
   * no animal or flag stands on or over them
   */
  crumble?: boolean;
  /**
   * a CREAKY LIMB (gen2/creak.ts, the world's `creak` row): a piece he stands on that gives way `creak.hold` s after he lands on it and
   * drops him to what is under it; whole again on any set-back, grown back off screen 30-35 s after it went (engine.ts). Unlike a
   * crumbling tile it may be on the main route and may be REQUIRED once its lesson is laid (Matt, 11-02: "required anywhere"); every
   * limb up to the end of the lesson's section must never be needed (pipeline checkStage proves the stage without them)
   */
  creak?: boolean;
  /** QUIET ground (moss; ENG-NOISE, 3-5.md): the platform takes any landing without a sound (types.ts Platform.quiet). Play only: the
   *  piece's look is its style or slot, never this */
  quiet?: boolean;
  /**
   * a SEALED piece (a gate bough, 1-4's fig gates; R-165.170, the lead 11-13): in a tower the lay adds nothing of its own level with
   * it or within a hop of it: no run-on to a wall, no bridge, no catch shelf, and the section after it is always a storey up by a
   * vine standing ON it, never a walk on. So the only way onto it and past it is the way its section's own finish opens (a gate must
   * be a gate), and `tower: the shut gate ... is passed` refuses any roll where a hop gets round it (tower.ts towerGates). Its open
   * ends are caught by its own section's wood under them, or the roll is refused by name (towerFalls). Off unless a piece says so
   */
  sealed?: boolean;
}

/** a world's creaky limb (WorldManifest.creak) */
export interface CreakRow {
  style: NonNullable<Platform['style']>;
  hold: { easy: number; normal: number };
  lesson: string;
}

/** what a socket can hold */
export type SocketRole =
  | 'enemy'      // a creature from the world's bag, paid from the threat budget
  | 'pickup'     // a flower (or the stage's quota item: cage, relic) on the surface
  | 'arc'        // a petal arc over a jump (half a beat, E1)
  | 'prop'       // a world prop (chair, cake, thread, teapot)
  | 'source'     // the source half of a linked pair (A7): filled only together with its receptor
  | 'receptor'   // the receptor half (names its source in `link`)
  | 'objective'  // the stage's goal item (cage / relic / cocoon): filled from the mission graph's quota
  | 'find'       // a hidden find off the main line (World 1's golden seed: rulebook §4 rule 12), filled once a stage, by the first one met
  | 'findSpot'   // where the stage's find stands (finds.ts: Meeca's note, a keepsake; stageGenerator addFinds), once a stage, by the first one met
  | 'roll'       // a rolling nut or bouncing fruit where the designer put it (Socket.roll: its kind), laid once the chase is: gen2/rollLay.ts rollsOf
  | 'flag'       // a checkpoint (rests carry one)
  | 'tip'        // Dot's line about this section's mechanic (the first time it appears: the teaching rule)
  | 'decor';     // scenery only, from the world's decor set

export interface Socket {
  id: string;
  role: SocketRole;
  /** the piece it sits on, how far along its top (0 left end, 1 right end) and how far above it (px, the surface normal) */
  on: string;
  t: Range;
  dn?: number;
  /** what may fill it: props', creatures' or pickups' tags (empty: anything of its role) */
  allow?: string[];
  /** a 'roll' socket: the hazard it lays, a nut he hops ('low') or a fruit he runs under ('high'); its pace and arc are the world's
   *  (WorldManifest.rolls). Easy lays its version's own twin (ENG-CL (6)) */
  roll?: 'low' | 'high';
  /** a receptor: its source's socket id (the same section). A source with no receptor is never filled */
  link?: string;
  /** enemy sockets: the most threat it may take */
  maxThreat?: number;
  /** enemy sockets: the stretch of its piece its animal may patrol (0 left end, 1 right end; flips with a mirrored section). Unset:
   *  the piece's whole free run. A kit bounds a watcher this way so its patrol and its sight stay inside what the section asks
   *  (a roof root's ends outside the floor's watch, ENG-ROOT) */
  patch?: [number, number];
  /** a socket the roll may leave empty (0..1 chance of filling); required sockets have none */
  chance?: number;
  /** on Easy: keep it, drop it, or keep it softened (a slower creature, a longer tell). All three still answer to Easy's count cut
   *  (the first of a kind stays, then 60% of the rest). `stay`: softened, and the count cut never takes it: the animal a piece is
   *  built round (a trap's own snake), without which that piece of the stage is empty on Easy. `out`: softened, and
   *  easyMode.ts takes it out of the finished stage (Enemy.outOnEasy), so the layout, Normal's too, stays as proven: a second one beside another; the lead, 12-30 */
  easy?: 'keep' | 'drop' | 'soften' | 'stay' | 'out';
  /** only filled in these phases (a twist socket that sleeps in a Ki section) */
  phases?: Phase[];
  /** pickups: how many in a row and over what span (px) */
  count?: number;
  span?: number;
  /** a DESIGNED GROUP (variety.ts poissonPlace): the sockets of one section that name the same group (a trap and the animals it is
   *  laid for) are placed where the designer put them: the lay's gaps (any two 120 px apart, two of a kind 420) are not kept between
   *  them, and every gap to any other piece is kept as ever. The trap rules (dropTrap.ts trapFaults) still judge what is laid */
  group?: string;
}

/** one sub-block: its versions (each its own pieces and sockets); every version must leave the same piece keys the rest refers to */
export interface SubBlock {
  id: string;
  /** `easy`: the id of the version Easy lays in this one's place (the designer's §8.7 amendment, 11-06: on Easy every double gap block is
   *  a rise, its "easy-" twin, same beats); `easyOnly`: never drawn, laid only as another version's twin */
  versions: Array<{ id: string; pieces: SectionPiece[]; sockets?: Socket[]; weight?: number; easy?: string; easyOnly?: boolean }>;
}

/** a puzzle room inside a section: the puzzle kit's RoomSpec with its anchors on the section's own pieces (by key) */
export interface LocalAnchor {
  on: string;
  at: number;
  dx?: number;
  dy?: number;
}
/** every anchor of a piece (its `at`, a sapling's `to`, a teapot's `trough` points) on the section's pieces by key */
type LocalField<T> = T extends Anchor ? LocalAnchor : T extends readonly Anchor[] ? LocalAnchor[] : T;
/** (and a piece's `vine` names the section's vine piece by key: placeRoom puts the laid vine's id in) */
type Localize<P> = P extends unknown ? { [K in keyof P]: K extends 'vine' ? string : LocalField<P[K]> } : never;
export type LocalPieceSpec = Localize<PieceSpec>;
export interface LocalRoomSpec extends Omit<RoomSpec, 'left' | 'right' | 'beyond' | 'ground' | 'pieces'> {
  left: LocalAnchor;
  right: LocalAnchor;
  beyond: LocalAnchor;
  ground: string[];
  pieces: LocalPieceSpec[];
}

/**
 * A zone a section lays over its own pieces (the engine's zones.ts Zone, placed by piece key):
 *   tide   World 6's mudflat (6-4 Low Tide): the piece `on` is the mud, a bank on each side of it (levelCheck: its neighbours end and
 *          start at its ends); the water rises on a timer and sweeps him back toward where he came from. `low` is the low spell (s,
 *          default TIDE.low), never shorter than the walk across the mud takes (zones.ts tideCrossTime: the pipeline lengthens it);
 *          `warn` (>= 0.9 s), `active` (<= 3 s) and `force` (px/s) default to TIDE's. Its beat on the clock is rolled per use
 *   wind   a gust over the gap a section lays before the piece `on` (World 8's night gusts over the glides): zones.ts's wind, its box from
 *          the take-off lip to the landing with a pad on each side, blowing `dir` (a tailwind, +1, by default: it carries a glide further,
 *          and levelCheck's headwind rule would refuse a glide's gap); `idle` the lull between gusts (s, never under 2), `force` px/s
 *          (<= 160, levelCheck). Its beat is the gust (beats.ts 'wind gust')
 *   spore  World 3's spore puff on the piece `on` (ENG-SPORE, R-165.449): zones.ts's spore cloud over the piece, its mushroom at the
 *          piece's middle, on zones.ts SPORE's beat (3-1: 6.4 s, warn 1.0, active 2.2; `period`/`active` override it, the warn never
 *          under levelCheck's 0.9). In a glowworms' dark (gen2/dark.ts) the puff is that piece's light: it glows over warn + active (a
 *          clocked light, ADR-004), so a drop onto it is made on its light. Its beat on the clock is rolled per use
 * Nothing stands or flies inside a zone (no animal, no flag: levelCheck), so creature sockets and flags inside one stay empty.
 */
export type SectionZone =
  | { kind: 'tide'; on: string; low?: Range; warn?: number; active?: number; force?: number }
  /** (`span`: the patch's share of its piece, [from, to] in 0..1 along it; none, the whole piece. A patch on part of a floor lets an
   *  animal stand on the rest and walk its round onto the patch: 3-3's lure, predators/lure.ts) */
  | { kind: 'spore'; on: string; period?: number; warn?: number; active?: number; span?: [number, number] }
  | { kind: 'wind'; on: string; dir?: 1 | -1; idle?: Range; active?: number; force?: number }
  /** World 3's moon (3-4, ENG-MOON; moon.ts): `n` MOONFLOWER steps laid by the moon itself over the far end of the stone `on` (its own
   *  storey's stone, so a closing flower drops him onto it), each `w` wide, `step` px on from the last and `rise` px up, exactly (no
   *  tempo: 3-4.md's stair is flown at 100 on 120). The beam opens them: `rest` it rests on them (the teach: open and staying open),
   *  `swing` it swings to the far wall `far` px across (+ right, mirrored with the section) and back, `rise` its band climbs the wall
   *  over them. Its numbers are moon.ts MOON's, per setting */
  | { kind: 'moon'; on: string; n: number; rise: number; step: number; w: number; band: 'rest' | 'swing' | 'rise'; far?: number };

/** a tide zone's defaults (zones.ts tideRecipes): a long low spell, a rise you can see coming, high water */
export const TIDE = { low: [5.6, 7.0], warn: 1.8, active: 2.2, force: 190 } as const;

/** how a section joins its neighbours: on the ground (a walk, a step or a pit between) or from a ledge (a jump) */
export type PortKind = 'ground' | 'ledge';

/** what the section asks of the player, for the time model and the dead-time rule: a beat at local x */
export interface SectionBeat {
  x: number;
  /** the inspector's letters (beats.ts): h hop, J gap jump, V world move, C creature, P carry/throw, S mechanism */
  letter: 'h' | 'J' | 'V' | 'C' | 'P' | 'S';
}

export interface SectionTemplate {
  id: string;
  /** what it is for, in a few words (the inspector's beat name) */
  name: string;
  archetypes: Archetype[] | 'any';
  /** the stages it may be laid in (stage ids, e.g. '1-1'); unset: any stage of its world. The pool is cut to it before anything is
   *  chosen (pipeline stagePool), so no slot, loosened or not, lays another stage's section (the red team, 11-05) */
  feel?: readonly string[];
  /** what it must never serve: never laid in a stage that owns any of these (manifest.owns) */
  not?: readonly string[];
  /** out of every pool, and why (a stage picked by need, GraphBrief.pick, has no stage list to leave it off) */
  parked?: string;
  /** a DESIGNED stage's own piece (a beat of its arc, its arrival, a rest, its exit): in the pools of the stages its `feel` names and
   *  no other, a stage picked by need (GraphBrief.pick, which reads no `feel`) included. Without it another stage's pick took a
   *  level's beat for a link (1-3's exit, with its rope and hollow, dealt into a test-side 1-2) */
  own?: true;
  phases: Phase[];
  /** 1 (gentle) .. 10 (hard): picked when the node's tension, scaled into the stage's band, is near it */
  difficulty: number;
  /** the moves it needs (a section asking for an unlocked move is never picked) */
  needs?: Move[];
  /** the mechanic it shows (a 'tip' socket's line comes the first time a stage meets it) */
  teaches?: string;
  /** mechanics it relies on: it is only picked once each was taught (by an earlier stage, manifest.lessons, or a section before it) */
  uses?: string[];
  /** at most this many in one stage (a puzzle room: 1) */
  maxPerStage?: number;
  pieces: SectionPiece[];
  /** `join` (ENG-LOOK2, the lead's ruling (a) 11-14 10:24 PM): the join INTO it, asked by the section, never rolled. 'walk': he walks on,
   *  level, no step and no pit before it (a still fork's or a tip's ground must be whole from where he arrives: 1-8 seed 2 rolled a pit
   *  into its still fork, a step into its tip). Honoured where both ends are ground; from a ledge the join is a jump, as always */
  entry: { piece: string; kind: PortKind; join?: 'walk' };
  exit: { piece: string; kind: PortKind };
  /** about how far the exit sits above (negative) or below the entry: what the corridor clamp steers by */
  exitDy: number;
  /** a DESIGNED drop (ENG-DROP, R-165.562): the px its exit falls under its entry on purpose (3-5's 400 px walk-off onto moss). The run
   *  lay lays it past the corridor's floor: its landing at its own depth, and the run's ground and corridor follow from there
   *  (pipeline.ts layStage). Laid only on a run, never in a tower, and only where the landing is in view before the fall (the camera's
   *  own look, cameraFollow.ts landingAhead, finds it from the lip; nothing lies across the fall); otherwise refused by name. A section
   *  without it keeps the corridor as before */
  drop?: number;
  sockets: Socket[];
  /**
   * Spelunky's sub-blocks (A5): a stretch of the section with several authored versions, one rolled per use (2 sub-blocks of 3
   * versions and 4 sockets of 3 fillings give 9 x 81 plays of one section). Each version's pieces follow the same place rules; any
   * piece (the section's or a version's) may refer to any other, and they are laid in the order their references allow. Every
   * version of a sub-block must give the piece keys the rest of the section refers to. The roll picks by weight, and a version
   * already used in this world (WorldOnce, preloaded from BuildRequest.usedVersions) waits until the others have had their turn.
   */
  subBlocks?: SubBlock[];
  room?: LocalRoomSpec;
  /** zones it lays over its pieces (a tide over a mudflat, darkness over a hollow) */
  zones?: SectionZone[];
  /** may be flipped left to right (a room never is: it reads left to right; painted light stays upper left) */
  mirrorable: boolean;
  /** how often the bag holds it (default 1) */
  weight?: number;
  /**
   * World 1's floor families (manifest floorRoll): a 'hop' section keeps to the floor road, its gaps hops with the floor near under
   * them; a 'jump' section runs stones or logs over the floor road laid deep under them (more than 200 px, so the route reads jumps),
   * entering and leaving on the ground. The roll's hop family weighs them: a hop roll draws hop sections, a jump roll jump sections. A
   * pit's own floor stays as deep as its steps out allow (pitSteps): the deep floor of a jump run is the section's, not a pit's.
   */
  floor?: 'hop' | 'jump';
  /** a stretch of the stage this section may stand in, as a share of the stage's chunks [from, to] (1-1's boughs, the late reward: the
   *  designer's last third, [0.67, 1]); outside it the section is never drawn */
  window?: [number, number];
  /** the node jobs this section serves (NODES.md §1). Read only in a world with `graphs`: there a section that names its jobs fits only
   *  nodes with one of them (a fork node only a two-road section); a section that names none fits by its phases, as everywhere else */
  jobs?: NodeJob[];
  /** the world's terrain family it belongs to (NODES.md §3: W1's floor and stones, raised logs, mounds, boughs): a node's terrain dial
   *  weighs its own family up */
  terrain?: string;
  /** its content type (NODES.md §7.2; a fork takes its low road's), read by the deal and written into the node code's content letter */
  content?: ContentType | 'structural';
  /** a two-answer twist's answers (NODES.md §8.7 B5): copied into its node's gen2.nodes[].moves */
  answers?: Array<'double' | 'bounce'>;
  /** extra seconds a typical first-timer spends here beyond walking its length (a room, a fight) */
  extraSeconds?: number;
}

// ───────────────────────────── pass 1: the budget ─────────────────────────────

export interface StageBudget {
  id: string;
  world: number;
  stage: number;
  /** the world's `lessons` say an EARLIER stage taught the double and the old rule (levelCheck doubleAllowed) does not already count it
   *  here: the built stage's config carries it, and the lay's link reach reads it (packet E12 item 5) */
  doubleTaught?: true;
  /** the goal's count is the stage's design (LevelConfig.countSet): its sockets' animals are laid, no top-up (fightsForGoal) */
  countSet?: true;
  archetype: Archetype;
  /** the stage is laid as a tower (MissionGraph.flow, R-165.170): UP for an ascent or a stage whose data says it travels up, DOWN for
   *  one whose data says it travels down (LevelConfig.travel, the one place a stage names its travel). Unset on a run */
  flow?: 'up' | 'down';
  difficulty: Difficulty;
  /** D(world, stage) (F2), inside the world's band (§1b) */
  D: number;
  band: readonly [number, number];
  /** 0..1: where D sits in the band (what the sections' difficulty is matched against) */
  heat: number;
  /** the typical player's target, the fast player's floor (stageTime fastFloor, and never under what keeps the inspector's quick
   *  player at 2:00: pipeline QUICK) and the typical player's ceiling */
  seconds: { target: number; fastFloor: number; max: number };
  /** the jump margin (D2, Part 1 §3): the widest required gap is this share of the physical reach */
  margin: number;
  /** a required rise is at most this share of the jump's height */
  riseShare: number;
  /** px added to each landing on Easy (Part 1 §3 "+2 tiles") */
  landingPad: number;
  /** the threat a section of tension 1 may hold (scaled by the node's tension); Easy pays 60% */
  threat: number;
  enemyShare: number;
  /** the stage's goal (config.targetCount) and the items to lay for it (a margin over the goal) */
  /**
   * the stage's goal (config.targetCount, the designed number: it is never changed to what was laid), what levelCheck holds this
   * difficulty to (`check`: Easy's purge/gauntlet goal is easyMode's round(0.6 x goal); otherwise the goal), and what to lay for it
   */
  quota: { goal: number; check: number; lay: number };
  pit: PitKind;
  /** the longest quiet stretch (s) outside a rest (§2 dead time: ~2 s Normal, ~3 s Easy) and the walk speed it is measured at */
  quiet: number;
  walkSpeed: number;
  moves: Move[];
}

// ───────────────────────────── pass 2: the mission graph ─────────────────────────────

export type NodeRole = 'start' | 'teach' | 'develop' | 'rest' | 'twist' | 'climax' | 'goal' | 'alcove';

export interface MissionNode {
  id: string;
  role: NodeRole;
  phase: Phase;
  /** 0..1, the sawtooth (A6): Ki 0.2-0.4, Sho 0.5-0.7, rest 0.1, Ten 0.6-0.85, Ketsu 0.95, goal 0 */
  tension: number;
  /** share of the stage's seconds this node fills (the spine's shares add up to 1) */
  share: number;
  /** tags the node's sections should carry (a stealth stage's 'cover', a vine runner's 'swing') */
  want?: string[];
  /** quota items this node must lay (rescue cages, relics) */
  objectives?: number;
  /** a side branch off this node (Dead Cells' key room, a rescue alcove); phase 1 lays alcoves inline */
  branch?: MissionNode[];
  /** a rest ends with a flag */
  flag?: boolean;
  /** a rolled graph's node (manifest `graphs`): its job, its shape and its dials; a teach node's move */
  job?: NodeJob;
  shape?: NodeShape;
  dials?: NodeDials;
  teaches?: string;
  /** a rolled graph's node with `chunkSeconds`: how many sections it holds */
  count?: number;
  /** a content node's type, from the stage's deal (NODES.md §7.5): its sections are drawn from that type first */
  content?: ContentType;
  /** V19 (NODES.md §8.3): the node after a descent in a trend-up stage's last third must end higher, so it takes rising sections only */
  mustRise?: boolean;
  /** which way this node is laid (R-165.196; the code's leg marks /R /L /U /D, legs.ts): a run of nodes with one travel is a LEG.
   *  Unset: the graph's own flow, as every graph written before legs */
  travel?: 'right' | 'left' | 'up' | 'down';
  /** what the designer's code fixed on this node (its marks and long-form dials, nodeAsks.ts): each laid, or the roll fails by name
   *  (Gen2Meta.dialMiss). Unset: nothing asked, the node rolls as ever */
  asked?: NodeAsks;
}

/** a node's job (NODES.md §1, §8.0's key): what it asks of the player. The graphs roll arrive to exit; the rest are LATER nodes (§6), or
 *  tags a section may carry for a node's part (cooldown-in-node, choice-reward, reward), all named as the W1 kit names them */
export type NodeJob =
  | 'arrive' | 'teach' | 'practise' | 'fork' | 'rest' | 'flow' | 'combine' | 'climb' | 'descent' | 'twist' | 'test' | 'signature' | 'finale' | 'exit'
  | 'reward' | 'pressure' | 'puzzle' | 'arena' | 'story' | 'preview' | 'change' | 'cooldown-in-node' | 'choice-reward'
  /** the pick (the code's `?[a|b]`, NODES.md §8.9): a walked choice lays one of two stretches (the card road) */
  | 'pick';
/** a node's shape (NODES.md §2) */
export type NodeShape = 'flat' | 'rising' | 'falling' | 'two-road';
/** a node's rolled dials (NODES.md §3): tempo (hurry or patience, even odds), density (climbing through the stage), height (up, level
 *  or down inside the node, from its shape), terrain (a family from the world's list), rating (1-10, the cadence: ramps and cools) */
export interface NodeDials {
  tempo: 'hurry' | 'patience'; density: 'low' | 'medium' | 'high'; height: 'up' | 'level' | 'down'; terrain?: string; rating: number;
  /** what the DESIGNER fixed on this node (the code's long form, NODES.md §8.9, R-165.198; nodeCode.ts CodeDials). Each is honoured by
   *  the lay or the roll fails by name (never dropped); a node that names none rolls it, as ever:
   *  `beat` the tempo's beat in seconds; `threat` the cast on the node (a creature id of the world, how many, awake or asleep);
   *  `hazard` what lies under or along it (soft, water, hurt, void or a world's hazard id; `clock`: a named clock it keeps);
   *  `reward` the find's id and the pickups it lays; `points` its difficulty target in meter points */
  beat?: number;
  threat?: Array<{ kind: string; count: number; state?: 'awake' | 'asleep' }>;
  hazard?: { kind: string; clock?: string };
  reward?: { find?: string; pickups?: number };
  points?: number;
}
/** a stage graph (NODES.md §4), one of an archetype's several, stored as its node code (§8.4: jobs and shapes, `A T P F R X R S E`) */
export interface StageGraphDef { id: string; archetype: Archetype; code: string }
/** the parts of a stage's brief (WORLD-RULEBOOK §5) the graph reads */
export interface GraphBrief {
  ends: 'quiet' | 'finale';
  trend: 'up' | 'down' | 'level';
  branching: 'none' | 'some' | 'lots';
  /** the moves this stage teaches, in order (a section's `teaches`); absent, the world's `lessons` for this stage */
  teaches?: string[];
  /** the stage's content deal (NODES.md §7.3, 1-1: ground 40, floating 25, climb 20, bounce 15), shares of its content nodes; absent,
   *  the world's mix (`graphs.mix`) */
  deal?: Readonly<Partial<Record<ContentType, number>>>;
  /** the end stands higher than the route where the bough window begins (V19b, 1-1's story promise: "up in the high branches"): the
   *  node that climbs late (after a late descent, or with none the signature) ends above the window's start too */
  endHigh?: boolean;
  /** no fall in this stage costs a life, on Easy or Normal (1-1, where the controls are learned: the lead's ruling R-165.53, R-165.86):
   *  a fall past the bottom anywhere that is not water sets him back on the ledge he left, nothing lost (Gen2Meta.softFalls; the
   *  engine's softOn). The stage's gaps and soft zones are laid exactly as without it */
  softFalls?: boolean;
  /** the stage's petals stay LOW (routing item 6; 1-2's story rule, "petals low on bark the whole way"): no petal arc is laid over
   *  any gap; pickups come from the sections' `pickup` sockets, at their `dn`, and a harvest's top-up (low already), and the fill only
   *  where a stretch runs past Matt's 2 screens (petals.ts SPREAD_MAX; the lead's ruling INT-10d 11-15: 'low' means few, never bare).
   *  'few' (R-165.263, the story keeper's number for 2-1: Meeca spent hers on the king's crown): FEWER than a low stage, never more:
   *  everything 'low' holds (petals.ts petalsLow). 'normal' (or unset): the stage's petals as the lay and the fill make them */
  petals?: 'low' | 'few' | 'normal';
  /** petals on the arcs of the stage's REQUIRED hops (petals.ts arcPetals, gen2/walkedSpan.ts hopArcs: a hop every run must take is
   *  walked space; INT-10, the lead's ruling 11-15 11:10 AM ET). Opt-in by data: a stage that sets it gets them, no other stage moves */
  petalArcs?: true;
  /** off the road pays in BLOOMS (routing item 6, the lead 11-11: "exploring always pays"): a `pickup` socket on a piece off the
   *  road (its placed `main` false: a high road, a side perch; a stump is on the road) lays `fruit`, which counts toward a harvest's
   *  goal when gathered and is never in its quota. The top-up and the trim count and move petals only */
  offRoad?: 'fruit';
  /** the stage's pits are HOLLOWS (the lead 11-11 8:30 PM: the hazard under a gap is the brief's, applied by the lay, so a stage
   *  needs no re-cut copy of a section to change it): every pit place its sections lay, past the hurt floor's `clearStart` from the
   *  spawn, gets the world's hurt floor (WorldManifest.hurtFloor) as a place marked `hurt` does. Seams, water, glide and block
   *  gaps stay as they are.
   *  `lesson`: only under the sections that teach or use the hurt floor's lesson (a chain brick `uses` it: the thorns lie under the
   *  chains, and every other section keeps its soft pits) */
  pits?: 'hurt' | 'lesson';
  /** the stage's pool is picked by NEED, not by a list of stages (the lead 11-11: a section is a brick, never one stage's): every
   *  section of the world that is not parked, whose content type the stage's deal holds (or that is structural, or names none) and
   *  that serves nothing the stage must never hold (`not`). A section's `feel` is then never read as the stages it serves: it only
   *  EXCLUDES, against `refuse`. `refuse`: what this stage never holds: a section whose `feel` names one is out of the pool, and a
   *  socket whose `allow` starts with one (another stage's Dot line, its prop) stays empty, so a shape never brings another stage's
   *  words with it. What a section needs, uses and teaches is judged at each node, as everywhere */
  pick?: { refuse?: readonly string[] };
  /** graphs of the world's list this stage never rolls (their ids): a seed that draws one draws again among the rest, on a stream of
   *  its own, so a seed that drew an allowed graph keeps it and its whole roll. POLISH-9b (R-165.228, the lead's ruling 9:31 AM
   *  11-14): 1-1 refuses sprint-B and sprint-C, whose combine node 1-1's pool has no section for since CUT_11_DOUBLES; bringing
   *  them back with non-double pieces is R-165.235 */
  refuseGraphs?: readonly string[];
  /** a DESIGNED graph (one section a job, in a set order: a level's arc): the deal is the brief's shares to the node, with no node
   *  moved from one type to another by the roll (the jitter a rolled stage gets on half its seeds, for variety between rolls), and
   *  a node whose job one type of section alone serves in the stage's pool is dealt that type. A designed level's variety is its
   *  beats; a type dealt at random is one its single brick a job cannot fill */
  dealExact?: boolean;
  /** every piece the lay makes for this stage carries its section's uid and its own key (`<uid>:<key>` on Platform.tag / Vine.tag), so
   *  the stage's own finish finds its beats by key (B14's hook, 11-13; 1-4's vine field, figs, gates and pods). Only a stage that asks:
   *  a tag is data on the built stage, and every stage that does not ask is laid byte for byte as it was (the lock, the first run's) */
  tags?: boolean;
  /** the stage's CAST, by kind (predators/registry.ts; reference/design/PREDATORS.md): every animal of one of these kinds the stage
   *  lays is run by the creature kit (castPlay.ts) with Pokey's stillness and noise, and the stage's drop traps work on it. Absent:
   *  the stage's animals play as they always have */
  cast?: readonly string[];
  /** a PACER to race on the stage's race leg (the run leg after its last column; pacer.ts, gen2/pacerLay.ts; 2-7's mail boat): the
   *  world's flown table its time is set from. Absent: no pacer, the stage laid as it always was */
  pacer?: import('../pacer.ts').PacerRow;
  /** a FLOOD CLOCK (flood.ts, gen2/floodLay.ts; 2-8's rising river): the world's flown table its close is checked against; the waters it
   *  raises are the stage's rivers laid from rows with a `flood` mark. Absent: no flood, the stage laid as it always was */
  flood?: import('../flood.ts').FloodRow;
  /** a TEMPO (tempo.ts; 2-9's court, reference/design/2-9.md NEW 1): one bar every clock of the stage keeps: every liana locked to it (its
   *  swing the bar, its phase the lock), every river, stage clock and beat a whole number of beats with its phase on a beat, each one off
   *  named (tempo.ts tempoFaults). Absent: no tempo, the stage laid as it always was */
  tempo?: import('../tempo.ts').TempoSpec;
  /** the pacer race's END lines (pacer.ts RaceEnds; 2-7's jetty): a tip id of the world's for a win and for a loss, each with who says
   *  it; one is said once, as he reaches the dock (engine.ts sayRaceEnd). Absent: the race ends unsaid. Read only with `pacer` */
  raceEnd?: import('../pacer.ts').RaceEnds<import('../pacer.ts').RaceEndLine>;
  /** the POST (post.ts, gen2/postLay.ts; 2-7's doors): doors on the way out whose slots take letters, replies on the way home. Absent:
   *  none, the stage laid as it always was */
  post?: import('../post.ts').PostSpec;
  /** a COLUMN DRESS (columnDress.ts, gen2/columnDressLay.ts; 2-7's weir): a painted set piece at the foot of every column of a stage of
   *  legs, behind its ledges. Absent: none, the stage laid as it always was */
  columnDress?: import('../columnDress.ts').ColumnDressSpec;
}
/** a content type (NODES.md §7.2): what fills a content node; `structural` sections (arrive, rest, exit) sit outside the mix */
export type ContentType = 'ground' | 'floating' | 'climb' | 'bounce' | 'rope' | 'crumble' | 'water' | 'hazard' | 'puzzle';

export interface MissionGraph {
  archetype: Archetype;
  /** which way the graph is laid (R-165.170): a run right; an ascent UP; a way down (GraphBrief.flow 'down') DOWN. A tower, up or
   *  down, is laid storey over storey (tower.ts); the built stage's config.travel says the same to the engine (stageModes.ts) */
  flow: 'right' | 'up' | 'down';
  nodes: MissionNode[];
  /** the rolled graph's id (manifest `graphs`); absent on the SPINE */
  id?: string;
  /** the content deal it was dealt (NODES.md §7.5): content nodes per type */
  deal?: Partial<Record<ContentType, number>>;
}

// ───────────────────────────── pass 3-4: what was placed ─────────────────────────────

export interface PlacedPiece {
  key: string;
  platform: Platform;
  main: boolean;
  landing: boolean;
  /** a brick's piece: the slot it named, and the piece of this world's row that draws it (an inventory ArtRow.id) */
  slot?: string;
  art?: string;
}

export interface PlacedSection {
  /** the instance's id in the stage (s1, s2...) */
  uid: string;
  template: string;
  node: string;
  phase: Phase;
  tension: number;
  mirrored: boolean;
  /** the world origin of its entry anchor, and its exit anchor */
  entry: { x: number; y: number };
  exit: { x: number; y: number };
  x0: number;
  x1: number;
  pieces: PlacedPiece[];
  /** platforms the stitcher laid before it (a pit's floor and walls, a helper stone) */
  seam: Platform[];
  /** its hanging pieces (lianas and climbing vines), by key; a liana carries its own swing */
  vines: Array<{ key: string; vine: Vine; swing?: LianaSwing; window?: number; gap?: [number, number] }>;
  /** the sockets resolved to world points (filled in pass 4) */
  sockets: Array<{ socket: Socket; x: number; y: number; piece: Platform; patch?: [number, number] }>;
  room?: RoomSpec;
  beats: Array<{ x: number; letter: SectionBeat['letter']; /** a designed group's key (Socket.group): its own animals keep no gap to it */ group?: string }>;
  /** the seconds the time model expects (the walk plus extraSeconds) */
  seconds: number;
}

export interface FilledSocket {
  section: string;
  socket: string;
  role: SocketRole;
  /** what went in (a creature's, prop's or flower's id; empty when the roll left it empty) */
  what: string | null;
  x: number;
  y: number;
  /** a tip whose id named no Dot line: nothing was said (the roll fails by name, pipeline buildGen2Stage) */
  unsaid?: boolean;
  /** a posted sentry's socket (a row tagged 'posted') with no ground to stand on: what was missed (the roll fails by name, ENG-29-e) */
  unposted?: string;
  /** a pickup socket of a node whose code fixed its pickups (`:$n`, nodeAsks.ts): how many it laid (else the socket's own count) */
  count?: number;
}

/**
 * What a world's code does with a filled prop socket (World 5: a chair into W5Extras.chairs). The manifest stays data; the emitters
 * are the one piece of code per world (gen2/worlds/wN.ts), so the engine keeps reading the extras it already plays.
 */
export type PropEmitter = (fill: FilledSocket, prop: PropDef, out: StageSink) => void;

/** where the passes put what they build */
export interface StageSink {
  platforms: Platform[];
  enemies: Enemy[];
  collectibles: Collectible[];
  proto: ProtoExtras;
  /** the world's own extras (World 5: proto.w5), for its emitters */
  extras: Record<string, unknown>;
  /** the stage's zones (zones.ts): the sections' own, and any an emitter lays (a prop's darkness over its span); no animal or flag
   *  is left standing inside one */
  zones: Zone[];
  /** the stage's beats (beat.ts ClockDef): an emitter that lays a piece on a beat lists the beat here, once by id; the built
   *  stage carries them as `clocks`, and the engine runs them */
  clocks?: ClockDef[];
  nextPlatformId: () => number;
  nextCollectibleId: () => number;
  nextEnemyId: () => number;
}

/** one world, ready to build from: the data, and its emitters */
export interface WorldKit {
  manifest: WorldManifest;
  emit?: Record<string, PropEmitter>;
  /** the world's scenery drawer: where the chosen decor set's items go (World 5: proto.w5.decor); default sink.extras.decor */
  decorate?: (items: Array<{ n: string; x: number; y: number; w: number; set: string }>, out: StageSink) => void;
  /** called for every creature the stage lays (a socket's or a purge's top-up): where the world registers its own (World 5: a
   *  sleeping spider into proto.w5.spiders with `doze`, from a creature tagged 'sleeper') */
  spawn?: (e: Enemy, c: CreatureDef, out: StageSink) => void;
  /** where the world moves its laid pieces so each is drawn on its own ground (World 1: a stone or stump kept back from its ground's lip by
   *  its painted piece's margin, w1CutArt.ts settleCut, R-165.226), run on the laid stage before any check reads it: each piece it moves
   *  and by how much (`dx`); `dx` NaN for a piece no move settles (its section is swapped, pipeline checkAndRepair) */
  settle?: (platforms: Platform[]) => Array<{ p: Platform; dx: number }>;
}

/** a local repair the validation pass made (D3) */
export interface Repair {
  kind: 'stone' | 'stretch' | 'swap' | 'reroll' | 'length';
  section?: string;
  note: string;
}

/** one slot of a stage's plan: which section, flipped or not, for which node, and how it joins the one before */
export interface PlanSlot {
  template: string;
  mirrored: boolean;
  node: string;
  /** `turn` (a tower, R-165.170): the section hangs a storey over (or under) the last, a climbing vine between them; which joins of a
   *  tower turn is the lay's geometry (the room to the wall), laid again on every build: the plan only records it */
  join: 'walk' | 'step' | 'pit' | 'jump' | 'turn';
  /** the sub-block versions it rolled (sub-block id -> version id), so Easy lays the same ones */
  versions?: Record<string, string>;
  /** the slot's stream salt (a swap at this slot moved it): Easy rolls the slot's geometry from the same stream */
  salt?: number;
  /** a rolled graph's slot filled past its rule (the pool ran out): why */
  loose?: string;
}

/** a key for a sub-block version, as WorldOnce and BuildRequest.usedVersions hold it */
export const versionKey = (template: string, subBlock: string, version: string): string => `${template}/${subBlock}/${version}`;

export interface Gen2Meta {
  /** the seed the shipped layout was built from (the request's, or a re-roll's) */
  seed: number;
  /** the game's road (provenGen2Stage): the seed it was asked for, the seed it played (the first on its walk that both settings lay
   *  cleanly) and how many it tried; only when it walked off the asked seed */
  proven?: { asked: number; used: number; tried: number };
  /** V19's late rise as laid (an up stage): each node after a late descent, the height it had to end above (less 20 px), where it ended */
  rise?: Array<{ node: string; to: number; exitY: number }>;
  /** the section sequence: Easy lays Normal's; curation compares neighbouring stages' plans (C4) */
  plan: PlanSlot[];
  /** whole-stage re-rolls used (0: the first roll passed) */
  rerolls: number;
  repairs: Repair[];
  budget: StageBudget;
  graph: MissionGraph;
  /** a rolled graph's realised node code (NODES.md §8.1-8.2): one token per node, and the stage string they make; the validity rules
   *  it breaks (§8.3, "V5 at token 9: ..."), empty when it is valid. Absent on the SPINE */
  code?: string[];
  codeString?: string;
  codeErrors?: string[];
  /** V19b as stage.ts judges it (storyChecks endAboveWindow, the one window definition): the miss, by name; a stage with an endHigh brief only */
  windowMiss?: string;
  /** a rolled stage's flags against ROLLED_FLAGS (pipeline rolledFlagBreaches), each miss by name */
  flagMiss?: string[];
  /** a tower's own misses (tower.ts towerFalls, towerSkips): a fall no sound wood catches within a trunk section going up, a storey a
   *  jump climbs without its vine; a blind drop going down */
  towerMiss?: string[];
  /** each designer's ask (nodeAsks.ts) the built roll did not lay, by name: the roll fails (rollErrors) */
  dialMiss?: string[];
  /** the brief the rolled graph was rolled under (manifest graphs.briefs) */
  brief?: GraphBrief;
  /** the stage's brief says no fall costs a life (GraphBrief.softFalls): what the engine reads (pipeline.ts softFallStage) */
  softFalls?: true;
  /** a stage laid as a tower (MissionGraph.flow up or down, R-165.170): its width and floor, the plain boughs the lay ran on to a
   *  wall (a design wants none), and its ROUTE (tower.ts Route: each section's leg, the px of way before and through it, the px he
   *  walks): what "how far along" means where x runs both ways, read by the flags, the opening, the clock and the time model */
  tower?: { flow: 'up' | 'down' | 'legs'; /** a stage of LEGS (flow 'legs', R-165.196): each leg as laid, in order */ legs?: import('./legs.ts').LaidLeg[]; width: number; floorY: number; runouts: number; /** each storey join that climbs or comes down: its vine's x and the heights it joins */ turns: Array<{ x: number; from: number; to: number }>; /** its sealed pieces' platform ids (SectionPiece.sealed), when it has any */ sealed?: number[]; /** each sealed piece's own section's platform ids, and the lay's own wood (tower.ts towerGateRoofs) */ gates?: Array<{ id: number; own: number[] }>; lay?: number[]; route: import('./tower.ts').Route };
  /** a stage that lays a hurt floor (WorldManifest.hurtFloor): its row's lesson and clearStart, and `shown`, the END x of the lesson's
   *  showing piece (the piece keyed `show` in the laid section whose `teaches` is the lesson) when one is laid: `hazard.untaught` reads it.
   *  `show`, on a stage laid as a tower only: that piece's span and top, so the rule can place its end ALONG THE WAY (x runs both ways) */
  hurt?: { lesson: string; clearStart: number; shown?: number; show?: { x0: number; x1: number; y: number } };
  /** each node as laid, for the gates that read the built stage (V18's nodePieces.ts, the stills spots): its token, the x-range its
   *  sections cover, its first block's landing x (NODES.md §8.7) when it has one, and a twist's two answers (B5) */
  nodes?: Array<{ token: string; x0: number; x1: number; block?: number; moves?: Array<'double' | 'bounce'> }>;
  /** a rolled graph's slots filled past their rule because the pool ran out (pipeline layStage: the dealt type, then the job) */
  loosened?: string[];
  /** a rolled graph's required sections that found no node, and why (the roll fails: gen2.errors names them) */
  missing?: string[];
  sections: Array<Pick<PlacedSection, 'uid' | 'template' | 'node' | 'phase' | 'tension' | 'mirrored' | 'x0' | 'x1' | 'seconds'>>;
  fills: FilledSocket[];
  /** the sections the roll's theme favoured (pipeline THEME; absent when it favoured them all) */
  theme?: string[];
  /** the decor sets the roll chose, by job */
  looks: Record<string, string>;
  /** the time model's seconds (typical and fast players) */
  modelled: { typical: number; fast: number };
  /** levelCheck's verdict on the shipped layout */
  errors: string[];
  /** stretches longer than the dead-time cap with nothing interactive (poissonPlace's `unfilled`), [x0, x1] */
  barren: Array<[number, number]>;
  /** the route's gaps and what a fall into each one ends in (soft: a climb out; water or void: a life; a section's `water` gap is water);
   *  `site` marks a hole under the route (verdicts.types.ts DropSite), never a gap he is asked to cross */
  falls?: Array<{ x0: number; x1: number; y: number; kind: PitKind; site?: DropSite }>;
  /** the roll's verdicts by setting (R-165.61, ADR-001; pipeline applyVerdicts): the build's own setting, and on an Easy build Normal's
   *  too (Easy lays Normal's plan). 1-1 is judged; every other stage carries every name as `notJudged` (THE BOUNDARY, packet E0a).
   *  `errors` stays, and carries each failed verdict's line (rollErrors) */
  verdicts?: Partial<Record<Difficulty, RollVerdict>>;
  /** every fall on the route as a Drop: what it ends in and how its bottom is drawn (ADR-001 decision 6; from `falls`, which stays) */
  drops?: Drop[];
}

/** the result: the stage the engine plays (GeneratedStage, with the hand-built stages' proto extras), and what gen2 built */
export type Gen2Stage = GeneratedStage & { proto: ProtoExtras; gen2: Gen2Meta };

/** what the pipeline needs to build one stage */
export interface BuildRequest {
  config: LevelConfig;
  kit: WorldKit;
  /** the layout roll: the same roll gives the same stage, on Easy and Normal alike (same layout seed, different rules) */
  seed: number;
  difficulty: Difficulty;
  /** whole-stage re-rolls allowed after local repair fails (LEVEL_ATTEMPTS' role) */
  maxRerolls?: number;
  /**
   * Rules the caller holds a roll to beyond the pipeline's own (R-165.120: the seed list's quiet line, judged on a bot's route by
   * tools/engine/listRules.ts, which the game never ships). The search asks them last, of a roll nothing else refuses, and repairs
   * for them as for its own: a line that names a slot swaps the section there, the rest roll again. A roll they still refuse
   * carries their lines in gen2.errors. Whoever lists a seed under them must check and replay it under them too.
   */
  also?: (st: Gen2Stage, difficulty: Difficulty) => ReadonlyArray<{ line: string; slot?: number }>;
  /** the section ids the stage before this one shipped (its curated roll): kept out while others are left (C4, across stages) */
  recent?: string[];
  /** the sub-block versions (versionKey) the world's earlier stages shipped: each waits until the others have had their turn (C4) */
  usedVersions?: string[];
  /** build this stage's proven plan instead of searching for one (gen2/seedList.ts: the seed list holds each seed's final plan and the
   *  seed it was laid from): one lay and one check, the search's own result; the seed list's --check holds it identical to the search */
  replay?: { seed: number; plan: PlanSlot[]; rerolls: number; foes?: Array<[string, string]>; proven?: true; kept?: Kept; keep?: (k: Kept | null) => void };
  // (`proven`: the plan comes from a list written under the generator's own stamp (gen2/seedList.ts GEN_STAMP), so what the list's writer
  // and CI judged of this very build, its verdicts, is not judged again as Play starts; a level is the same either way)
  // (`kept`: what the check and its repair did to this build, done again instead of checked again, kept.ts; `keep`: the list's writer asks
  // the long way for it, null when it cannot be said)
  // (`foes`: Normal's kept animals, section/socket -> creature (pipeline keptFoes); given, an Easy replay lays from it with no Normal build)
}

// ───────────────────────────── constants ─────────────────────────────

/** Gemini's margins (Part 1 §3, D2): a required gap is at most this share of the physical jump reach */
export const MARGIN = { easy: 0.65, normal: 0.82 } as const;
/** Easy's wider landings (Part 1 §3's "+2 tiles", in px) */
export const EASY_LANDING = 48;
/** Easy's enemy budget (Part 1 §3: 60%) */
export const EASY_ENEMY_SHARE = 0.6;
/**
 * Water on Easy (Matt, 2026-10-28): Easy's falls on land are soft, but water still costs a life, with a clear warning before it.
 * Dot's warning comes `lead` px before the water's lip (and a sign stands at the edge: Gen2Stage proto.gen2.waterWarnings); on Easy
 * again at every water gap once `every` seconds of walking have passed since the last warning. Normal warns at the first water only.
 */
export const WATER_WARN = { lead: 480, every: 12 } as const;
/** Dot's warning line, when the manifest has none (`tips.water`): Matt's words, approved 2026-10-28 */
/** Dot's warning before gen2 water (Worlds 6-10: Pokey can swim by then, so the deadly water is dirty or fast; Matt approved, 2026-10-29) */
export const WATER_LINE = "Careful! That water's dirty and fast. Flick up and over.";
/** the quiet a stretch may have before it is dead time (§2 / E2) */
export const QUIET = { easy: 3.0, normal: 2.0, rest: 4.0 } as const;
/**
 * Lianas (World 6): the release window a jump off one must leave onto the next perch (s: Easy 300 ms, Normal 167 ms, five frames at
 * 30 fps), and the defaults of the `swing` place rule: how high above the ledge it hangs from, how far out from the ledge's end, and
 * its length (it hangs to 30 px under the ledge at most). Its swing is the engine's (pipeline VINE) unless the section sets one
 */
export const LIANA = {
  window: { easy: 0.3, normal: 0.167 },
  top: [360, 420],
  reach: [160, 190],
  len: 410,
} as const;
