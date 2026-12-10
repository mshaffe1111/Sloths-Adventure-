/**
 * direct/lay — a DIRECT level's plain data, and the one function that hands it to the engine as the stage it plays.
 *
 * A direct level is hand-made: one file says where every floor, root, animal, light, fern, flag, heart and line stands, beat by beat,
 * the same on every play. Nothing here rolls, searches, repairs or moves a thing: `layDirect` only turns the data's short rows into the
 * engine's own records (Platform, Rope, Zone, Enemy, ...), in the order written. The mechanics are the engine's (rope.ts, zones.ts,
 * castPlay.ts, stillness.ts); this file knows no stage.
 *
 * Heights are the y of a floor's TOP (y grows downward). A level's file gives two layouts, one a setting (Normal, Easy).
 */
import { ROOT_SPEED } from '../rope.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { Anchor, KitExtras, RoomSpec } from '../puzzleKit.ts';
import type { StageHint } from '../protoStage.ts';
import type { Bush } from '../watcher.ts';
import type { Zone } from '../zones.ts';
import type { Collectible, Enemy, LevelConfig, Platform, Rope, Vine } from '../types.ts';
import { checkGait, gaitsFaults, walkOffFaults, type GaitClosing, type GaitDef } from '../gait.ts';
import { seatFaults } from '../gaitDraw.ts';
import { checkThreads, vineOfThread, type Fuse, type Thread } from '../thread.ts';
import type { EyePair } from '../eyes.ts';
import { checkFrogLine, type FrogLine } from '../frogLine.ts';
import { checkBeatScript, type BeatScript } from '../beatScript.ts';
import { beatWriterFaults } from '../footBeat.ts';
import { capPlatform, dripPod, layBar, lianaVine, type CapRow, type DripRow, type LianaRow } from '../barRows.ts';
import type { ListeningLedge } from '../phrase.ts';
import type { TempoSpec } from '../tempo.ts';
import type { PodColumn } from '../podfall.ts';
import { phraseFaults, type CheckedLedge, type PutBack } from '../phraseCheck.ts';
import { backdropFaults, type Backdrop } from '../backdrop.ts';
import { railEnds, railFaults, railY } from '../predators/rail.ts';
import { HUSH, hushFaults, lanternPost, type Border, type Lantern, type LeafStrip } from '../hush.ts';
import { FIND_BY_ID } from '../finds.ts';
import { lampFaults } from '../lampCheck.ts';

export type Setting = 'normal' | 'easy';

/** (petals in a row stand 150+ px apart: petals.ts ROW_GAP, the game's rule against solid rows) */
/** a petal floats this far over its floor (px), a heart this far, the shrine this far */
const PETAL_UP = 34, HEART_UP = 46, SHRINE_UP = 30;
/** a fern to stop in is this wide (px): taller than Pokey, so he is covered in it (w3Art.ts) */
export const FERN_W = 170;
/** a sleeping glowworm's reach and a patch's hang under its root (px) */
const GLOW_R = 190, PATCH_HANG = 10;
/** a floor pool's ring and its height over the floor (px). A light's ring is measured to his middle (zones.ts LIT_MID, 50 over his feet):
 *  hanging from Easy's lowest root (170) his feet are 74 px up, his middle 124 over the floor, 100 from the pool: outside its 80 */
const POOL = { r: 80, up: 24 } as const;
/** what a root's end is set in: a giant glow-cap at each end (World 3's fungus shelf, which the engine paints as a cap on a stalk down
 *  to the floor), the cap centred on the root's end and just over it, so the root runs in under the cap at the stalk. The cap's foot is
 *  over the root: his head, 38 px under the root as he hangs (HANG_DROP 86 less his 48), never meets it, and at this height over the
 *  floor no jump reaches its top */
export const CAP = { w: 110, h: 26, over: 30 } as const;
/** a ground block is never thinner than this (px), so a low floor still draws as ground, not as a slab */
const GROUND_MIN = 90;

/** the animals a direct level may place: the body the engine draws and hits, and how far its middle is over its floor */
const BODY = { ocelot: { width: 48, height: 28, up: 18, hp: 2 } } as const;
/** a roof-rail hunter's head as the engine holds it (predators/rail.ts): about 1.5 Pokey tall, hung from its rail (its y is the rail's) */
const RAIL_HEAD = { width: 134, height: 134, hp: 1 } as const;
/** the roof-rail hunters a direct level may lay (predators/world3.ts) */
export type RailKind = 'oldThorn';
export type Animal = keyof typeof BODY;

export interface Floor { x0: number; x1: number; y: number; style?: 'log' | 'moss_stone' | 'branch' | 'fungus_shelf'; /** a thin shelf this deep (px), not a block down to the bed */ thin?: number; /** a CRUMBLING shelf (the engine's 'fragile': it breaks under him and grows back) */ crumble?: true }
/** a root under the roof: its two ends, the floor it hangs over and how far over it (the rope he hangs and creeps under) */
/** (each end is set under a giant glow-cap, CAP, unless `bare`) */
export interface Root { x0: number; x1: number; floor: number; up: number; bare?: true; /** the only way on (a root over water) */ required?: boolean; /** petals along it, this many, evenly */ petals?: number }
export interface Climb { x: number; top: number; bottom: number }
/** a stretch of dark: sleeping glowworms (woken by a stop near them; `awake`: lit from the start) and a root's fixed lit patches */
export interface Dark {
  x0: number; x1: number; floor: number; glows?: Array<{ x: number; y: number; awake?: boolean }>; patches?: Array<{ x: number; root: number; r: number }>;
  /** small pools of glow ON the floor (their x): they show what walks the floor and never reach a sloth hanging over it (POOL) */
  pools?: number[];
  /** a plain lit place with nothing hanging in it (water catching the glow): where, and its ring */
  shine?: Array<{ x: number; y: number; r: number }>;
}
export interface Prowler { kind: Animal; x: number; floor: number; min: number; max: number; facing: 1 | -1; /** its kind plays the TANGLE catch on this stage (hush.ts; a kind whose own def has none) */ tangle?: true }
/**
 * a ROOF-RAIL hunter and its rail (predators/rail.ts; ENG-35H): the roof path's points, left to right (its head moves only along it, and its
 * feeling tip reaches 2.5 Pokey heights under it), where its head starts (`at`, asleep) and the loop it drifts asleep (`loop`, default the
 * whole rail). Checked: two points or more, x rising, inside the world; `at` on its loop and the loop on the rail
 */
export interface RailRow { kind: RailKind; pts: Array<{ x: number; y: number }>; at: number; loop?: [number, number]; facing?: 1 | -1 }
export interface Spot { x: number; floor: number }
/**
 * a giant that walks this beat on its script (gait.ts GaitDef, its rows as written there; `floor` is the y of the floor it walks). A
 * closing names its wall by where it stands, not by an id: the packed wall is laid here, from `top` down to the giant's floor, and the
 * giant's last stamp breaks it
 */
export interface Giant extends Omit<GaitDef, 'id' | 'y' | 'closing' | 'after'> {
  floor: number;
  closing?: Omit<GaitClosing, 'wall'> & { wall: { x0: number; x1: number; top: number } };
  /**
   * ONE BODY, MORE STRETCHES: the stretches this same giant walks after its first, in order (gait.ts GaitDef.after). Each says only
   * what is its own: HIS stretch (`from`, `to`), how far it walks (`far`), and, where they differ from the stretch before, its
   * settings; `sleeps`, `band`, `prints`, `firmEvery`, and a `closing` or `intoDark` (the last stretch only) as on any giant. Where it starts is not
   * written: it gets up where the stretch before left it (that one's `x` and `far`), the same way, floor, stride and beat
   */
  then?: GiantNext[];
}
export interface GiantNext extends Pick<GaitDef, 'from' | 'to' | 'far' | 'band' | 'prints' | 'firmEvery' | 'sleeps' | 'intoDark'> {
  normal?: GaitDef['normal'];
  easy?: GaitDef['easy'];
  closing?: Giant['closing'];
}
export interface Say { x: number; text: string; /** a stage's own teach line */ teach?: true; /** a lesson he needs to pass: a must on every help setting (protoStage.ts StageHint.warn) */ warn?: true; /** a story line, by its speaker */ story?: 'Dot' | 'Pokey'; /** only while his feet are in this band of height */ band?: readonly [number, number] }

/** one beat of the level: its name, its stretch, and everything that stands in it */
export interface Beat {
  name: string; x0: number; x1: number;
  floors?: Floor[]; roots?: Root[]; climbs?: Climb[]; dark?: Dark[]; animals?: Prowler[]; ferns?: Spot[]; flags?: Spot[]; hearts?: Spot[];
  /** petals in a row on a floor: the first one's x, how many, how far apart */
  petals?: Array<Spot & { n: number; apart?: number }>;
  says?: Say[];
  /** water under these stretches that costs nothing: a splash, and back on the ground at `back` */
  softWater?: Array<{ x0: number; x1: number; back: Spot }>;
  /** a story find (finds.ts id): hidden by a fern unless it is a note or the snail, by its own kind (as every generated stage lays it) */
  finds?: Array<Spot & { id: string }>;
  /** the giants that walk this beat (gait.ts): move while one walks, be still when it stops */
  giants?: Giant[];
  /** glowworm threads (thread.ts: a row's `climb` makes it a climb he takes like any vine) and the fuses that light them */
  threads?: Array<Omit<Thread, 'id' | 'vineId'>>;
  fuses?: Fuse[];
  /** amber eye pairs far back (eyes.ts): scenery, no hit box */
  eyes?: Array<Omit<EyePair, 'id'>>;
  /** frog lines (frogLine.ts): small frogs that hop a walker's prints on its footfalls; scenery, no hit box */
  frogLines?: Array<Omit<FrogLine, 'id'>>;
  /** walkers with no body (beatScript.ts): a footfall beat written from a script, for what is heard and not seen */
  walkers?: BeatScript[];
  /** ON THE STAGE BAR (barRows.ts; ENG-34A, the ONE CLOCK; the layout's `tempo` is needed for each): lianas that swing the bar, fitted
   *  to their neighbours here as the engine fits them; drips down a column onto the floor on a stage beat (a pod with no vine); lit caps,
   *  beat pads that keep the bar (never turned at a put-back); and listening ledges, where a phrase starts from (phrase.ts; a HUM thread's `note.phrase` names one, thread.ts) */
  lianas?: LianaRow[];
  drips?: DripRow[];
  caps?: CapRow[];
  /** (`putBack`: stretches ahead of the ledge where a put-back to it is the level's INTENT, phraseCheck.ts: a hazard there in its phrase's
   *  reach is meant to send him back to it; anywhere else ahead in that reach a hazard is refused) */
  ledges?: Array<ListeningLedge & { putBack?: PutBack[] }>;
  /** roof-rail hunters, each on its rail (RailRow) */
  rails?: RailRow[];
  /** a painted BACKDROP stood in the world behind everything he touches (backdrop.ts): its kind (the 'grotto', the fall home's tall shaft),
   *  the x of its middle and the floor line its pool stands on; checked (backdropFaults: in the world, a floor under its middle, no two
   *  overlapping) */
  backdrops?: Backdrop[];
  /** THE HUNTED GROUND (hush.ts, ENG-35G): LANTERNS (a glow hollow: a checkpoint, and a lure post a hunter that fears 'lantern' will not
   *  enter; Dot waits at the last one behind him), dry LEAVES along a floor (every step on them is a noise; creeping is quieter, standing
   *  silent) and moss CURTAINS (a cover on the floor, drawn in front of him: in one and still, he is hidden from every watcher) */
  lanterns?: Spot[];
  leaves?: Array<{ x0: number; x1: number; floor: number }>;
  curtains?: Spot[];
  /**
   * PEBBLES (the puzzle kit's pebble, puzzleKit.ts ITEM.pebble: picked up with a punch, carried, thrown; noisy where it lands, and the
   * cast hears that landing: engine.ts stepCast): a pile on a floor at `x`, `n` pebbles (default 1) out of it at once. It never runs out:
   * a thrown pebble rests on the floor and is picked up again anywhere in the pile's reach (PEBBLE_REACH either side), and one lost off
   * the floor comes back to the pile (the kit's source). `say`: Dot's line the first time he holds one here (the kit's RoomTips.hold).
   * Laid as a kit room with no way on to open (a pile is all it is). Checked: on a floor, n 1..3
   */
  pebbles?: Array<Spot & { n?: number; say?: string }>;
  /** DOT CARRIES THE LIGHT from x0 (to x1, default the world's end): a glowworm rides on her back and her light follows him (dotLamp.ts,
   *  pieces/lampPiece.ts); every hazard in it glows on its own or is in her full light 200 px before he reaches it (lampCheck.ts) */
  lamp?: { x0: number; x1?: number };
}

export interface DirectLayout {
  /** the world's width and height (px). Every ground block is drawn down to the bottom of the world. The camera never looks past the
   *  world's top or bottom, so the height sets where a floor can sit on an upright screen (it frames his feet about 71% down) */
  width: number; height: number; spawn: Spot; exit: Spot;
  /** the water's surface under the floors (only where a beat leaves a gap) */
  waterY?: number;
  /** the stage's beats (clock.ts ClockDef): what a thread on a clock swings on */
  clocks?: import('../stageKit.types.ts').ClockDef[];
  /** the stage's tempo (tempo.ts; the ONE CLOCK): its bar and its ONE. With it the drum plays (engine.ts drumStep), every liana swings the
   *  bar, every clock is held to it, and the phrases count in it (phrase.ts) and its HUM threads are judged by it (thread.ts). A layout with none plays as it always did */
  tempo?: TempoSpec;
  /** the BORDER of the hunted ground (hush.ts): past this x (the way `dir` says, +1 by default) the hum and the glowworm light fade out
   *  and the picture cools; back over it, warm again */
  border?: { x: number; dir?: 1 | -1 };
  beats: Beat[];
}
/** a direct level: its stage id and its hand-made layouts (today one; another is one more block), each on both settings */
export interface DirectLevel { id: string; layouts: Array<Record<Setting, DirectLayout>> }

/** the engine's stage for a layout: every row turned into the engine's own record, where the file put it. `setting`: the setting the
 *  layout is played on (its bar's length: Easy stretches it); a layout with a tempo is refused without it */
export function layDirect(config: LevelConfig, L: DirectLayout, setting?: Setting): GeneratedStage {
  const platforms: Platform[] = [], vines: Vine[] = [], ropes: Rope[] = [], enemies: Enemy[] = [], collectibles: Collectible[] = [];
  const pebbleRows: Array<Spot & { n?: number; say?: string; beat: string }> = [];
  const zones: Zone[] = [], hints: StageHint[] = [], bushes: Bush[] = [], checkpoints: Array<{ x: number; y: number; reached: boolean }> = [];
  const safeWater: NonNullable<GeneratedStage['safeWater']> = [];
  const gaits: GaitDef[] = [];
  const kinds = new Set<string>();
  const threads: Thread[] = [], fuses: Fuse[] = [], eyes: EyePair[] = [];
  const frogLines: FrogLine[] = [], walkers: BeatScript[] = [];
  const lianas: Vine[] = [], pods: PodColumn[] = [], caps: Platform[] = [], ledges: ListeningLedge[] = [], checked: CheckedLedge[] = [];
  const backdrops: Backdrop[] = [];
  const lamp: Array<{ x0: number; x1: number }> = [];
  const lanterns: Lantern[] = [], leaves: LeafStrip[] = [], curtains: Array<{ x: number; y: number }> = [], tangle = new Set<string>();
  let pid = 1, cid = 1, lid = 1, eid = 500;
  const pick = (c: Omit<Collectible, 'id' | 'collected' | 'bobPhase'>) => collectibles.push({ ...c, id: cid, collected: false, bobPhase: (cid++ * 2.48) % 6.28 } as Collectible);
  for (const b of L.beats) {
    for (const f of b.floors ?? []) platforms.push({ id: pid++, x: f.x0, y: f.y, width: f.x1 - f.x0, height: f.thin ?? Math.max(L.height - f.y, GROUND_MIN), type: f.crumble ? 'fragile' : 'solid', style: f.style ?? 'log' } as Platform);
    for (const r of b.roots ?? []) {
      const rope: Rope = { id: ropes.length + 1, x0: r.x0, x1: r.x1, y: r.floor - r.up, g0: r.floor, g1: r.floor, required: !!r.required, look: 'root', speed: ROOT_SPEED };
      ropes.push(rope);
      if (!r.bare) for (const end of [r.x0, r.x1]) platforms.push({ id: pid++, x: end - CAP.w / 2, y: rope.y - CAP.over, width: CAP.w, height: CAP.h, type: 'solid', style: 'fungus_shelf' } as Platform);
      // (petals hang where his paws pass: a reward for the roof road)
      for (let i = 0; i < (r.petals ?? 0); i++) pick({ type: 'flower', botanicalVariant: 'hibiscus', x: Math.round(r.x0 + ((i + 1) * (r.x1 - r.x0)) / (r.petals! + 1)), y: rope.y + 56 });
    }
    for (const c of b.climbs ?? []) vines.push({ id: vines.length + 1, x: c.x, topY: c.top, bottomY: c.bottom, swaySpeed: 1.1, swayPhase: (c.x * 0.013) % 6.28, vineType: 'tree_climb' } as Vine);
    for (const t of b.threads ?? []) {
      const th: Thread = { ...t, id: threads.length + 1 };
      if (th.climb) vines.push(vineOfThread(th, (th.vineId = vines.length + 1)));
      threads.push(th);
    }
    for (const f of b.fuses ?? []) fuses.push({ ...f });
    for (const e of b.eyes ?? []) eyes.push({ ...e, id: eyes.length + 1 });
    for (const f of b.frogLines ?? []) frogLines.push({ ...f, id: frogLines.length + 1 });
    for (const w of b.walkers ?? []) walkers.push({ ...w });
    for (const l of b.lianas ?? []) { const v = lianaVine(l, vines.length + 1); vines.push(v); lianas.push(v); }
    for (const d of b.drips ?? []) pods.push(dripPod(d, pods.length + 1));
    for (const c of b.caps ?? []) { const q = capPlatform(c, pid++); platforms.push(q); caps.push(q); }
    for (const d of b.backdrops ?? []) backdrops.push({ ...d });
    for (const { putBack, ...l } of b.ledges ?? []) { ledges.push({ ...l }); checked.push({ ...l, ...(putBack ? { putBack } : {}) }); }
    for (const d of b.dark ?? []) {
      zones.push({
        kind: 'dark', x0: d.x0, x1: d.x1, top: d.floor - 320, bottom: d.floor + 260, baseY: d.floor, dir: 1, period: 1, warn: 0, active: 1, force: 0, offset: 0, glow: true,
        lights: [
          ...(d.glows ?? []).map((g) => ({ x: g.x, y: g.y, r: GLOW_R, sleep: !g.awake, id: lid++ })),
          ...(d.patches ?? []).map((p) => ({ x: p.x, y: p.root + PATCH_HANG, r: p.r, id: lid++ })),
          ...(d.pools ?? []).map((x) => ({ x, y: d.floor - POOL.up, r: POOL.r })),
          ...(d.shine ?? []).map((l) => ({ x: l.x, y: l.y, r: l.r })),
        ],
      } as Zone);
    }
    for (const a of b.animals ?? []) {
      const body = BODY[a.kind];
      kinds.add(a.kind);
      if (a.tangle) tangle.add(a.kind);
      enemies.push({
        id: eid++, type: a.kind, x: a.x, y: a.floor - body.up, vx: 0, vy: 0, width: body.width, height: body.height, hp: body.hp, maxHp: body.hp, facing: a.facing,
        patrolMinX: a.min, patrolMaxX: a.max, attackCooldown: 1.2, telegraphTimer: 0, isAttacking: false, animTimer: 0, hitFlashTimer: 0, defeated: false, koTimer: 0, behaviorTimer: 0,
      } as Enemy);
    }
    for (const r of b.rails ?? []) {
      const bad = railFaults(r.pts);
      const [a, z] = bad.length ? [0, 0] : railEnds(r.pts);
      const [l0, l1] = r.loop ?? [a, z];
      if (!bad.length && (a < 0 || z > L.width)) bad.push(`its rail (x ${a}..${z}) runs out of the world (0..${L.width})`);
      if (!bad.length && !(l0 >= a && l1 <= z && l1 >= l0)) bad.push(`its loop (${l0}..${l1}) is not on its rail (${a}..${z})`);
      if (!bad.length && !(r.at >= l0 && r.at <= l1)) bad.push(`its head starts at x ${r.at}, off its loop (${l0}..${l1})`);
      if (bad.length) throw new Error(`direct level ${config.id}: rail in beat '${b.name}': ${bad.join('; ')}`);
      kinds.add(r.kind);
      const y = railY(r.pts, r.at);
      enemies.push({
        id: eid++, type: r.kind, x: r.at, y, vx: 0, vy: 0, width: RAIL_HEAD.width, height: RAIL_HEAD.height, hp: RAIL_HEAD.hp, maxHp: RAIL_HEAD.hp, facing: r.facing ?? 1,
        patrolMinX: l0, patrolMaxX: l1, attackCooldown: 1.2, telegraphTimer: 0, isAttacking: false, animTimer: 0, hitFlashTimer: 0, defeated: false, koTimer: 0, behaviorTimer: 0,
        asleep: true, kitRail: r.pts.map((p) => ({ x: p.x, y: p.y })),
      } as Enemy);
    }
    for (const f of b.ferns ?? []) bushes.push({ x: f.x, w: FERN_W, y: f.floor, kind: 'grotto' });
    for (const f of b.flags ?? []) checkpoints.push({ x: f.x, y: f.floor, reached: false });
    // (a lantern is a checkpoint like a flag, and a lure post: hush.ts)
    for (const l of b.lanterns ?? []) { lanterns.push({ x: l.x, y: l.floor }); checkpoints.push({ x: l.x, y: l.floor, reached: false }); }
    for (const f of b.leaves ?? []) leaves.push({ x0: f.x0, x1: f.x1, y: f.floor });
    for (const q of b.pebbles ?? []) pebbleRows.push({ ...q, beat: b.name });
    for (const c of b.curtains ?? []) { curtains.push({ x: c.x, y: c.floor }); bushes.push({ x: c.x - HUSH.curtain.w / 2, w: HUSH.curtain.w, y: c.floor, kind: 'curtain' }); }
    if (b.lamp) lamp.push({ x0: b.lamp.x0, x1: b.lamp.x1 ?? L.width });
    for (const h of b.hearts ?? []) pick({ type: 'heart', x: h.x, y: h.floor - HEART_UP });
    for (const p of b.petals ?? []) for (let i = 0; i < p.n; i++) pick({ type: 'flower', botanicalVariant: 'hibiscus', x: p.x + i * (p.apart ?? 170), y: p.floor - PETAL_UP });
    // (a keepsake or a book is hidden, crouched for beside a fern; a note or the snail lies in plain sight: the find's own kind, the same
    //  rule as stageGenerator.ts addFinds; REL-0109, 3-5's keepsake)
    for (const f of b.finds ?? []) {
      const kind = FIND_BY_ID[f.id]?.kind;
      pick({ type: 'find', findId: f.id, hidden: kind !== undefined && kind !== 'note' && kind !== 'snail', x: f.x, y: f.floor - 26 });
    }
    for (const s of b.says ?? []) hints.push({ x: s.x, text: s.text, pad: s.text, keys: s.text, ...(s.band ? { band: s.band } : {}), ...(s.teach ? { teach: true as const } : {}), ...(s.warn ? { warn: true as const } : {}), ...(s.story ? { story: s.story } : {}) });
    for (const w of b.softWater ?? []) safeWater.push({ x0: w.x0, x1: w.x1, backX: w.back.x, backY: w.back.floor });
    for (const g of b.giants ?? []) {
      const { floor, closing, then, ...row } = g;
      const wallOf = (c: Giant['closing']): Pick<GaitDef, 'closing'> => {
        if (!c) return {};
        const wall = pid++;
        platforms.push({ id: wall, x: c.wall.x0, y: c.wall.top, width: c.wall.x1 - c.wall.x0, height: floor - c.wall.top, type: 'solid', style: 'moss_stone' } as Platform);
        return { closing: { sniff: c.sniff, steps: c.steps, out: c.out, wall, ...(c.nose ? { nose: true as const } : {}) } };
      };
      let last: GaitDef = { ...row, id: gaits.length + 1, y: floor, ...wallOf(closing) };
      gaits.push(last);
      // (ONE BODY: each next stretch starts where the one before it ends, and is told whose body it is)
      for (const n of then ?? []) {
        const { closing: c, normal, easy, ...own } = n;
        // (the dark is each stretch's own word too: only a body's FIRST stretch comes out of it, only its last goes into it)
        const { trail: _t, sleeps: _s, band: _b, prints: _p, firmEvery: _f, closing: _c, fromDark: _d, intoDark: _i, ...kept } = last;
        last = { ...kept, ...own, normal: normal ?? last.normal, easy: easy ?? last.easy, id: gaits.length + 1, after: last.id, x: last.x + last.dir * last.far, ...wallOf(c) };
        gaits.push(last);
      }
    }
  }
  pick({ type: 'exit_totem', x: L.exit.x, y: L.exit.floor - SHRINE_UP });
  const badThreads = checkThreads(threads, fuses, (L.clocks ?? []).map((c) => c.id), { ledges, tempo: !!L.tempo });
  if (badThreads.length) throw new Error(`direct level ${config.id}: ${badThreads.join('; ')}`);
  // (every writer of a footfall beat the level lays goes into this list: one writer a beat, footBeat.ts)
  // (the giants of one creature share a beat's name, a stretch each, all written by the one gait piece: ONE writer a name, 'gait'. A
  //  giant and a script on one name are two writers and are refused; two giants on one name whose stretches overlap are refused by
  //  gaitsFaults, one creature walking one stretch at a time)
  const writers = [...walkers.map((w, i) => ({ beat: w.beat, by: `walker ${i + 1}` })), ...[...new Set(gaits.map((g) => g.beat))].map((beat) => ({ beat, by: 'gait' }))];
  const badLines = [...frogLines.flatMap(checkFrogLine), ...walkers.flatMap(checkBeatScript), ...gaits.flatMap(checkGait), ...gaitsFaults(gaits), ...walkOffFaults(gaits, L.exit.x), ...seatFaults(gaits, frogLines), ...beatWriterFaults(writers)];
  if (badLines.length) throw new Error(`direct level ${config.id}: ${badLines.join('; ')}`);
  // (the stage bar last, once every floor and vine is laid: lianas fitted and locked, every clock held to the bar, each row's check)
  if (L.tempo && !setting) throw new Error(`direct level ${config.id}: a layout with a tempo is laid for a setting (its bar is Easy's or Normal's): none given`);
  const easy = setting === 'easy';
  const barred = L.tempo || lianas.length || pods.length || caps.length || ledges.length ? layBar({ platforms, vines, clocks: L.clocks }, L.tempo, easy, { lianas, pods, caps, ledges }) : [];
  if (barred.length) throw new Error(`direct level ${config.id}: ${barred.join('; ')}`);
  const badBack = backdropFaults(backdrops, platforms, { width: L.width, height: L.height });
  if (badBack.length) throw new Error(`direct level ${config.id}: ${badBack.join('; ')}`);
  // (the builder's phrase check, ENG-34E: every note on its beat from its ledge, and no hazard he can fail by design in a phrase's reach)
  const phrased = phraseFaults({ platforms, vines, ropes, threads, safeWater, width: L.width }, checked, L.tempo, easy);
  if (phrased.length) throw new Error(`direct level ${config.id}: ${phrased.join('; ')}`);
  // (a lantern is a glow hollow: in a dark stretch it is a light of its own, its ring under the post's reach, so it never lights him for
  //  a hunter that keeps out of its reach, hush.ts)
  for (const l of lanterns) {
    const z = zones.find((q) => q.kind === 'dark' && l.x >= q.x0 && l.x <= q.x1);
    if (z) z.lights!.push({ x: l.x, y: l.y - HUSH.lantern.h * 0.6, r: HUSH.lantern.glow } as NonNullable<Zone['lights']>[number]);
  }
  // (Dot's light: no blind jump, lampCheck.ts; both settings' lamps, the smaller on its own setting)
  const blind = lampFaults({ lamp, platforms, zones, enemies, width: L.width }, easy);
  if (blind.length) throw new Error(`direct level ${config.id}: ${blind.join('; ')}`);
  const border: Border | undefined = L.border ? { x: L.border.x, dir: L.border.dir ?? 1 } : undefined;
  const hushed = hushFaults({ lanterns, leaves, curtains, border }, platforms, L.width);
  if (hushed.length) throw new Error(`direct level ${config.id}: ${hushed.join('; ')}`);
  const lures = lanterns.map(lanternPost);
  const kit = pebbleKit(pebbleRows, platforms, config.id);
  const proto = {
    hints: hints.sort((a, b) => a.x - b.x), covers: [], beats: L.beats.map((b) => [b.x0, b.x1, b.name] as [number, number, string]),
    ...(kinds.size || lures.length ? { cast: { kinds: [...kinds], traps: [], ...(lures.length ? { lures } : {}), ...(tangle.size ? { tangle: [...tangle] } : {}) } } : {}), ...(bushes.length ? { bushes } : {}), ownPetals: true,
  };
  return {
    config: { ...config, levelWidth: L.width, levelHeight: L.height }, trees: [], platforms, vines, ropes, enemies, boss: null, collectibles,
    spawnX: L.spawn.x, spawnY: L.spawn.floor, exitTotemX: L.exit.x, exitTotemY: L.exit.floor, checkpoints: checkpoints.sort((a, b) => a.x - b.x),
    ...(zones.length ? { zones } : {}), ...(lamp.length ? { lamp } : {}), ...(gaits.length ? { gaits } : {}), ...(L.waterY !== undefined ? { waterY: L.waterY } : {}), ...(safeWater.length ? { safeWater } : {}),
    ...(L.clocks?.length ? { clocks: L.clocks } : {}), ...(threads.length ? { threads } : {}), ...(fuses.length ? { fuses } : {}), ...(eyes.length ? { eyes } : {}), ...(frogLines.length ? { frogLines } : {}), ...(walkers.length ? { walkers } : {}),
    ...(L.tempo ? { tempo: L.tempo } : {}), ...(pods.length ? { pods } : {}), ...(ledges.length ? { ledges } : {}), ...(backdrops.length ? { backdrops } : {}),
    ...(lanterns.length || leaves.length || border ? { hush: { lanterns, leaves, ...(border ? { border } : {}) } } : {}),
    ...(kit ? { kit } : {}),
    direct: true, proto,
  } as GeneratedStage;
}

/** how far either side of its pile a pebble can be picked up again (px): past a forward throw from the pile's edge (THROW.fwd ~290 px) */
export const PEBBLE_REACH = 520;

/** the pebble rows as the kit's rooms (one a pile: a source and its pebbles, the floor its ground), or none; a bad row throws */
function pebbleKit(rows: ReadonlyArray<Spot & { n?: number; say?: string; beat: string }>, platforms: readonly Platform[], id: string): KitExtras | null {
  if (!rows.length) return null;
  const rooms: RoomSpec[] = rows.map((q, i) => {
    const fl = platforms.find((p) => p.x <= q.x && p.x + p.width >= q.x && Math.abs(p.y - q.floor) < 1);
    const n = q.n ?? 1;
    const bad = [!fl && `x ${q.x} is on no floor at y ${q.floor}`, !(Number.isInteger(n) && n >= 1 && n <= 3) && `n ${n} (1..3)`].filter(Boolean);
    if (bad.length) throw new Error(`direct level ${id}: pebbles in beat '${q.beat}': ${bad.join('; ')}`);
    const f = fl!;
    const at = (x: number): Anchor => ({ on: f.id, at: Math.max(0, Math.min(1, (x - f.x) / f.width)) });
    return {
      id: `pebbles-${i + 1}`, left: at(q.x - PEBBLE_REACH), right: at(q.x + PEBBLE_REACH), above: 420, below: 40,
      pieces: [
        { kind: 'source', id: 'pile', variant: 'pebble', at: at(q.x), look: 'pile' },
        ...Array.from({ length: n }, (_, k) => ({ kind: 'item' as const, id: `pebble${k + 1}`, variant: 'pebble' as const, source: 'pile' })),
      ],
      exit: 'pile', beyond: at(q.x), ground: [f.id],
      ...(q.say ? { tips: { hold: q.say } } : {}),
    };
  });
  return { rooms };
}
