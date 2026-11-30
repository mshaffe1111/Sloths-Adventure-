/**
 * gen2/worlds/w3 — World 3, the Mossy Grotto, for the new generator (ENG-W3a, 11-23; WORLD-3-PLAN F1): the world's kit every World 3
 * level is rolled from (stageTable.ts kit 'w3', listed.ts KITS), its look by world data, its cast rows and the placeholder way DOWN its
 * first stage is drafted on. WORLD DATA (generalitycheck EXEMPT): every fact here is World 3's; the code that reads it names no stage.
 *
 * THE WORLD'S RULE (WORLD-3-PLAN §1, GAME-MAP §4): the grotto goes DOWN. Its first stage travels down (its draft row's `travel`), laid
 * storey under storey by gen2's one lay (pipeline.ts layStage, tower.ts): every drop's landing in view before he commits (tower.ts
 * towerFalls, TOWER.see; D46: no blind fall), the lay's vine climbed down where a storey turns. Its falls are soft (a miss costs a storey, never
 * a life). The dark, the glowworms that wake below, the spore puffs are World 3's pieces (ENG-DARK, ENG-SPORE); a node code asks them by
 * W3_HAZARDS (below).
 *
 * THE ART (the inventory, src/game/art/inventory/w3.json, reference/art/CATALOG-MASTER.csv): every piece the kit lays is drawn by World
 * 3's painted kit (src/assets/kits/w3.webp: the bank's top strip, fill and end; the branch shelf; the boulder), as the engine draws them
 * for world 3 (terrain.ts footingsFor). W3_ART names the inventory rows; w3.test.ts holds every one in the World 3 inventory, usable,
 * in game and inside its scale against Pokey (89.1 px, R-165.107), and every rolled piece drawn by World 3's own art.
 *   - a ledge: World 3's stone bank (its top strip on the ledge's top, its soil fill under it), 320-420 px: 3.6-4.7 Pokeys to land on;
 *   - a shelf: World 3's branch shelf, 200-300 px (2.2-3.4 Pokeys), the plan's S/M shelves (WORLD-3-PLAN §3 batch 1: 120/200/320) until
 *     the painted stone shelves land (W3-ART-1: w3-new#shelf-long/short are packed, never loaded);
 *   - a drop: 110-150 px, under two of his heights (a fall of 200 px or less makes no noise, heroNoise.ts), the next shelf 8-20 px past
 *     the end: he steps off and lands.
 *
 * THE CAST (predators/world3.ts, the kit's creature rows: castPlay.ts runs a kind a brief names in `cast`): the OCELOT, the prowler,
 * and the JAGUAR, which waits above. Their bodies are the ones Worlds 6-8 lay (w6.ts:114-115). Rows only: the draft's way down casts
 * none (castRows: a brief that names no cast lays from the whole list, so no brick of the way down has an animal socket).
 */
import { G } from '../../protoStage.ts';
import { DARK_EMIT, DARK_GLOW_PROPS, darkEnds } from '../dark.ts';
import { lureEmitters, lureProps, type LureRow } from '../lureLay.ts';
import { soundEmitters, soundProps, type SoundRow } from '../soundLay.ts';
import { hideSocket, stillEmitters, stillProps, type StillRow } from '../stillLay.ts';
import { TYPE_OF_LETTER, type HazardDef, type HazardLay } from '../nodeAsks.ts';
import { parseCode } from '../nodeCode.ts';
import type { ContentType, CreatureDef, GraphBrief, NodeJob, SectionTemplate, Socket, WorldKit, WorldManifest } from '../types.ts';
import { W1_KIT } from './w1.ts';

/** World 3's ground: the floor line (the bottom of the way down), a ledge's depth and how deep a soft fall's bed lies */
export const W3_GROUND = { y: G, bankH: 90, pitDepth: 130 } as const;

/**
 * The inventory rows World 3's pieces are drawn as (src/game/art/inventory/w3.json; the engine's World 3 kit painter draws them for
 * world 3): by the piece's job. w3.test.ts holds each row in the World 3 file, usable, in game and in scale.
 */
export const W3_ART = {
  /** a stone ledge: its top strip, its soil fill, its end face (w3.webp kit frames) */
  bank: ['w3#bank', 'w3#fill', 'w3#bankEnd', 'w3#fill0', 'w3#fill1', 'w3#fill2', 'w3#fill3'],
  /** a shelf he drops onto: the kit's branch / plank (w3.webp) */
  shelf: ['w3#branch'],
  /** a rock: the kit's low boulder (w3.webp) */
  rock: ['w3#boulder'],
  /** the grotto's lamps and ferns at a ledge (w3-props.webp) */
  glow: ['w3-props#glowLit', 'w3-props#mushrooms'],
  fern: ['w3-props#fern', 'w3-props#mossCurtain'],
} as const;

/** the lessons World 3's way down teaches (a section's `teaches`): going down a vine */
export const W3_LESSON = { down: 'down' } as const;

/**
 * Dot's words in World 3's kit: the story keeper's only (level.md rule 17). None yet: the keeper writes 3-1's lines with its build; a
 * brick that teaches carries no tip until then (the tip socket is the build's).
 */
export const W3_TIPS: Record<string, string> = {
  // (3-2's TEACH lines, word for word from reference/story/lines-3-2.md (origin/t-story ee6e08ee, the keeper's 11-28); each on a tip socket
  //  of 3-2's OWN copy of its brick (kitLib32's pool only), w3Teach32.test holds each socketed, said as TEACH, 800+ px before its thing)
  /** TEACH, 800+ px before T's first root (on 3-2's own arrival, w3Arrive32; a walkable floor under the root, no #soft: ruled) */
  '3-2.teach.hang': 'Jump up, grab a root, and creep along!',
  /** TEACH, 800+ px before X's prowler floor (X's ocelot walks the root brick's own floor, his floor: the keeper's 'before X instead') */
  '3-2.teach.still': 'Prowlers on the floor! Hold still, they lose you!',
  /** TEACH, 800+ px before the first lit root patch (C's w3-root-lit on ARC_32; S's den comes after it) */
  '3-2.teach.glow': 'Mind the glow! In the light, they see you.',
  /** STORY, once, at Meeca's note (finds.ts w3_note): the find, not a socket of this file (2-2's LINES_22.note is the same; no find
   *  says a line yet, named in KIT-W3b's REPORT box 9) */
  '3-2.dot.note': 'Her note! Too dark for me. You read it.',
};
/** 3-2's teach lines (kitLib32's manifest teachTips): said as the stage's own TEACH, in this order on the route */
export const W3_TEACH32: readonly string[] = ['3-2.teach.hang', '3-2.teach.still', '3-2.teach.glow'];

/**
 * World 3's cast rows (predators/world3.ts OCELOT and JAGUAR, run by the creature kit when a brief casts them): bodies as Worlds 6-8 lay
 * them (w6.ts:114-115). The first a lesson meets is the build's (level.md rule 7); nothing here is a stage's.
 */
export const W3_CAST: readonly CreatureDef[] = [
  { id: 'ocelot', enemy: 'ocelot', threat: 3, terrain: 'flat', minGround: 220, w: 48, h: 28, hp: 2, footY: 18, tags: ['cast', 'topup'] },
  { id: 'jaguar', enemy: 'jaguar', threat: 5, terrain: 'flat', minGround: 300, w: 64, h: 38, hp: 3, footY: 24, tags: ['cast'] },
];

// ───────────────────────────── the way down (the draft's placeholder bricks) ─────────────────────────────
// (3-1's build designs its arc on its own kit over this one, as 2-1's did over World 2's; until then the draft row rolls these: a ledge,
//  drops, a walk along a shelf; where a storey turns, the lay's own vine takes him down. No socket here lays an animal or a tip)

/** the arrival, a rest, the goal: a stone ledge with a flag (at the bottom of the way down it is the grotto floor) */
export const w3Ledge: SectionTemplate = {
  id: 'w3-ledge',
  name: 'ledge',
  archetypes: 'any',
  phases: ['start', 'rest', 'goal'],
  difficulty: 1,
  pieces: [{ key: 'ledge', shape: 'bank', w: [320, 420], place: { kind: 'start' } }],
  entry: { piece: 'ledge', kind: 'ground' },
  exit: { piece: 'ledge', kind: 'ground' },
  exitDy: 0,
  sockets: [
    { id: 'petals', role: 'pickup', on: 'ledge', t: [0.3, 0.6], dn: 34, count: 3, span: 160, allow: ['pickups'] },
    { id: 'flag', role: 'flag', on: 'ledge', t: 0.75 },
  ],
  mirrorable: false,
};

/** two drops down onto shelves: he steps off the end and lands on the next, 8-20 px across (a walk-off lands; a soft drop, 3-1's idea) */
export const w3Drops: SectionTemplate = {
  id: 'w3-drops',
  name: 'drops down',
  archetypes: 'any',
  phases: ['ki', 'sho', 'ten', 'ketsu'],
  difficulty: 3,
  pieces: [
    { key: 'a', shape: 'branch', w: [200, 260], place: { kind: 'start' } },
    { key: 'b', shape: 'branch', w: [200, 250], place: { kind: 'jump', after: 'a', dy: [110, 150], gapPx: [8, 20] }, landing: true },
    { key: 'c', shape: 'branch', w: [200, 260], place: { kind: 'jump', after: 'b', dy: [110, 150], gapPx: [8, 20] }, landing: true },
  ],
  entry: { piece: 'a', kind: 'ledge' },
  exit: { piece: 'c', kind: 'ledge' },
  exitDy: 260,
  // (in the dark: a glowworm over every landing, asleep until he stops at a rim; gen2/dark.ts, ENG-DARK)
  sockets: [...darkEnds('a', 'c', 'glow'), { id: 'petal', role: 'pickup', on: 'b', t: 0.5, dn: 34 }, { id: 'flag', role: 'flag', on: 'c', t: 0.6 }],
  mirrorable: false,
};

/** a walk along a shelf and a hop to the next, level */
export const w3Walk: SectionTemplate = {
  id: 'w3-walk',
  name: 'shelf walk',
  archetypes: 'any',
  phases: ['sho', 'ten', 'ketsu'],
  difficulty: 2,
  pieces: [
    { key: 'near', shape: 'branch', w: [200, 240], place: { kind: 'start' } },
    { key: 'far', shape: 'branch', w: [300, 380], place: { kind: 'jump', after: 'near', dy: 0, share: [0.45, 0.7] }, landing: true },
  ],
  entry: { piece: 'near', kind: 'ledge' },
  exit: { piece: 'far', kind: 'ledge' },
  exitDy: 0,
  sockets: [{ id: 'petals', role: 'pickup', on: 'far', t: 0.4, dn: 34, count: 2, span: 90 }, { id: 'flag', role: 'flag', on: 'far', t: 0.75 }],
  mirrorable: false,
};

/** the way down's bricks, in the order a pool reads them */
export const W3_DOWN: readonly SectionTemplate[] = [w3Ledge, w3Drops, w3Walk];

// ───────────────────────────── the level bricks (KIT-W3b, R-165.505) ─────────────────────────────
// (World 3's LEVEL stages, the ones that go along and not down: the bricks a level code's nodes ask for, each World 3's own. A level stage
//  cannot borrow World 1-2's sections: they ask for the double, carry World 1's tips and leave 6-11 s quiet lines (AUDIT-W3 finding 4))

/** the World 3 stages laid ALONG (not a tower): a level brick is in their pools and no other (its `feel`), so the towers' rolls never move */
export const W3_LEVEL_STAGES = ['3-2', '3-3', '3-6', '3-7', '3-8', '3-9'] as const;

/** the node jobs a level brick with an animal serves: never a teach (the first of a kind is the build's, level.md rule 7) */
const PROWL_JOBS: NodeJob[] = ['practise', 'test', 'combine', 'twist', 'signature'];

/** the ocelot's floor (px): past its minGround (W3_CAST 220) and its sight ahead (240), so it prowls the floor and he stands still on it */
const PROWL_FLOOR: [number, number] = [540, 620];

/** an ocelot socket: World 3's prowler and nothing else (the jaguar waits above, threat 5), softened on Easy */
const ocelotAt = (id: string, on: string, t: [number, number]): Socket => ({ id, role: 'enemy', on, t, dn: 0, allow: ['ocelot'], maxThreat: 3, easy: 'soften' });

/**
 * THE OCELOT'S GROUND (3-2's and 3-3's ocelot beats on a ground node, AUDIT-W3 'ocelot sockets laid 0'): a stone bank, a step down onto
 * the long stone floor the ocelot prowls, a step back up. He walks in, sees it, and stands still until it loses him (OCELOT beatenBy
 * still) or slips past while its back is turned. Plain steps only (56 px, under a single's reach): nothing asks for the double.
 */
export const w3ProwlFloor: SectionTemplate = {
  id: 'w3-prowl-floor',
  name: "the ocelot's floor",
  feel: W3_LEVEL_STAGES, archetypes: 'any',
  phases: ['ki', 'sho', 'ten', 'ketsu'],
  difficulty: 3, needs: ['jump'], jobs: PROWL_JOBS, content: 'ground', maxPerStage: 4,
  pieces: [
    { key: 'in', shape: 'bank', w: [300, 340], place: { kind: 'start' } },
    { key: 'floor', shape: 'bank', w: PROWL_FLOOR, place: { kind: 'walk', after: 'in', dy: [50, 56] } },
    { key: 'out', shape: 'bank', w: [280, 320], place: { kind: 'walk', after: 'floor', dy: [-56, -50] } },
  ],
  entry: { piece: 'in', kind: 'ground' },
  exit: { piece: 'out', kind: 'ground' },
  exitDy: 0,
  sockets: [
    { id: 'petals', role: 'pickup', on: 'in', t: [0.3, 0.5], dn: 34, count: 2, span: 90, allow: ['pickups'] },
    ocelotAt('ocelot', 'floor', [0.4, 0.5]),
    { id: 'petal', role: 'pickup', on: 'out', t: 0.35, dn: 34 },
    // (a flag that falls in the brick stands on its exit bank, never on a floor: a safe spot within SAFE_APPROACH, levelCheck.ts,
    //  takes an ocelot's patch away, pipeline.ts patchFor)
    { id: 'flag', role: 'flag', on: 'out', t: 0.7 },
  ],
  mirrorable: false,
};

/**
 * THE TWO FLOORS (an ocelot beat that asks two or more, 3-2's C and 3-3's C: '&ocelot*2'): two stone floors, a step up between them, an
 * ocelot's socket on each (the node's ask fills them up to its count, nodeAsks.ts 'threat'). The step is the stand-still spot: one floor
 * at a time.
 */
export const w3ProwlPair: SectionTemplate = {
  id: 'w3-prowl-pair',
  name: 'two ocelot floors',
  feel: W3_LEVEL_STAGES, archetypes: 'any',
  phases: ['sho', 'ten', 'ketsu'],
  difficulty: 4, needs: ['jump'], jobs: PROWL_JOBS, content: 'ground', maxPerStage: 3,
  pieces: [
    { key: 'in', shape: 'bank', w: [280, 320], place: { kind: 'start' } },
    { key: 'low', shape: 'bank', w: PROWL_FLOOR, place: { kind: 'walk', after: 'in', dy: [50, 56] } },
    { key: 'high', shape: 'bank', w: PROWL_FLOOR, place: { kind: 'walk', after: 'low', dy: [-56, -50] } },
    { key: 'out', shape: 'bank', w: [260, 300], place: { kind: 'walk', after: 'high', dy: [0, 0] } },
  ],
  entry: { piece: 'in', kind: 'ground' },
  exit: { piece: 'out', kind: 'ground' },
  exitDy: 0,
  sockets: [
    { id: 'petals', role: 'pickup', on: 'in', t: [0.3, 0.5], dn: 34, count: 2, span: 90, allow: ['pickups'] },
    ocelotAt('ocelot1', 'low', [0.4, 0.5]),
    ocelotAt('ocelot2', 'high', [0.3, 0.4]),
    { id: 'petal', role: 'pickup', on: 'out', t: 0.35, dn: 34 },
    // (a flag that falls in the brick stands on its exit bank, never on a floor: a safe spot within SAFE_APPROACH, levelCheck.ts,
    //  takes an ocelot's patch away, pipeline.ts patchFor)
    { id: 'flag', role: 'flag', on: 'out', t: 0.7 },
  ],
  mirrorable: false,
};

/** the climb out of the ocelot's floor (px): two Pokeys up the vine (89.1 px each), past a plain jump's rise, so the vine is the way */
const PROWL_CLIMB_H = 180;
/** the plain step down from the climb's entry bank onto the ocelot's floor (px; 0.61 of Pokey): the walk off the shelf lands at the entry's
 *  height, the vine's height less this step, so the brick leaves where it came in */
const PROWL_STEP = 54;

/**
 * THE CLIMB OUT (3-2's climb beats with an ocelot, P(c) 'Pc1&<:&ocelot*1' and X(c) 'Xc1&<:#dark:&ocelot*1'; AUDIT-W3 'ocelot*1: laid
 * 0' x11): the ocelot prowls the stone floor at the vine's foot; he stands still until its back is turned, slips past, climbs the vine
 * (World 3's climb, drawn as the kit's trunk) onto a branch shelf and walks off it down onto the exit bank (a walk, never a jump: only a
 * jump's dy is scaled by the rise, R-165.524). Plain jumps only. `dark`: the dark stretch over the whole brick, a glowworm at its end.
 */
function prowlClimb(dark: boolean, high = false): SectionTemplate {
  const top = high ? 'ledge' : 'shelf';
  return {
    id: `w3-prowl-climb${high ? '-high' : ''}${dark ? '-dark' : ''}`,
    name: `the climb out${high ? ' and up' : ''}${dark ? ', in the dark' : ''}`,
    feel: W3_LEVEL_STAGES, archetypes: 'any',
    phases: ['sho', 'ten', 'ketsu'],
    difficulty: dark ? 4 : 3, needs: ['climb'], jobs: PROWL_JOBS, content: 'climb', maxPerStage: 3,
    pieces: [
      { key: 'in', shape: 'bank', w: [280, 320], place: { kind: 'start' } },
      { key: 'foot', shape: 'bank', w: PROWL_FLOOR, place: { kind: 'walk', after: 'in', dy: PROWL_STEP } },
      { key: 'vine', shape: 'vine', w: 0, place: { kind: 'climb', on: 'foot', at: 1, h: PROWL_CLIMB_H } },
      { key: 'shelf', shape: 'branch', w: [220, 260], place: { kind: 'over', on: 'vine', at: 0, dy: 0 }, main: true },
      // (`high`: a plain step up off the shelf onto a higher branch, and the walk off is from there)
      ...(high ? [{ key: 'ledge', shape: 'branch' as const, w: [200, 240] as [number, number], place: { kind: 'walk' as const, after: 'shelf', dy: -PROWL_STEP } }] : []),
      { key: 'out', shape: 'bank', w: [280, 320], place: { kind: 'walk', after: top, dy: PROWL_CLIMB_H - PROWL_STEP + (high ? PROWL_STEP : 0) } },
    ],
    entry: { piece: 'in', kind: 'ground' },
    exit: { piece: 'out', kind: 'ground' },
    exitDy: 0,
    sockets: [
      ...(dark ? darkEnds('in', 'out', 'glow') : []),
      ocelotAt('ocelot', 'foot', [0.3, 0.45]),
      { id: 'petals', role: 'pickup', on: top, t: [0.4, 0.6], dn: 34, count: 2, span: 90, allow: ['pickups'] },
      { id: 'petal', role: 'pickup', on: 'out', t: 0.35, dn: 34 },
      // (a flag that falls in the brick stands on its exit bank, never at the ocelot's floor: pipeline.ts patchFor, SAFE_APPROACH)
      { id: 'flag', role: 'flag', on: 'out', t: 0.7 },
    ],
    mirrorable: false,
  };
}
export const w3ProwlClimb: SectionTemplate = prowlClimb(false);
export const w3ProwlClimbDark: SectionTemplate = prowlClimb(true);
export const w3ProwlClimbHigh: SectionTemplate = prowlClimb(false, true);
export const w3ProwlClimbHighDark: SectionTemplate = prowlClimb(true, true);
/** the climb bricks (a climb node takes two: two shapes, so its second is World 3's own, not a World 1-2 stand-in) */
export const W3_CLIMBS: readonly SectionTemplate[] = [w3ProwlClimb, w3ProwlClimbDark, w3ProwlClimbHigh, w3ProwlClimbHighDark];

/** a brick in the dark (3-2's '#dark' beats on the ocelot's ground, 'Cg1&>:#dark:&ocelot*2'): the dark stretch from its entry to its exit,
 *  a glowworm at its end (gen2/dark.ts darkEnds); a node that asks #dark draws it (pipeline: a section that lays the node's hazard) */
const inTheDark = (s: SectionTemplate, name: string): SectionTemplate => ({
  ...s, id: `${s.id}-dark`, name, difficulty: s.difficulty + 1, sockets: [...darkEnds(s.entry.piece, s.exit.piece, 'glow'), ...s.sockets],
});
export const w3ProwlFloorDark: SectionTemplate = inTheDark(w3ProwlFloor, "the ocelot's floor, in the dark");
export const w3ProwlPairDark: SectionTemplate = inTheDark(w3ProwlPair, 'two ocelot floors, in the dark');

// ───────────────────────────── the roof root (3-2's 'r' beats; ENG-ROOT's place `root`, KIT-W3b box 3) ─────────────────────────────

/** the root's height over its floor (px; 3-2.md:11, flown: on Normal a held jump catches at 190, on Easy a tap at 170) */
const ROOT_UP = { normal: 190, easy: 170 } as const;
/** a glowworm patch's lit ring on a root (px; 3-2.md:16, flown: Normal r 90, Easy r 60) */
const ROOT_RING = { normal: 90, easy: 60 } as const;
/** where the root starts on its floor (px in from the floor's near end): the walk in from the step down to the root's foot */
const ROOT_IN = 300;

/** an ocelot held to its stretch of the root's floor (Socket.patch, 0..1 of the floor). THE WATCH RULE (ENG-ROOT's spec; rootRow.test):
 *  its patrol less its sight ahead (240) starts at or past the root's start, and its patrol plus 240 ends at or before the root's end, so
 *  the root starts and ends outside its watch of the floor; the patch leaves it room to walk away from a lit patch (not the middle only) */
const watcherAt = (id: string, t: [number, number], patch: [number, number]): Socket => ({ ...ocelotAt(id, 'floor', t), patch });

/** a root brick: an entry bank, a plain step down onto the root's stone floor (walkable its whole length, the place's rule), the root
 *  over it (`len` px from ROOT_IN), a plain step up onto the exit bank; the dark over the floor (darkEnds 'glow') when `dark`. The root is
 *  laid as a Rope (look 'root', 85 px/s, never main, never a landing); he can always walk the floor below instead (the root is the
 *  hiding place, never the only way) */
function rootBrick(o: {
  id: string; name: string; jobs: NodeJob[]; difficulty: number; floor: number; dark: boolean;
  /** the section `teaches` id (a teach brick: 3-2's lesson, the hang under the roof) */
  teaches?: string;
  patches?: ReadonlyArray<{ at: number; normalOnly?: boolean }>; watchers?: readonly Socket[];
}): SectionTemplate {
  const len = o.floor - 2 * ROOT_IN;
  return {
    id: o.id, name: o.name, feel: W3_LEVEL_STAGES, archetypes: 'any', phases: ['ki', 'sho', 'ten', 'ketsu'],
    difficulty: o.difficulty, needs: ['rope'], jobs: o.jobs, content: 'rope', maxPerStage: 4, ...(o.teaches ? { teaches: o.teaches } : {}),
    pieces: [
      { key: 'in', shape: 'bank', w: [280, 320], place: { kind: 'start' } },
      { key: 'floor', shape: 'bank', w: [o.floor, o.floor], place: { kind: 'walk', after: 'in', dy: [50, 56] }, main: true },
      { key: 'root', shape: 'vine', w: [0, 0], place: { kind: 'root', on: 'floor', at: [0.5, 0.5], len: [len, len], up: { ...ROOT_UP },
        patches: (o.patches ?? []).map((p) => ({ at: p.at, r: { ...ROOT_RING }, ...(p.normalOnly ? { normalOnly: true } : {}) })) } },
      { key: 'out', shape: 'bank', w: [280, 320], place: { kind: 'walk', after: 'floor', dy: [-56, -50] } },
    ],
    entry: { piece: 'in', kind: 'ground' },
    exit: { piece: 'out', kind: 'ground' },
    exitDy: 0,
    sockets: [
      ...(o.dark ? darkEnds('in', 'out', 'glow') : []),
      { id: 'petals', role: 'pickup', on: 'in', t: [0.3, 0.5], dn: 34, count: 2, span: 90, allow: ['pickups'] },
      ...(o.watchers ?? []),
      { id: 'petal', role: 'pickup', on: 'out', t: 0.35, dn: 34 },
      // (a flag stands on the exit bank, never on the floor: a safe spot within SAFE_APPROACH takes an ocelot's patch away)
      { id: 'flag', role: 'flag', on: 'out', t: 0.7 },
    ],
    mirrorable: false,
  };
}

/** T (3-2.md beat 1): the first root, lit, nothing below and a walkable floor under it (the keeper's 3-2.teach.hang: 'no #soft, first
 *  try cannot fail'; the design's '#soft' ask is the lead's to rule): jump up, hold, creep, let go (600 px: 7 s at 85 px/s) */
export const w3RootTeach = rootBrick({ id: 'w3-root-teach', name: 'the first root', jobs: ['teach'], difficulty: 2, floor: 1200, dark: false,
  teaches: 'root' });
/** P (beat 3, 'Pr1<:#dark'): a root in the dark, nothing below */
export const w3RootDark = rootBrick({ id: 'w3-root-dark', name: 'a root in the dark', jobs: ['practise'], difficulty: 3, floor: 1200, dark: true });
/** X (beat 5, 'Xr1&<:#dark:&ocelot*1'): one ocelot under an all-dark root (no patch: the first prowler cannot see him, rule 7); the
 *  toy's proven numbers (rootHarness.ts): floor 2200, root 300..1900, patrol 0.26..0.74 = 596..1604, its watch 356..1844 */
export const w3RootProwl = rootBrick({ id: 'w3-root-prowl', name: 'a root over an ocelot', jobs: ['test'], difficulty: 4,
  floor: 2200, dark: true, watchers: [watcherAt('ocelot', [0.5, 0.5], [0.26, 0.74])] });
/** W (beat 7, 'Wm1&>:#dark:&ocelot*1'; ENG-ROOT: the root IS the hiding place, it spans the watch, starting and ending outside it) and
 *  C (beat 9, 'Cr1&>:#dark:&ocelot*2'): two ocelots, two glowworm patches over the far end of each one's stretch (Easy: the first patch) */
export const w3RootLit = rootBrick({ id: 'w3-root-lit', name: 'a root through the glow', jobs: ['twist', 'combine'], difficulty: 5,
  floor: 3000, dark: true, patches: [{ at: 0.3 }, { at: 0.72, normalOnly: true }],
  watchers: [watcherAt('ocelot1', [0.3, 0.35], [0.2, 0.45]), watcherAt('ocelot2', [0.65, 0.7], [0.55, 0.8])] });
/** S (beat 10, 'Sr1&<:#dark:&ocelot*3'): the longest root, over three ocelots, a patch over each stretch */
export const w3RootDen = rootBrick({ id: 'w3-root-den', name: 'the root over the den', jobs: ['signature'], difficulty: 6,
  floor: 3800, dark: true, patches: [{ at: 0.25 }, { at: 0.5, normalOnly: true }, { at: 0.75 }],
  watchers: [watcherAt('ocelot1', [0.22, 0.26], [0.15, 0.35]), watcherAt('ocelot2', [0.48, 0.52], [0.42, 0.58]), watcherAt('ocelot3', [0.72, 0.76], [0.65, 0.85])] });
export const W3_ROOTS: readonly SectionTemplate[] = [w3RootTeach, w3RootDark, w3RootProwl, w3RootLit, w3RootDen];

// ───────────────────────────── the stone shelves (World 3's LEVEL 'f' brick; R-165.629, KIT-W3b-e) ─────────────────────────────

/** a shelf's width and its rise over the one before (px): each hop a short held jump up (ROOT_UP flies 190 caught, so 70 is a plain hop) */
export const SHELF = { w: [200, 230] as [number, number], rise: 70, first: 100, out: 30, drop: 205 } as const;
/** where the shelves leave, over where they were entered (px, up negative): the drop to the cave floor gives back all but a step of the
 *  climb, so a LEVEL stage's corridor holds it (KIT-W3b-f: the first build left 220 px up, and its exit, 'outside the corridor', was
 *  swapped out on any roll that reached it high; box6/probe/shelfRepairs.mts) */
export const SHELF_EXIT_DY = SHELF.drop - (SHELF.first + 2 * SHELF.rise + SHELF.out);
/**
 * THE STONE SHELVES (R-165.629, World 3's FIRST level floating brick, built once for every W3 level row's 'f': 3-2's beat 6 'Pf1<', 3-3,
 * 3-6, 3-7, 3-9): from a bank he drops to a cave floor and hops three shelves standing free over it (floating ledges, no post), each
 * SHELF.rise over the last, and steps up from the last onto the exit bank, which stands too high to reach from the floor. A miss lands
 * on the floor under them (soft, never a pit), so the shelves are practised, never paid for. A find socket ('+', the keepsake ask) on
 * the top shelf. Art: the shelves must draw as the inventory's float-ok pieces (w3-next#shelfS-s37 / rimS, origin/t-art-next): R4.
 */
const shelves = (dark: boolean): SectionTemplate => ({
  id: dark ? 'w3-shelves-dark' : 'w3-shelves', name: dark ? 'the stone shelves, in the dark' : 'the stone shelves',
  feel: W3_LEVEL_STAGES, archetypes: 'any', phases: ['ki', 'sho', 'ten', 'ketsu'],
  difficulty: dark ? 4 : 3, needs: ['jump'], jobs: ['practise', 'test', 'combine', 'twist'], content: 'floating', maxPerStage: 2,
  pieces: [
    { key: 'in', shape: 'bank', w: [280, 320], place: { kind: 'start' } },
    // (a walk off the bank down into the cave: the floor is in sight from the bank, a fall that never hurts, and it gives the climb back)
    { key: 'floor', shape: 'bank', w: [920, 940], place: { kind: 'walk', after: 'in', dy: [SHELF.drop, SHELF.drop] } },
    // (shelves 0.32 of the floor apart, about 295 px: Easy widens a shelf to about 270, and it must never reach over the one below)
    { key: 'a', shape: 'branch', w: SHELF.w, place: { kind: 'over', on: 'floor', at: [0.04, 0.04], dy: [-SHELF.first, -SHELF.first] }, landing: true },
    { key: 'b', shape: 'branch', w: SHELF.w, place: { kind: 'over', on: 'floor', at: [0.36, 0.36], dy: [-SHELF.first - SHELF.rise, -SHELF.first - SHELF.rise] }, landing: true, main: true },
    { key: 'c', shape: 'branch', w: SHELF.w, place: { kind: 'over', on: 'floor', at: [0.68, 0.68], dy: [-SHELF.first - 2 * SHELF.rise, -SHELF.first - 2 * SHELF.rise] }, landing: true },
    // (the exit is a hop UP off the top shelf: a 'walk' step after the floor is clamped to a plain step, built 80 px, and the floor walk
    //  then skips the shelves; KIT-W3b-e box 5's first build, w3Shelves.test.ts)
    { key: 'out', shape: 'bank', w: [280, 320], place: { kind: 'jump', after: 'c', dy: [-SHELF.out, -SHELF.out], gapPx: [30, 40] } },
  ],
  entry: { piece: 'in', kind: 'ground' },
  exit: { piece: 'out', kind: 'ground' },
  exitDy: SHELF_EXIT_DY,
  sockets: [
    ...(dark ? darkEnds('in', 'out', 'glow') : []),
    // (the ocelot's socket on the cave floor under the shelves, R-165.629 / the lead's ask: World 3's level bricks carry find + ocelot
    //  sockets; its sight is 80 px tall, W3_CAST, so a sloth on a shelf, SHELF.first or more up, is out of it: a miss is what it costs.
    //  Its round is held to the floor's middle (patch 0.25..0.6, about 230..560 px): clear of the drop-in at the floor's start, and over
    //  200 px (SAFE_APPROACH) from the flag on the exit bank, which an unbounded round reached: levelCheck.ts:1076 took it out, and
    //  3-3's purge stood 14-15 of its 18 (w3Level.test 'the purge's exact count'; KIT-W3b-f box6/purge-*.txt))
    { ...ocelotAt('ocelot', 'floor', [0.4, 0.45]), patch: [0.25, 0.6] },
    { id: 'petal', role: 'pickup', on: 'b', t: 0.5, dn: 34 },
    { id: 'find', role: 'find', on: 'c', t: 0.5, dn: 34 },
    { id: 'flag', role: 'flag', on: 'out', t: 0.7 },
  ],
  mirrorable: false,
});
export const w3Shelves: SectionTemplate = shelves(false);
export const w3ShelvesDark: SectionTemplate = shelves(true);

/** World 3's FLOATING level bricks (content 'floating': w3Level.test holds them to their own invariants) */
export const W3_FLOATS: readonly SectionTemplate[] = [w3Shelves, w3ShelvesDark];

/** World 3's level bricks, in the order a pool reads them (the ocelot's ground, the climb out, the roof root, the free shelves) */
export const W3_LEVEL: readonly SectionTemplate[] = [w3ProwlFloor, w3ProwlPair, w3ProwlFloorDark, w3ProwlPairDark, ...W3_CLIMBS, ...W3_ROOTS, ...W3_FLOATS];
// ───────────────────────────── the hazards a node code may ask ─────────────────────────────

/** the puff's clock (the spore piece, gen2/spore.ts: a section's SectionZone 'spore' lays its cloud on zones.ts SPORE's beat) */
const PUFF: HazardLay = { zone: 'spore', zones: ['spore'] };

/**
 * WORLD 3's HAZARD REGISTRY (nodeAsks.ts hazardRegistry, ENG-ASKS R-165.501; ENG-ASKS-b): the ids and named clocks a World 3 node code
 * may ask (`:#id`, `:#id@clock`), each by the bricks that lay it. The deal draws a section that lays it, or the roll fails by name.
 *   - #dark: the glowworms' dark (gen2/dark.ts), laid by a section's dark ends (darkEnds: its 'darkFrom' prop), read as a 'dark' zone;
 *   - @puff: the spore puff's clock (#dark@puff: the dark with a puff on its shelf, its light on the puff's beat; #spore@puff);
 *   - #spore: the spore puff itself, by its zone brick;
 *   - #soft@moon: a soft fall on the moon's clock. NO BRICK LAYS THE MOON YET (ENG-MOON builds it): the row is registered so the ask is
 *     refused by name ('no section in the pool lays @moon') until a section with a 'moon' zone is in the pool; ENG-MOON sets the zone.
 * NOT YET: #vine and #thornvine@doze wait for ENG-VINE (until then a code that asks them is refused '... is not a registered hazard').
 */
export const W3_HAZARDS: readonly HazardDef[] = [
  { id: 'dark', zone: 'dark', props: ['darkFrom'], clocks: { puff: PUFF } },
  { id: 'spore', ...PUFF, clocks: { puff: PUFF } },
  { id: 'soft', clocks: { moon: { zone: 'moon', zones: ['moon'] } } },
];

// ───────────────────────────── the call: the chime stone and the spore patch (3-3, ENG-LURE)

/**
 * World 3's sounding things (gen2/soundLay.ts): the chime stone, a squat grotto stone he punches (3-3.md NEW 1 (a)). Its box is about
 * Pokey's knee to his chest (89.1 px tall: 60 x 70 px). A blow on it sends ONLY its bell (engine.ts strike), and once rung it hums until
 * every animal it called is back on its round (castPlay.ts hums: one ring per call). Its look: chimeArt.ts (a code-drawn stand-in until
 * ART-W3's painted stone). A section lays one with `soundSocket(id, piece, t)`.
 */
export const W3_SOUNDS: Readonly<Record<string, SoundRow>> = {
  'w3-chime': { w: 60, h: 70, looks: ['chime'] },
};

/**
 * World 3's lure targets (gen2/lureLay.ts): the spore patch, a post that stands for the spore cloud (OCELOT.fears, predators/world3.ts).
 * It works only while the cloud over it has been out over DROWSY_MIN for 0.3 s (predators/lure.ts lureGates), so its section lays it
 * inside a 'spore' zone (gen2/spore.ts). Its reach is about one Pokey along the ground (90 px): an ocelot called to look under the stone
 * beside it stands inside it. Its look is the puff's own (the spore zone's mushroom and cloud). A section lays one with
 * `lureSocket(id, piece, t, 'spore')` on the patch's piece.
 */
export const W3_LURE: Readonly<Record<string, LureRow>> = {
  'w3-patch': { fear: 'spore', reach: 90, looks: ['patch'] },
};

// ───────────────────────────── the manifest and the kit ─────────────────────────────

/**
 * World 3's manifest. The planner's tempo (rollRanges) is World 1's measured one until a World 3 level is flown on its own (the builder's
 * dial). Moves: everything Worlds 1-2 taught. Lessons: World 1's moves where World 1 taught them.
 */
export function w3Manifest(): WorldManifest {
  return {
    world: 3, name: 'Mossy Grotto',
    // (the rope: World 1 taught it at 1-3; 3-2's roof root is crept on it, hangsNeed in pipeline.ts)
    moves: ['double', 'climb', 'swing', 'rope'],
    ground: { y: W3_GROUND.y, bankH: W3_GROUND.bankH, style: 'log' },
    pit: 'soft', pitDepth: W3_GROUND.pitDepth,
    rollRanges: W1_KIT.rollRanges,
    corridor: { top: G - 260, bottom: G + 60, soft: 80 },
    themeShare: [1, 1],
    creatures: [...W3_CAST], props: [...DARK_GLOW_PROPS, ...soundProps(W3_SOUNDS), ...lureProps(W3_LURE)], pairs: [], decor: [],
    flowers: ['orchid', 'hibiscus'],
    sections: [...W3_DOWN, ...W3_LEVEL],
    handBuilt: [],
    lessons: { jump: '1-1', double: '1-1', bounce: '1-1', climb: '1-4', creak: '1-5', swing: '1-6' },
    tips: W3_TIPS,
    required: {},
    hazards: W3_HAZARDS,
    // (the grotto's thorns, 3-1.md :26 beat 4's gaps and :30 the shaft's thorn shelves: a hollow with World 3's thorn bed on Normal (a
    // heart), moss on Easy (soft), painted by hurtBeds.ts from its art family; World 3 has no pit painter of its own, so its hurt
    // floors name their art on the piece. Depth and clear start as World 1's row (w1Arc12.ts THORN_ROW): the bed 150-170 px under the
    // lower lip, nothing that hurts in the first 1,300 px)
    hurtFloor: { lesson: 'thorns', art: 'w3-thorn', depth: [150, 170], clearStart: 1300 },
    hurtLooks: { easy: { art: 'w3-moss', depth: [150, 170] } },
  };
}

/** World 3's kit: its manifest, the dark's emitters (gen2/dark.ts: the glowworms' stretch; the spores come with their own piece), the
 *  chime stone's and the spore patch's (the call, 3-3) */
export function w3World(): WorldKit {
  return { manifest: w3Manifest(), emit: { ...DARK_EMIT, ...soundEmitters(W3_SOUNDS), ...lureEmitters(W3_LURE) } };
}

// ───────────────────────────── 3-2's row: its graph and brief ─────────────────────────────

/** the stage 3-2's graph and brief are keyed by (the brief is read by the stage id gen2 was handed) */
export const STAGE_32 = '3-2';

/** 3-2's ONE graph: reference/design/3-2.md's node string (origin/t-design-31-32 98a419dd9, "THE NODE STRING", :43) word for word but
 *  n2, by the lead's ruling (2) of 11-28 5:13 PM ET (reference/STATE.md): THE KEEPER HOLDS ('first try cannot fail', lines-3-2.md
 *  3-2.teach.hang), so the teach root lies over a walkable floor and n2 reads 'Tr1<' (the design's 'Tr1<:#soft'; for the designer).
 *  w3Row32.test holds every built roll's gen2.codeString to this (level.md rule 23: R1 is read from the REAL row) */
export const ARC_32 = 'A Tr1< Pg1> Pr1<:#dark Pc1> Xr1&<:#dark:&ocelot*1 R Pf1< Wm1&>:#dark:&ocelot*1 R Pg1&<:&ocelot*1 Cr1&>:#dark:&ocelot*2 R Sr1&<:#dark:&ocelot*3 E';

/** 3-2's deal, read from its own string (one source: a content letter a node names is one share of its type) */
const DEAL_32: Partial<Record<ContentType, number>> = {};
for (const t of parseCode(ARC_32)) {
  const ty = t.content ? TYPE_OF_LETTER[t.content] : undefined;
  if (ty) DEAL_32[ty] = (DEAL_32[ty] ?? 0) + 1;
}

/** 3-2's brief, all of it data (the brief KIT-W3b box 3's design roll used, rolls/roll32.mts.txt: quiet ends, level trend, no forks; it
 *  teaches the root, rootBrick's 'root', the teach node Tr1<; the dealt content exactly the string's) */
export const BRIEF_32: GraphBrief = { ends: 'quiet', trend: 'level', branching: 'none', teaches: ['root'], deal: DEAL_32, dealExact: true };

/**
 * World 3's kit with 3-2's graph and brief over it (stageTable.ts DRAFT_TABLE '3-2' kit 'w3-32', listed.ts KITS), the way 3-1's row
 * carries its own (t-kit-w3a kitLib31) and the shipped stages theirs (w2Arc25.ts kitLib25). The LENGTH is the design's by COUNT
 * (chunkSeconds 60, pipeline.ts rolledGraph's chunk count): each working node one section, the teach node one section (the one cap-1
 * teach root), so the stage holds the design's 15 beats and never swells a node by the clock (3-1's row before its chunkSeconds: a node
 * of 7 slots). Archetype 'stealth': 3-2.md "Goal stealth" (stagePlan.ts:78's kind).
 */
/** a Dot line on its own tip socket (a tip names its line by id, w1.ts dot()) */
const say32 = (id: string, on: string, t: number, line: string): Socket => ({ id, role: 'tip', on, t, allow: [line] });
/** A (3-2's arrival): the shared w3Ledge at the START alone, with 3-2.teach.hang at 0.1 of the ledge: T's root starts in-bank (280+) and
 *  ROOT_IN (300) past the ledge's end, so the line is said 860+ px before the root (built: 944-964 px, box7/teach32.txt) */
export const w3Arrive32: SectionTemplate = { ...w3Ledge, id: 'w3-arrive-3-2', name: "3-2's arrival", feel: [STAGE_32], own: true, phases: ['start'],
  sockets: [...w3Ledge.sockets, say32('tip-hang', 'ledge', 0.1, '3-2.teach.hang')] };
/** 3-2's rests and goal: the shared w3Ledge without its start phase (3-2's start is w3Arrive32), the same id, in kitLib32's list only */
const w3Ledge32: SectionTemplate = { ...w3Ledge, phases: w3Ledge.phases.filter((p) => p !== 'start') };
/** 3-2's climbs (n5 'Pc1>', the beat directly before X): 3-2.teach.still on the vine's foot at 0.7, the foot's last 30%, the shelf, the
 *  exit bank and X's entry bank (780+ px) before X's prowler floor; the first climb on the route says it, a later one's socket unsaid */
const climb32 = (t: SectionTemplate): SectionTemplate => ({ ...t, sockets: [...t.sockets, say32('tip-still', 'foot', 0.7, '3-2.teach.still')] });
/** C (n12 'Cr1&>', w3-root-lit): the FIRST lit patches on ARC_32's route, so 3-2.teach.glow is said on its entry bank at 0.1, 1,100+ px
 *  before the first patch (at 0.3 of its 3,000 px floor) */
const rootLit32: SectionTemplate = { ...w3RootLit, sockets: [...w3RootLit.sockets, say32('tip-glow', 'in', 0.1, '3-2.teach.glow')] };

/** 3-2's hiding place (W, beat 7, 'Wm1&>': nodeAsks.ts FILL_LETTER m = a prop tagged 'hide'): the grotto fern (watcher.ts kind 'grotto',
 *  drawn by w3Art.ts drawW3Fern from w3-props#fern), 170 px wide (protoStage.ts BUSH_W.grotto), so it stands w3FernHeight(170) = 105 px,
 *  taller than Pokey (89.1 px): he is covered in it (predators/core.ts:675, hero.covered). In 3-2's pool only (kitLib32): no other
 *  World 3 stage's manifest gains a prop, so no other roll moves; the shared lane may lift it into w3World */
export const W3_STILL32: Readonly<Record<'w3-hide-fern', StillRow>> = {
  'w3-hide-fern': { role: 'hide', bush: 'grotto', w: 170, minApart: 260 },
};
/** W (beat 7, 'Wm1&>:#dark:&ocelot*1', 3-2.md :37 'TWIST: drop behind him ... fern to fern, up the next root'): 3-2's own copy of
 *  each climb brick, with the fern on its prowl floor at 0.2 (170 px whole on the 540+ px floor: at 0.15 it hung 3 px over the step, w3Fern32): he drops off the entry bank (a 54 px step, PROWL_STEP) into the fern
 *  while the ocelot's back is turned, waits in it, and goes up the vine at the floor's far end. A CLIMB, not a root: ARC_32 already holds
 *  4 of its 9 content nodes 'r', V11's cap (nodeCode.ts:336, 40%), and W sits between 'f' and 'g' (V11's neighbours), so only a climb
 *  ('c', 2 of 9) fits the string; a root W was rolled and refused V11 16/16 (box8/r1n-fern-root.txt). The pool's ONLY twists */
const climbFern32 = (t: SectionTemplate): SectionTemplate => ({ ...t, id: `${t.id}-fern-3-2`, name: `${t.name}, past a fern`, feel: [STAGE_32], own: true,
  jobs: ['twist'], sockets: [...t.sockets, hideSocket('fern', 'foot', 0.2)] });

export function kitLib32(): WorldKit {
  const k = w3World(), M0 = k.manifest;
  // (3-2's own copies of A, its climbs and C carry its teach lines in THIS pool only: every other stage's roll keeps the shared bricks.
  //  W's fern climbs are the pool's ONLY twists: every other brick's copy here serves its other jobs, so W never rolls a brick with no hide)
  const noTwist = (t: SectionTemplate): SectionTemplate => (t.jobs?.includes('twist') ? { ...t, jobs: t.jobs.filter((j) => j !== 'twist') } : t);
  const sections = [...M0.sections.flatMap((t) => (t === w3Ledge ? [w3Arrive32, w3Ledge32] : W3_CLIMBS.includes(t) ? [climb32(t)] : t === w3RootLit ? [rootLit32] : [t])).map(noTwist), ...W3_CLIMBS.map(climbFern32)];
  const M = { ...M0, sections, props: [...M0.props, ...stillProps(W3_STILL32)], teachTips: W3_TEACH32 };
  return { ...k, emit: { ...k.emit, ...stillEmitters(W3_STILL32, 2) }, manifest: { ...M, graphs: { chunkSeconds: 60, list: [{ id: 'w3-32-arc', archetype: 'stealth', code: ARC_32 }], briefs: { [STAGE_32]: BRIEF_32 } } } };
}
