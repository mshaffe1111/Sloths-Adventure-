import { RISE, riseYs, type RiseRow } from './riseHeat.ts'; // (9-2)
import type { MothRow } from './moth.ts';
import { mothRides } from './mothReach.ts';
import { boughY } from './nightTree.ts';
import type { NightTreeLaid } from './pieces/nightTreePiece.ts';
import { DREAM, type DreamRow } from './dream.ts';
import type { BehindRow } from './behindHim.ts';
import type { HomeRow } from './homeFlowers.ts';
import type { SunLaid } from './pieces/sunPiece.ts';
import { SUN } from './sunLeaves.ts';
import './headlessDom.ts'; // (a page: the stages asked are the ones played, 4-D and 5-M among them)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { generateAllLevels } from './worldsData.ts';
import { DOT_STAGE_ID, MEECA_STAGE_ID } from './extraStages.ts';
import { lessKnown } from './knownFindsHarness.ts';
import { generateStage, listedRoll } from './stageGenerator.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { RINGS_TOY, ringsToyLayout } from './direct/ringsHarness.ts';
import { SWIM_TOYS } from './direct/swimHarness.ts';
import { LOW_TOY, lowToyLayout } from './direct/tideHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { W5_ROWS, w5Faults } from './w5OwnRowsHarness.ts';
import { DARK_PROP } from './gen2/dark.ts';
import { isGen2Stage } from './gen2/game.ts';
import { crestsOf, type SwoopRow } from './swoop.ts';
import type { TroopRow } from './troop.ts';
import { validateStage } from './levelCheck.ts';
import { CHAIR } from './chairWall.ts';
import { HALL, wide, type HallLaid } from './hall.ts';
import { HEAD } from './headRoll.ts';
import {
  zoneState, idleTime, windPush, zoneEffect, columnHit, isDamaging, sporeRecipes, windRecipes, zoneRecipes, pieceWidth, ZONE_RAMP, zoneDrag, tideCrossTime,
  tideRecipes, ruinRecipes, darkRecipes, webRecipes, crumbleTime, isStatic, WEB_SPEED, TIDE_SPEED, CRUMBLE_RUN_MAX, type Zone,
} from './zones.ts';

/** the two that are not Pokey's to walk: Dot's flight has no floor and Meeca's walk ends at a tree, so each is held to its own bar, on every roll, in its own test
 *  (dotFlightStage.test.ts, meecaStage.test.ts) */
const own = (l: { id: string }): boolean => l.id === DOT_STAGE_ID || l.id === MEECA_STAGE_ID;
const levels = generateAllLevels().filter((l) => !own(l));
const mk = (over: Partial<Zone> = {}): Zone => ({
  kind: 'wind', x0: 1000, x1: 1400, top: 300, bottom: 600, baseY: 560, dir: 1, period: 6, warn: 1, active: 2, offset: 0, force: 120, ...over,
});

test('a zone cycles idle, warn, active, then starts over', () => {
  const z = mk();
  assert.equal(idleTime(z), 3);
  assert.equal(zoneState(z, 0).phase, 'idle');
  assert.equal(zoneState(z, 2.99).phase, 'idle');
  assert.equal(zoneState(z, 3.2).phase, 'warn');
  assert.equal(zoneState(z, 4.5).phase, 'active');
  assert.equal(zoneState(z, 6.01).phase, 'idle');
  assert.equal(zoneState(z, 4.5 + 600).phase, 'active', 'the rhythm never drifts');
});

test('the effect ramps in and out so it never snaps on', () => {
  const z = mk();
  assert.equal(zoneState(z, 3.5).strength, 0, 'no effect during the warning');
  const s0 = zoneState(z, 4.0).strength;
  assert.ok(s0 < 0.05, 'starts at nothing');
  assert.ok(zoneState(z, 4.0 + ZONE_RAMP).strength > 0.99);
  assert.ok(zoneState(z, 4.0 + 2 - 0.01).strength < 0.05, 'fades before it ends');
  assert.equal(zoneState(z, 5.0).strength, 1);
});

test('the offset staggers neighbours', () => {
  const a = mk({ offset: 0 });
  const b = mk({ offset: 2.2 });
  assert.notEqual(zoneState(a, 1).phase, zoneState(b, 1).phase);
});

test('wind pushes by direction and force, less on the ground, and only inside the lane', () => {
  const r = mk({ dir: 1 });
  const l = mk({ dir: -1 });
  const t = 5.0; // fully active
  assert.equal(windPush([r], 1200, 400, t, false), 120);
  assert.equal(windPush([l], 1200, 400, t, false), -120);
  assert.ok(Math.abs(windPush([r], 1200, 400, t, true)) < 120 * 0.5);
  assert.equal(windPush([r], 900, 400, t, false), 0, 'outside the lane');
  assert.equal(windPush([r], 1200, 100, t, false), 0, 'above the lane');
  assert.equal(windPush([r], 1200, 400, 0.5, false), 0, 'idle');
  assert.equal(zoneEffect([r], 'spore', 1200, 400, t).strength, 0, 'wind is not a cloud');
});

test('stages teach in order: first a harmless zone on open ground, then gaps, then more of them', () => {
  for (const world of [3, 4, 9, 10]) {
    const first = zoneRecipes(world, 1);
    assert.equal(first.length, 1);
    assert.equal(first[0].shape, world >= 9 ? 'columns' : 'meadow', 'the first one has nothing to fall into');
    if (world >= 9) assert.equal(first[0].count, 1, 'a single vent or rod to watch first');
    if (world === 4) assert.equal(first[0].dir, 1, 'and the first gust helps');
    assert.ok(zoneRecipes(world, 9).length >= 3);
    for (let m = 1; m <= 9; m++) for (const p of zoneRecipes(world, m)) {
      assert.ok(p.period - p.warn - p.active >= 2, `world ${world} stage ${m}: quiet spell of at least 2s`);
      assert.ok(p.warn >= 0.9);
      assert.ok(pieceWidth(p) > 0);
    }
  }
  assert.ok(sporeRecipes(2).some((p) => p.shape === 'gap'));
  assert.ok(sporeRecipes(5).some((p) => p.shape === 'stones'));
  assert.ok(windRecipes(4).some((p) => p.dir === -1), 'headwinds arrive by stage 4');
});

/** a built-directly level's zone rows (direct/lay.ts Beat): the row, and the kind of zone lay.ts lays from it. A level declares the kinds
 *  its own beats lay, nothing else (ENG-CAM39 job 11c, 12-14: the reader counted only `dark`, so 3-9's spore puffs, beat 4's own data,
 *  read as undeclared). The test under this one holds this list to lay.ts itself, so a new zone row cannot be missed here */
const DIRECT_ZONE_ROWS: Readonly<Record<string, string>> = { gusts: 'wind', spores: 'spore', dark: 'dark', nights: 'dark' };
/** a built-directly level's beat rows that lay its world's own thing as a PIECE, not a zone (the lead's ruling 12-21, REL-49): a spray
 *  lift is World 4's warm air, its wind (direct/lay.ts:1136 "a spray is World 4's warm air": the engine's and the level check's updrafts,
 *  as 4-7 lays it). The row, and the world's kind it stands for. A level declares these kinds too; the pieces it laid are counted from
 *  the BUILT stage (the stage's own list of the same name, as generateStage returns it), never from the data. Not zones: the lay.ts
 *  test above holds DIRECT_ZONE_ROWS alone */
const DIRECT_PIECE_ROWS: Readonly<Record<string, string>> = { sprays: 'wind', tides: 'tide' };
/** World 6's own things on a hand-made level (the lead's ruling, 12-23, on Matt's "I'll let you decide things like this"): the tide, or the open gray water. What a
 *  beat's rows declare of them; and the same as BUILT, each water over its whole width, from a leap over its top down to its bed */
const waterKinds = (b: { water?: ReadonlyArray<{ kind: string }>; tides?: readonly unknown[] }): string[] => [...(b.tides?.length ? ['tide'] : []), ...(b.water?.some((w) => w.kind === 'gray') ? ['gray'] : [])];
const waterLaid = (s: ReturnType<typeof generateStage>) => (s.openWater ?? []).flatMap((w, i) => {
  const kind = s.tides?.some((t) => t.water === i) ? 'tide' : w.kind === 'gray' ? 'gray' : '';
  return kind ? [{ kind, x0: w.x0, x1: w.x1, top: w.y - 260, bottom: w.bed }] : [];
});
/**
 * World 7's own things on a hand-made level (12-24; the lead's order, on the rule of 12-21 and World 6's of 12-23). The old generator's one kind, a crumbling tile, is here the CRACKED STONE that
 * holds him a second and goes (crackTile.ts); and its world is stone that wakes and answers him: the wall of CHAIRS that comes out in the order he pressed it, the rolling HEAD he rides, the stones
 * that SLEEP till he leans on them, the HANDS that carry him in the golem's halls. Each as BUILT, over the floor he meets it on: a tile, a wall's foot, a head's own floors, a room from its door to its wall, a hall.
 * Named one by one: a new kind counts once somebody puts it here. (Asked are the levels he walks through: 7-1, 7-3 to 7-7, 7-9. An ascent and the golem's room are not.)
 */
const STONE_ROWS: Readonly<Record<string, string>> = { cracks: 'crumble', chairWalls: 'chairs', heads: 'head', rollers: 'sleepers', golemHalls: 'hands' };
type StoneStage = { platforms: ReadonlyArray<{ id: number; x: number; y: number; width: number }>; cracks?: ReadonlyArray<{ tile: number }>; chairWalls?: ReadonlyArray<{ row: { x: number; floor: number } }>; heads?: ReadonlyArray<{ path: ReadonlyArray<{ x: number; y: number }> }>;
  rollers?: ReadonlyArray<{ edges?: { bounds: readonly [number, number]; base: number } }>; golemHalls?: ReadonlyArray<HallLaid> };
const stoneLaid = (s: StoneStage): Array<{ kind: string; x0: number; x1: number; top: number; bottom: number }> => [
  ...(s.cracks ?? []).flatMap((c) => { const p = s.platforms.find((q) => q.id === c.tile); return p ? [{ kind: 'crumble', x0: p.x, x1: p.x + p.width, top: p.y, bottom: p.y }] : []; }),
  ...(s.chairWalls ?? []).map(({ row: r }) => ({ kind: 'chairs', x0: r.x, x1: r.x + CHAIR.cols * CHAIR.col, top: r.floor, bottom: r.floor })),
  ...(s.heads ?? []).flatMap((h) => h.path.map((f) => ({ kind: 'head', x0: f.x - HEAD.r, x1: f.x + HEAD.r, top: f.y, bottom: f.y }))),
  ...(s.rollers ?? []).flatMap((l) => (l.edges ? [{ kind: 'sleepers', x0: l.edges.bounds[0], x1: l.edges.bounds[1], top: l.edges.base, bottom: l.edges.base }] : [])),
  ...(s.golemHalls ?? []).map((h) => ({ kind: 'hands', x0: h.x, x1: h.x + wide(h), top: h.y, bottom: h.y + (h.floors - 1) * HALL.floor })),
];
/**
 * WORLD 8's NIGHT, for a level laid by hand: each of the nine is one thing nobody else has, and that is its world's own (the dark of the old generator it has none of). Its row on the level (direct/lay.ts
 * DirectLayout or Beat, and the built stage under the same name), its kind, and where it is: a level counts by it only where he can come to it. Each builder puts their own line here
 */
type Place = { x0: number; x1: number; top: number; bottom: number };
const NIGHT_ROWS: Readonly<Record<string, { kind: string; /** the row's name in the layout, where it is another */ laid?: string; at(row: never): Place[] }>> = {
  woodVoice: { kind: 'great moths', at: (r: { moths: ReadonlyArray<{ x: number; floor: number }> }) => r.moths.map((m) => ({ x0: m.x - 90, x1: m.x + 90, top: m.floor, bottom: m.floor })) }, // (8-9: where each of them sleeps, across his way or theirs)
  sun: { kind: 'sun leaves', at: (r: SunLaid) => r.row.leaves.map((l) => { const w = l.w ?? SUN.wide; return { x0: l.x - w / 2, x1: l.x + w / 2, top: l.y, bottom: l.y }; }) }, // (8-1: the great leaves that are a floor only while the sun is on them)
  dream: { kind: 'dream flowers', laid: 'dreams', at: (r: DreamRow) => r.blooms.map((q) => ({ x0: q.x - DREAM.near, x1: q.x + DREAM.near, top: q.y, bottom: q.y + DREAM.arm + DREAM.above })) }, // (8-2: the flowers he falls asleep on and wakes at: over a bough he hops up from)
  homeFlowers: { kind: 'home flowers', at: (r: readonly HomeRow[]) => r.flatMap((q) => q.flowers.map((f) => ({ x0: f.x - 40, x1: f.x + 40, top: f.floor, bottom: f.floor }))) }, // (8-4: the flowers whose light brings him home)
  sleepwalk: { kind: 'sleepwalkers', at: (r: { gaps: ReadonlyArray<{ x0: number; x1: number; y: number }> }) => r.gaps.map((g) => ({ x0: g.x0, x1: g.x1, top: g.y, bottom: g.y })) }, // (8-7: the gaps he bridges)
  nightTree: { kind: 'night tree', at: (r: NightTreeLaid) => { const out: Place[] = []; for (let t: NightTreeLaid | undefined = r; t; t = t.next) if (t.row.beasts.length) for (const b of t.row.boughs) { const y = boughY(t.row, b.up); out.push({ x0: t.row.x + b.x0, x1: t.row.x + b.x1, top: y, bottom: y }); } return out; } }, // (8-8: the boughs its animals stroll on, tree after tree)
  troop: { kind: 'catch', at: (r: TroopRow) => { const m = r.monkeys; return [{ x0: Math.min(...m.map((q) => q.x)), x1: Math.max(...m.map((q) => q.x)), top: Math.min(...m.map((q) => q.y)) - 260, bottom: Math.max(...m.map((q) => q.y)) + 700 }]; } }, // (8-3: from the first pair of hands to the last)
  // (8-6: over all the air between its first crown and its last bed, a storey over the one to under the other. He crosses it in the air, so it counts where he comes to the ground on both sides of it, and the level check comes to the far side only by flying it: swoopView.ts; ENG-SWIM)
  swoop: { kind: 'flight', at: (r: SwoopRow) => { const c = crestsOf(r), a = c[0], b = c[c.length - 1]; return a && b ? [{ x0: a.x + a.flat[1], x1: b.x - b.flat[0], top: Math.min(a.y, b.y) - 260, bottom: Math.max(a.y, b.y) + 260 }] : []; } },
  // (8-5: from where he takes her feet to where she lets him down, ride after ride, as the level check goes: mothReach.ts; ENG-W5F)
  moths: { kind: 'moth rides', at: (r: readonly MothRow[]) => mothRides(r).map((q) => ({ x0: Math.min(q.from.x, q.to.x), x1: Math.max(q.from.x, q.to.x), top: Math.min(q.from.y, q.to.y), bottom: Math.max(q.from.y, q.to.y) })) },
};
/** World 9's own, by its row in the BUILT stage (the lead's ruling, 12-28): 9-1's hot ground, 9-2's rising heat, 9-3's burning branches, 9-4's lamp road, 9-5's flipping steps, 9-7's bent trees, 9-8's own: somebody follows him, from knot to knot, 9-9's hot floors. Each level laid by hand after them adds its own here */
const FIRE_ROWS: typeof NIGHT_ROWS = {
  hotGround: { kind: 'hot ground', laid: 'hot', at: (r: ReadonlyArray<{ x0: number; x1: number; y: number }>) => r.map((q) => ({ x0: q.x0, x1: q.x1, top: q.y, bottom: q.y })) },
  rises: { kind: 'rising heat', at: (r: ReadonlyArray<{ row: RiseRow }>) => r.flatMap(({ row }) => { const ys = riseYs(row); return row.floors.flatMap((q, i) => (/[^p]/.test(q.cells) ? [{ x0: row.x, x1: row.x + q.cells.length * RISE.w, top: ys[i + 1], bottom: ys[i] }] : [])); }) }, // (9-2: every storey whose roof he can break)
  // (9-3: the branches a tap flips him on, and he comes up on each)
  clawRoots: { kind: 'burning branch', at: (r: ReadonlyArray<{ x0: number; x1: number; y: number; tap?: unknown }>) => r.filter((q) => q.tap).map((q) => ({ x0: q.x0, x1: q.x1, top: q.y, bottom: q.y })) },
  lampRoad: { kind: 'lamp road', at: (r: { stands: ReadonlyArray<{ x0: number; edge: number; floor: number }> }) => r.stands.map((q) => ({ x0: q.x0, x1: q.edge, top: q.floor, bottom: q.floor })) },
  // (9-5: every plate of its roads; a wall is reached only by them)
  flips: { kind: 'flipping steps', at: (r: ReadonlyArray<{ road?: { plates: ReadonlyArray<{ x: number; y: number }> } }>) => r.flatMap((q) => (q.road?.plates ?? []).map((p) => ({ x0: p.x - 47, x1: p.x + 47, top: p.y, bottom: p.y }))) },
  coat: { kind: 'hot sleepers', at: (r: { hunters: ReadonlyArray<{ x: number; y: number }> }) => r.hunters.map((q) => ({ x0: q.x - 50, x1: q.x + 50, top: q.y, bottom: q.y })) },
  // (9-7: every tree that throws him, where it stands)
  bentTrees: { kind: 'bent trees', at: (r: ReadonlyArray<{ x: number; floor: number }>) => r.map((q) => ({ x0: q.x - 30, x1: q.x + 30, top: q.floor, bottom: q.floor })) },
  // (9-8: at every knot the thread is tied to him, and there what follows him sets out; only where there is a lantern for it to light)
  behind: { kind: 'who follows him', at: ({ row }: { row: BehindRow }) => (row.lanterns.length ? row.knots.map((q) => ({ x0: q.x - 30, x1: q.x + 30, top: q.floor, bottom: q.floor })) : []) },
  // (9-9: the floors only the sock gets him over, ENG-W6MUD)
  hoards: { kind: 'hot floor', at: (r: ReadonlyArray<{ row: { hot?: { x0: number; x1: number; floor: number } } }>) => r.flatMap(({ row }) => (row.hot ? [{ x0: row.hot.x0, x1: row.hot.x1, top: row.hot.floor, bottom: row.hot.floor }] : [])) },
};
const nightLaid = (s: object, rows = NIGHT_ROWS): Array<Place & { kind: string }> => Object.entries(rows).flatMap(([row, q]) => { const v = (s as Record<string, unknown>)[row]; return v ? q.at(v as never).map((k) => ({ ...k, kind: q.kind })) : []; });
/** the pieces of `kind` (DIRECT_PIECE_ROWS) in the BUILT stage, by its list of the row's name */
const builtPieces = (s: object, kind?: string): number =>
  Object.entries(DIRECT_PIECE_ROWS).reduce((n, [row, k]) => n + (kind === undefined || k === kind ? ((s as Record<string, unknown[] | undefined>)[row]?.length ?? 0) : 0), 0);
/** a hand-made level's zones and pieces, every kind, as BUILT and REACHABLE: each kept only where a platform the
 *  level check reaches (validateStage's reachableIds) lies across its span between its top and its foot, or, for one laid over a gap
 *  (4-4's gusts), where the nearest reachable platforms on both sides of it stand inside that band (he crosses it in the air); 20 px
 *  either way */
function handLaid(s: ReturnType<typeof generateStage>, reachableIds = validateStage(s).reachableIds): Array<{ kind: string; x0: number; x1: number }> {
  const reach = new Set(reachableIds);
  const plats = s.platforms.filter((p) => reach.has(p.id));
  type Span = { x0: number; x1: number; top: number; bottom: number };
  const inBand = (q: Span, p: { y: number } | undefined) => !!p && p.y >= q.top - 20 && p.y <= q.bottom + 20;
  const on = (q: Span) => plats.some((p) => p.x < q.x1 && p.x + p.width > q.x0 && inBand(q, p)) || (
    inBand(q, plats.filter((p) => p.x + p.width <= q.x0 + 1).sort((a, b) => b.x + b.width - (a.x + a.width))[0]) &&
    inBand(q, plats.filter((p) => p.x >= q.x1 - 1).sort((a, b) => a.x - b.x)[0]));
  const zones = (s.zones ?? []).filter((z) => on(z)).map((z) => ({ kind: z.kind, x0: z.x0, x1: z.x1 }));
  const pieces = Object.entries(DIRECT_PIECE_ROWS).flatMap(([row, kind]) =>
    ((s as unknown as Record<string, Span[] | undefined>)[row] ?? []).filter(on).map((q) => ({ kind, x0: q.x0, x1: q.x1 })));
  const stones = s.config.worldIndex === 7 ? stoneLaid(s as unknown as StoneStage).filter(on).map(({ kind, x0, x1 }) => ({ kind, x0, x1 })) : [];
  const nights = s.config.worldIndex >= 8 && s.config.worldIndex <= 9 ? nightLaid(s, s.config.worldIndex === 9 ? FIRE_ROWS : NIGHT_ROWS).filter(on).map(({ kind, x0, x1 }) => ({ kind, x0, x1 })) : [];
  return [...zones, ...pieces, ...stones, ...nights, ...waterLaid(s).filter(on).map((q) => ({ kind: q.kind, x0: q.x0, x1: q.x1 }))];
}

test("the direct levels' zone rows are every zone lay.ts lays, by row", () => {
  const src = readFileSync(new URL('./direct/lay.ts', import.meta.url), 'utf8');
  // (each `for (const x of b.<row> ?? [])` loop whose body pushes a zone, before the next such loop: of `kind: '<kind>'` written in the
  //  push, or, where the zone is built first and pushed by name (4-2's gusts: `const z = { kind: 'wind' as const, ... }; zones.push(z)`),
  //  of the `kind: '<kind>' as const` the body builds)
  const laid: Record<string, string> = {};
  const loops = [...src.matchAll(/for \(const \w+ of b\.(\w+) \?\? \[\]\)/g)];
  loops.forEach((m, i) => {
    const body = src.slice(m.index!, loops[i + 1]?.index ?? src.length);
    if (!/zones\.push\(/.test(body)) return;
    const z = /zones\.push\(\{\s*kind: '(\w+)'/.exec(body) ?? /kind: '(\w+)' as const/.exec(body);
    if (z) laid[m[1]] = z[1];
  });
  assert.equal(Object.keys(laid).length, (src.match(/zones\.push\(/g) ?? []).length, 'every zones.push in lay.ts is inside a beat row loop');
  assert.deepEqual(laid, DIRECT_ZONE_ROWS);
});

/** each world's own kind of zone (the old generator lays this one kind a world) */
const WORLD_KIND: Record<number, string> = { 3: 'spore', 4: 'wind', 5: 'web', 6: 'tide', 7: 'crumble', 8: 'dark', 9: 'geyser', 10: 'bolt' };
/** the kinds that count as a world's own thing for a HAND-MADE level (the lead's ruling B, 12-21): World 3's grotto is the dark or its
 *  spores (its hand-made 3-2..3-8 lay the dark, 3-9 spores and the dark); World 4's is wind, a gust zone or a spray lift (direct/lay.ts:1136,
 *  "a spray is World 4's warm air"). A kind not in its world's set does not count (a World 4 level laying only the dark lays none of its
 *  world's thing). World 5's own rows are asked one by one (w5OwnRowsHarness.ts). World 6's
 *  are its waters (waterKinds), World 7's its stone (STONE_ROWS), World 8's its nights (NIGHT_ROWS) or the dark. Worlds 9 and 10 have no hand-made level asked here yet: their old generator's kind (WORLD_KIND) until one is ruled */
const HAND_KINDS: Readonly<Record<number, readonly string[]>> = { 3: ['dark', 'spore'], 4: ['wind'], 6: ['tide', 'gray'], 7: Object.values(STONE_ROWS), 8: ['dark', ...Object.values(NIGHT_ROWS).map((q) => q.kind)], 9: ['geyser', ...Object.values(FIRE_ROWS).map((q) => q.kind)], 10: ['bolt'] };

test('every ordinary World 3 to 10 stage has its zones, and Worlds 1 and 2 have none', () => {
  const ownKind: string[] = [];
  for (const l of levels) {
    const s = generateStage(l);
    const want = l.worldIndex >= 3 && !['ascent', 'boss_lair'].includes(l.objectiveType) && !l.secret;
    // (a DIRECT level, direct/registry.ts, is judged by its own data WHATEVER its row type: its zones are exactly the ones its beats lay,
    //  one an entry of each zone row (DIRECT_ZONE_ROWS; layout 0, as directStage builds it). A direct ascent that lays a gust lane (4-5)
    //  keeps it; a zone its data does not lay, or one missing, is a fault. DIRECT-45's fault 3, the lead 12-17: it was judged by its TYPE,
    //  an ascent must have none. The procedural stages keep the type rule below, unchanged)
    if (DIRECT_LEVELS[l.id] && !l.secret) {
      const beats = DIRECT_LEVELS[l.id].layouts[0].normal.beats as unknown as Array<Record<string, unknown[] | undefined>>;
      const laid = beats.flatMap((b) => Object.entries(DIRECT_ZONE_ROWS).flatMap(([row, kind]) => (b[row] ?? []).map(() => kind))).sort();
      assert.deepEqual((s.zones ?? []).map((z) => z.kind).sort(), laid, `${l.id}: its zones are exactly the ones its own data lays`);
      if (!want) continue;
    }
    // (a gen2 stage carries its world's own pieces, not the old generator's zones: World 5's proto.w5, as the hand-built 5-1..5-5 do;
    // World 6's proto.gen2.w6, with its tide flats and dark roots among the stage's zones; World 7's proto.gen2.w7, its crumbling tiles'
    // zones only)
    if (want && isGen2Stage(l)) {
      const p = (s as { proto?: { w5?: unknown; gen2?: Record<string, unknown> } }).proto;
      if (l.worldIndex === 5) assert.ok(p?.w5, `${l.id}: World 5's pieces`);
      else assert.ok(p?.gen2?.[`w${l.worldIndex}`], `${l.id}: World ${l.worldIndex}'s pieces`);
      if (l.worldIndex === 7) assert.ok((s.zones ?? []).every((z) => z.kind === 'crumble'), `${l.id}: only crumbling tiles' zones`);
      // (World 8 is dark: every stage holds its dark stretches among its zones)
      if (l.worldIndex === 8) assert.ok((s.zones ?? []).some((z) => z.kind === 'dark'), `${l.id}: the dark`);
      continue;
    }
    // (ENG-REDS 12-04: the rule under this one, 'every zone is its world's kind', is the OLD GENERATOR's (its recipes lay one kind a
    //  world). A stage rolled from its world's kit off its proven list (stageGenerator.ts listedRoll: 3-1 since 771cfa5ca) and a level
    //  built directly (direct/registry.ts: 3-2) lay the zones their own data names, so each is held to ITS data: as many zones as the
    //  world's recipe asks at the least, every one of a kind its kit's sections or its layout's beats declare, and none of any other)
    if (want && (listedRoll(l) || DIRECT_LEVELS[l.id])) {
      const declared = new Set<string>();
      const row = listedRoll(l);
      if (row) for (const t of row.kit().manifest.sections) {
        for (const z of t.zones ?? []) declared.add(z.kind);
        if ((t.sockets ?? []).some((k) => (k.allow ?? []).includes(DARK_PROP.darkFrom))) declared.add('dark');
      } else for (const lay of DIRECT_LEVELS[l.id].layouts) for (const d of ['normal', 'easy'] as const) for (const b of lay[d].beats) for (const [row, kind] of [...Object.entries(DIRECT_ZONE_ROWS), ...Object.entries(DIRECT_PIECE_ROWS), ...(l.worldIndex === 5 ? Object.entries(W5_ROWS).map(([r, q]): [string, string] => [r, q.kind]) : [])]) if ((b as unknown as Record<string, unknown[] | undefined>)[row]?.length) declared.add(kind);
      // (a GENERATED level (a listed roll off its world's kit) keeps the generator's own count: as many zones as its world's recipe asks.
      //  A HAND-MADE level (the registry's own mark: direct/registry.ts DIRECT_LEVELS) is asked a different question, the lead's ruling B
      //  of 12-21 (Matt, 5:48 PM ET: "Hey, I'll let you decide things like this."): a hand-made level is designed beat by beat, and the
      //  generator's count is how the generator spreads its own pieces, never a design rule (STAGE-RULES: variety comes from more pieces,
      //  never from a count). So, on BOTH settings, it lays at least one zone or piece of its world's kinds (HAND_KINDS), BUILT and
      //  REACHABLE (handLaid); one that lays none, or declares one and builds none, is red here, never passed as "whatever it declares")
      if (!row) for (const d of ['normal', 'easy'] as const) {
        if (l.worldIndex === 5) {
          assert.deepEqual(w5Faults(`${l.id} (${d})`, DIRECT_LEVELS[l.id].layouts[0][d].beats, d === 'normal' ? s : generateStage(l, 'easy')), []);
          continue;
        }
        const kinds = HAND_KINDS[l.worldIndex];
        const got = handLaid(d === 'normal' ? s : generateStage(l, 'easy')).filter((q) => kinds.includes(q.kind));
        assert.ok(got.length >= 1, `${l.id} (${d}): hand-made, lays none of World ${l.worldIndex}'s kinds (${kinds.join(', ')}) built and reachable`);
      }
      if (!row) for (const lay of DIRECT_LEVELS[l.id].layouts) for (const b of lay.normal.beats) for (const k of waterKinds(b)) declared.add(k);
      if (!row && l.worldIndex === 7) for (const lay of DIRECT_LEVELS[l.id].layouts) for (const b of lay.normal.beats) for (const [r, k] of Object.entries(STONE_ROWS)) if ((b as unknown as Record<string, unknown[] | undefined>)[r]?.length) declared.add(k);
      if (!row && l.worldIndex >= 8) for (const lay of DIRECT_LEVELS[l.id].layouts) for (const from of [lay.normal, ...lay.normal.beats]) for (const [r, q] of Object.entries(l.worldIndex === 9 ? FIRE_ROWS : NIGHT_ROWS)) if ((from as unknown as Record<string, unknown>)[q.laid ?? r]) declared.add(q.kind);
      assert.ok(declared.size > 0, `${l.id}: its ${row ? 'kit' : 'layout'} declares no zone`);
      if (row) assert.ok((s.zones?.length ?? 0) >= zoneRecipes(l.worldIndex, l.miniIndex).length, `${l.id} is missing its zones`);
      const other = (s.zones ?? []).filter((z) => !declared.has(z.kind)).map((z) => z.kind);
      assert.deepEqual(other, [], `${l.id}: a zone of a kind its ${row ? 'kit' : 'layout'} does not declare (${[...declared].join(', ')})`);
      // (the lead's ruling 12-04: where its own data declares the WORLD'S kind, the world's hazard is in the stage: one such zone at the
      //  least is laid, so a kit whose spore sections are starved by the pick fails here by name)
      if (declared.has(WORLD_KIND[l.worldIndex])) {
        const own = (s.zones ?? []).filter((z) => z.kind === WORLD_KIND[l.worldIndex]).length;
        const ownPieces = row ? 0 : builtPieces(s, WORLD_KIND[l.worldIndex]) + (l.worldIndex === 7 ? stoneLaid(s as unknown as StoneStage).filter((q) => q.kind === WORLD_KIND[7]).length : 0);
        ownKind.push(`${l.id} ${WORLD_KIND[l.worldIndex]} ${own}${ownPieces ? ` + ${ownPieces} pieces` : ''}`);
        assert.ok(own + ownPieces >= 1, `${l.id}: its ${row ? 'kit' : 'layout'} declares World ${l.worldIndex}'s own zone ('${WORLD_KIND[l.worldIndex]}') and none is laid`);
      }
      continue;
    }
    if (want) {
      assert.ok((s.zones?.length ?? 0) >= zoneRecipes(l.worldIndex, l.miniIndex).length, `${l.id} is missing its zones`);
      const kind = WORLD_KIND[l.worldIndex];
      assert.ok(s.zones!.every((z) => z.kind === kind), `${l.id}: wrong kind of zone for its world`);
    } else {
      assert.equal(s.zones?.length ?? 0, 0, `${l.id} should have no zones`);
    }
  }
  console.log(`ZONES counts: ${ownKind.length} listed or direct stage(s) whose own data declares the world's kind, each with 1+ laid: ${ownKind.join('; ') || 'none'}`);
});

test("World 7's stone counts where he can come to it, and nothing else does: each level by its own kind; that taken out, or lifted out of his reach, it has none", () => {
  const OWN: Readonly<Record<string, string>> = { '7-1': 'crumble', '7-3': 'chairs', '7-4': 'head', '7-5': 'crumble', '7-6': 'crumble', '7-7': 'sleepers', '7-9': 'hands' };
  for (const l of levels.filter((q) => q.worldIndex === 7 && !['ascent', 'boss_lair'].includes(q.objectiveType) && !q.secret)) for (const d of ['normal', 'easy'] as const) {
    const s = generateStage(l, d), reach = validateStage(s).reachableIds, kinds = (more: object) => [...new Set(handLaid({ ...s, ...more } as typeof s, reach).map((q) => q.kind))].filter((k) => HAND_KINDS[7].includes(k)), at = s as unknown as StoneStage, up = 30000;
    assert.deepEqual(kinds({}), [OWN[l.id]], `${l.id} (${d})`);
    assert.deepEqual(kinds({ cracks: [], chairWalls: [], heads: [], rollers: [], golemHalls: [] }), [], `${l.id} (${d}): none laid`);
    // (the same pieces, high over all he comes to; a cracked tile has no place but its platform's: one he never reaches)
    assert.deepEqual(kinds({
      platforms: [...s.platforms, { ...s.platforms[0], id: -7, y: s.platforms[0].y - up }], cracks: at.cracks?.map((c) => ({ ...c, tile: -7 })), chairWalls: at.chairWalls?.map((c) => ({ ...c, row: { ...c.row, floor: c.row.floor - up } })),
      heads: at.heads?.map((h) => ({ ...h, path: h.path.map((f) => ({ ...f, y: f.y - up })) })), rollers: at.rollers?.map((r) => (r.edges ? { ...r, edges: { ...r.edges, base: r.edges.base - up } } : r)), golemHalls: at.golemHalls?.map((h) => ({ ...h, y: h.y - up })),
    }), [], `${l.id} (${d}): out of his reach`);
  }
});

test('9-8: he comes to every knot of it; and with nothing for it to light, it is no thing of its own', () => {
  for (const d of ['normal', 'easy'] as const) {
    const s = generateStage(levels.find((l) => l.id === '9-8')!, d), reach = validateStage(s).reachableIds, w = s.behind!, own = (more: object) => handLaid({ ...s, ...more } as typeof s, reach).filter((q) => q.kind === FIRE_ROWS.behind.kind);
    assert.equal(own({}).length, w.row.knots.length, d); assert.deepEqual(own({ behind: { ...w, row: { ...w.row, lanterns: [] } } }), [], d);
  }
});

test('every zone stage passes the validator (waitable, jumpable, nothing hostile inside)', () => {
  for (const l of levels) {
    if (l.worldIndex < 3) continue;
    const s = generateStage(l);
    const r = validateStage(s);
    const errors = lessKnown(l.id, r.errors);
    assert.equal(errors.length, 0, `${l.id}: ${errors.slice(0, 3).join('; ')}`);
  }
});

test('the validator rejects a zone that cannot be waited out', () => {
  const l = levels.find((x) => x.id === '4-5')!;
  const s = generateStage(l);
  s.zones![0] = { ...s.zones![0], period: s.zones![0].warn + s.zones![0].active + 1.0 };
  assert.ok(validateStage(s).errors.some((e) => /quiet between bursts/.test(e)));
});

test('a firing column burns what stands in it, and only while it is firing', () => {
  const z = mk({ kind: 'geyser', x0: 1000, x1: 1072, top: 300, bottom: 600, period: 5, warn: 1.2, active: 0.9 });
  assert.ok(isDamaging(z));
  assert.ok(!isDamaging(mk()), 'wind does not burn');
  const idle = idleTime(z);
  assert.equal(columnHit([z], 1020, 520, 28, 64, idle * 0.5), null, 'quiet');
  assert.equal(columnHit([z], 1020, 520, 28, 64, idle + 0.6), null, 'during the warning it is still safe');
  assert.equal(columnHit([z], 1020, 520, 28, 64, idle + z.warn + 0.45), z, 'firing');
  assert.equal(columnHit([z], 1200, 520, 28, 64, idle + z.warn + 0.45), null, 'a step to the side is safe');
  assert.equal(columnHit([z], 1020, 100, 28, 64, idle + z.warn + 0.45), null, 'above the column');
});

test('a bolt is quick but always has a long warning, and every column has a pocket beside it', () => {
  for (const l of levels) {
    if (l.worldIndex !== 9 && l.worldIndex !== 10) continue;
    const s = generateStage(l);
    const cols = (s.zones ?? []).filter(isDamaging).sort((a, b) => a.x0 - b.x0);
    for (const z of cols) {
      assert.ok(z.warn >= 1.1, `${l.id}: warning`);
      assert.ok(idleTime(z) >= 2, `${l.id}: quiet spell`);
    }
    for (let i = 1; i < cols.length; i++) {
      const gap = cols[i].x0 - cols[i - 1].x1;
      assert.ok(gap >= 110 || Math.abs(cols[i].baseY - cols[i - 1].baseY) > 40, `${l.id}: ${gap}px between columns`);
    }
  }
});

test('webs slow you and the mud slows you more once the tide is up', () => {
  const web = mk({ kind: 'web', x0: 1000, x1: 1300, period: 1, warn: 0, active: 1 });
  assert.equal(zoneDrag([web], 1100, 500, 0).speed, WEB_SPEED);
  assert.equal(zoneDrag([web], 900, 500, 0).speed, 1, 'outside the web nothing changes');
  const tide = mk({ kind: 'tide', x0: 1000, x1: 1300, period: 10, warn: 2, active: 2 });
  const low = zoneDrag([tide], 1100, 500, 1).speed;
  const high = zoneDrag([tide], 1100, 500, 9).speed;
  assert.equal(low, TIDE_SPEED.low);
  assert.equal(high, TIDE_SPEED.high);
  assert.ok(high < low);
});

test('the tide stays low long enough to cross, and every mudflat has dry banks', () => {
  for (let m = 1; m <= 9; m++) for (const p of tideRecipes(m)) {
    assert.ok(idleTime(p) >= tideCrossTime(p.len), `stage ${m}: ${idleTime(p)}s low tide for ${p.len}px of mud`);
    assert.ok(p.warn >= 1.5, 'the rise is always seen coming');
  }
});

test('crumbling ruins: short runs with a slab to rest on, and a hold longer than a step takes', () => {
  for (let m = 1; m <= 9; m++) {
    for (const p of ruinRecipes(m)) assert.ok(p.count <= 8 && p.count >= 3);
    assert.ok(crumbleTime(m) >= 0.6, 'every tile holds long enough to run across');
    if (m > 1) assert.ok(crumbleTime(m) <= crumbleTime(m - 1), 'it never gets more generous');
  }
  assert.ok(CRUMBLE_RUN_MAX >= 4);
  for (const l of levels.filter((x) => x.worldIndex === 7)) {
    const s = generateStage(l);
    const tiles = s.platforms.filter((p) => p.crumbleAfter !== undefined);
    if (!(s.zones ?? []).length) continue;
    assert.ok(tiles.length > 0, `${l.id}: ruins zone with no crumbling tiles`);
    assert.ok(tiles.every((p) => p.crumbleAfter === crumbleTime(l.miniIndex)), `${l.id}: hold time`);
  }
});

test('every dark stretch has a firefly swarm on each of its gaps, and the dark never costs a hit', () => {
  for (let m = 1; m <= 9; m++) for (const p of darkRecipes(m)) assert.ok(p.count <= 3);
  for (const l of levels.filter((x) => x.worldIndex === 8)) {
    const s = generateStage(l);
    const gaps = darkRecipes(l.miniIndex).reduce((n, p) => n + p.count, 0);
    const zs = s.zones ?? [];
    for (const z of zs) assert.ok(isStatic(z) && !isDamaging(z));
    // (the old generator's dark recipes; a gen2 stage's dark stretches are its sections', each gap lit by levelCheck's rule)
    if (zs.length && !isGen2Stage(l)) assert.ok(zs.reduce((n, z) => n + (z.lights ?? []).length, 0) >= gaps, `${l.id}: fewer swarms than gaps`);
    if (isGen2Stage(l)) assert.deepEqual(validateStage(s).errors.filter((e) => /no light on it/.test(e)), [], `${l.id}: a gap in the dark with no light`);
  }
});

test('Worlds 5 to 8 teach gently: the first stage is the mildest', () => {
  assert.equal(webRecipes(1)[0].shape, 'patch');
  assert.equal(darkRecipes(1)[0].count, 0, 'the first dark stretch has no gap in it');
  assert.ok(tideRecipes(1).length === 1);
  assert.ok(ruinRecipes(1).length === 1);
  for (const w of [5, 6, 7, 8]) assert.ok(zoneRecipes(w, 9).length >= 3 || w === 5 || w === 7);
});

import { sporeClearTime, SPORE_CLEAR_MIN } from './zones.ts';

test('every spore cloud of every World 3 stage leaves a clear, awake spell long enough to cross', () => {
  for (let mini = 1; mini <= 9; mini++) {
    for (const p of sporeRecipes(mini)) {
      assert.ok(sporeClearTime(p) >= SPORE_CLEAR_MIN - 0.001, `stage ${mini}: ${sporeClearTime(p).toFixed(2)}s clear`);
    }
  }
});

// ───────────── the fog follows the cloud (nothing lingers, nothing faint counts) ─────────────
import { drowsyLevel, drowsySpeed, drowsyJump, DROWSY_LINGER, DROWSY_MIN, DROWSY_JUMP } from './zones.ts';
import { JUMP_RISE, SAFE } from './physics.ts';

test('the spell ends with the cloud: no lingering sleep, and a thin edge of a puff does nothing', () => {
  assert.equal(DROWSY_LINGER, 0);
  assert.equal(drowsyLevel(0), 0);
  assert.equal(drowsyLevel(DROWSY_MIN), 0);
  assert.equal(drowsySpeed(0), 1);
  assert.equal(drowsyJump(0), 1);
});

test('drowsiness grows with the cloud and never more than the full spell', () => {
  let prevSpeed = 1;
  let prevJump = 1;
  for (let s = 0.2; s <= 1.0001; s += 0.1) {
    const l = drowsyLevel(s);
    assert.ok(l > 0 && l <= 1);
    assert.ok(drowsySpeed(l) <= prevSpeed + 1e-9 && drowsyJump(l) <= prevJump + 1e-9, 'a thicker cloud never helps');
    prevSpeed = drowsySpeed(l);
    prevJump = drowsyJump(l);
  }
  assert.ok(Math.abs(drowsyJump(1) - DROWSY_JUMP) < 1e-9);
});

test('a jump made in the thick of a cloud still reaches every platform the generator calls safe', () => {
  const rise = JUMP_RISE * drowsyJump(1) ** 2;
  assert.ok(rise >= SAFE.rise1, `a drowsy jump rises ${rise.toFixed(0)} px; safe platforms are at most ${SAFE.rise1} px up`);
});

// ENG-W3LOOK-a item 4 (3-1's first look, TAIL-31-a 02-T-rim-dark): a sleeping glowworm opened a 42 px hole in the dark at full strength,
// so the sleeping lights half-showed the layout before he stood still. Asleep is a faint, small glint; the reveal on waking is the reward.
test('a sleeping glowworm is a faint small glint in the dark; waking opens its whole light', async () => {
  const { glowHoleR, glowHoleA, GLOW_ASLEEP_R, GLOW_ASLEEP_A } = await import('./zones.ts');
  const r = 240;
  assert.ok(GLOW_ASLEEP_R <= 16, `asleep hole radius ${GLOW_ASLEEP_R} px (was 42): a glint, not a window on the layout`);
  assert.ok(GLOW_ASLEEP_A <= 0.5, `asleep hole strength ${GLOW_ASLEEP_A} (was 0.97): faint`);
  assert.equal(glowHoleR(r, 0), GLOW_ASLEEP_R);
  assert.equal(glowHoleA(0), GLOW_ASLEEP_A);
  // waking: the light opens out to its full reach and full strength, and only ever grows as it wakes
  assert.equal(glowHoleR(r, 1), r);
  assert.equal(glowHoleA(1), 0.97);
  let lastR = glowHoleR(r, 0), lastA = glowHoleA(0);
  for (let u = 0.02; u <= 1; u += 0.02) {
    assert.ok(glowHoleR(r, u) >= lastR && glowHoleA(u) >= lastA, `the light never shrinks as it wakes (u ${u.toFixed(2)})`);
    lastR = glowHoleR(r, u); lastA = glowHoleA(u);
  }
  // the first frame awake is already much more than the glint: the reveal reads at once
  assert.ok(glowHoleR(r, 0.02) >= 4 * GLOW_ASLEEP_R);
});

test("a hand-made World 8 level's flight counts as built and in reach; taken out, or with a valley nobody can fly over, it is red", () => {
  const kinds = HAND_KINDS[8], cfg = levels.find((l) => l.id === '8-6')!, own = (s: ReturnType<typeof generateStage>) => handLaid(s).filter((q) => kinds.includes(q.kind)).map((q) => q.kind);
  for (const d of ['normal', 'easy'] as const) assert.deepEqual(own(generateStage(cfg, d)), ['flight'], d);
  const s = generateStage(cfg), row = s.swoop!;
  assert.deepEqual(own({ ...s, swoop: undefined }), [], 'taken out: red');
  assert.deepEqual(own({ ...s, swoop: { ...row, waves: row.waves.map((w, i) => (i === 10 ? { ...w, air: 3000 } : w)) } }), [], 'nobody comes to its far side: red');
});

test('a hand-made World 6 level holds the tide or the open gray water, built and in reach; one with neither, or with gray nobody reaches, is red', () => {
  const kinds = HAND_KINDS[6], cfg = threadFixtureLevel(RINGS_TOY), own = (L: DirectLayout) => handLaid(layDirect(cfg, L, 'normal')).filter((q) => kinds.includes(q.kind)).map((q) => q.kind);
  const L = ringsToyLayout('normal');
  assert.ok(own(L).includes('gray') && L.beats.some((b) => waterKinds(b).includes('gray')), 'gray to cross: it counts');
  // (a level whose only water is clear: ENG-SWIM's first toy)
  const [id, lay] = SWIM_TOYS[0], clear = lay('normal'), built = layDirect(threadFixtureLevel(id), clear, 'normal');
  assert.ok(built.openWater!.length > 0, 'water there is');
  assert.deepEqual([handLaid(built).filter((q) => kinds.includes(q.kind)), clear.beats.flatMap(waterKinds)], [[], []], 'neither: red');
  const far = layDirect(cfg, L, 'normal');
  assert.deepEqual(handLaid({ ...far, openWater: far.openWater!.map((w) => ({ ...w, y: w.y + 4000, bed: w.bed + 4000 })) }).filter((q) => kinds.includes(q.kind)), [], 'gray far under everything he reaches does not count');
  // (a tide's water is the tide, never plain clear water)
  assert.deepEqual(waterLaid(layDirect(threadFixtureLevel(LOW_TOY), lowToyLayout('normal'), 'normal')).map((q) => q.kind), ['tide']);
});

test("World 9's own counts where he can come to it, and nothing else does: every hand-made level by its own kind, both settings; that taken out, emptied, or lifted out of his reach, it has none", () => {
  const up = 30000;
  /** by level: its row, and the same row with nothing in it, and all of it out of his reach */
  const OWN: Readonly<Record<string, { row: string; none(w: never): object; away(w: never): object; /** 9-1's kind, which it has as well: taken away first */ too?: 'hotGround' }>> = {
    '9-1': { row: 'hotGround', none: () => [], away: (w: Array<{ y: number }>) => w.map((q) => ({ ...q, y: q.y - up })) },
    '9-2': { row: 'rises', none: (w: Array<{ row: RiseRow }>) => w.map((q) => ({ ...q, row: { ...q.row, floors: q.row.floors.map((k) => ({ ...k, cells: 'ppp' })) } })), away: (w: Array<{ row: RiseRow }>) => w.map((q) => ({ ...q, row: { ...q.row, y: q.row.y - up } })) },
    '9-3': { row: 'clawRoots', none: (w: Array<object>) => w.map((q) => ({ ...q, tap: undefined })), away: (w: Array<{ y: number }>) => w.map((q) => ({ ...q, y: q.y - up })) },
    '9-4': { row: 'lampRoad', none: (w: { stands: unknown[] }) => ({ ...w, stands: [] }), away: (w: { stands: Array<{ floor: number }> }) => ({ ...w, stands: w.stands.map((q) => ({ ...q, floor: q.floor - up })) }) },
    '9-5': { row: 'flips', none: () => [], away: (w: Array<{ road?: { plates: Array<{ y: number }> } }>) => w.map((q) => (q.road ? { ...q, road: { ...q.road, plates: q.road.plates.map((p) => ({ ...p, y: p.y - up })) } } : q)) },
    '9-6': { row: 'coat', too: 'hotGround', none: (w: { hunters: unknown[] }) => ({ ...w, hunters: [] }), away: (w: { hunters: Array<{ y: number }> }) => ({ ...w, hunters: w.hunters.map((q) => ({ ...q, y: q.y - up })) }) },
    '9-7': { row: 'bentTrees', none: () => [], away: (w: Array<{ floor: number }>) => w.map((q) => ({ ...q, floor: q.floor - up })) },
    '9-8': { row: 'behind', none: (w: { row: { knots: unknown[] } }) => ({ ...w, row: { ...w.row, knots: [] } }), away: (w: { row: { knots: Array<{ floor: number }> } }) => ({ ...w, row: { ...w.row, knots: w.row.knots.map((q) => ({ ...q, floor: q.floor - up })) } }) },
    '9-9': { row: 'hoards', none: (w: Array<{ row: object }>) => w.map((q) => ({ ...q, row: { ...q.row, hot: undefined } })), away: (w: Array<{ row: { hot?: { floor: number } } }>) => w.map((q) => ({ ...q, row: { ...q.row, hot: q.row.hot && { ...q.row.hot, floor: q.row.hot.floor - up } } })) },
  };
  const mine = levels.filter((q) => q.worldIndex === 9 && DIRECT_LEVELS[q.id] && !['ascent', 'boss_lair'].includes(q.objectiveType) && !q.secret); assert.deepEqual(mine.map((l) => l.id), Object.keys(OWN), 'every such level is asked by name');
  for (const l of mine) for (const d of ['normal', 'easy'] as const) {
    const laid = generateStage(l, d), { row, none, away, too } = OWN[l.id], s = too ? { ...laid, [too]: undefined } : laid, reach = validateStage(laid).reachableIds, w = (s as unknown as Record<string, never>)[row], kinds = (more: object) => [...new Set(handLaid({ ...s, ...more } as typeof s, reach).map((q) => q.kind))].filter((k) => HAND_KINDS[9].includes(k));
    if (too) assert.ok(handLaid(laid, reach).some((q) => q.kind === FIRE_ROWS[too].kind));
    assert.deepEqual(kinds({}), [FIRE_ROWS[row].kind], `${l.id} (${d})`); assert.deepEqual(kinds({ [row]: undefined }), []); assert.deepEqual(kinds({ [row]: none(w) }), []); assert.deepEqual(kinds({ [row]: away(w) }), []);
  }
});
test("World 8's night counts where he can come to it, and nothing else does: each level laid by hand by its own kind, which nothing but the thing itself in the BUILT stage gives; that taken out, empty, or lifted out of his reach, it has none", () => {
  const OWN: Readonly<Record<string, string>> = { '8-1': 'sun leaves', '8-2': 'dream flowers', '8-3': 'catch', '8-4': 'home flowers', '8-5': 'moth rides', '8-6': 'flight', '8-7': 'sleepwalkers', '8-8': 'night tree', '8-9': 'great moths' }, up = 30000;
  const mine = levels.filter((q) => q.worldIndex === 8 && DIRECT_LEVELS[q.id] && !['ascent', 'boss_lair'].includes(q.objectiveType) && !q.secret); assert.deepEqual(mine.map((l) => l.id), Object.keys(OWN), 'every such level is asked by name');
  for (const l of mine) for (const d of ['normal', 'easy'] as const) {
    const s = generateStage(l, d), reach = validateStage(s).reachableIds, kinds = (more: object) => [...new Set(handLaid({ ...s, ...more } as typeof s, reach).map((q) => q.kind))].filter((k) => HAND_KINDS[8].includes(k));
    assert.deepEqual(kinds({}), [OWN[l.id]], `${l.id} (${d})`);
    assert.deepEqual(kinds(Object.fromEntries(Object.keys(NIGHT_ROWS).map((r) => [r, undefined]))), [], `${l.id} (${d}): none laid`);
    if (l.id === '8-1') { const w = s.sun!, but = (leaves: typeof w.row.leaves) => kinds({ sun: { ...w, row: { ...w.row, leaves } } }); assert.deepEqual(but([]), [], 'a shadow and no leaf'); assert.deepEqual(but(w.row.leaves.map((q) => ({ ...q, y: q.y - up }))), [], 'out of his reach'); }
    if (l.id === '8-2') { const w = s.dream!; assert.deepEqual(kinds({ dream: { ...w, blooms: [] } }), [], 'two worlds and no flower between them'); assert.deepEqual(kinds({ dream: { ...w, blooms: w.blooms.map((q) => ({ ...q, y: q.y - up })) } }), [], 'out of his reach'); }
    if (l.id === '8-4') { const but = (flowers: (q: HomeRow) => HomeRow['flowers']) => kinds({ homeFlowers: s.homeFlowers!.map((q) => ({ ...q, flowers: flowers(q) })) }); assert.deepEqual(but(() => []), [], 'a road and no flower'); assert.deepEqual(but((q) => q.flowers.map((f) => ({ ...f, floor: f.floor - up }))), [], 'out of his reach'); }
    if (l.id === '8-5') { const w = s.moths!; assert.deepEqual(kinds({ moths: w.filter((q) => !mothRides([q]).length) }), [], 'she is there and carries him nowhere'); assert.deepEqual(kinds({ moths: w.map((q) => ({ ...q, y: q.y - up, meets: q.meets && { ...q.meets, roof: q.meets.roof - up, top: q.meets.top - up }, lift: undefined, quiet: undefined, lamps: undefined, fly: undefined })) }), [], 'out of his reach'); }
    if (l.id === '8-3') { const w = s.troop!; assert.deepEqual(kinds({ troop: { ...w, monkeys: [] } }), [], 'a night with no monkey in it'); assert.deepEqual(kinds({ troop: { ...w, monkeys: w.monkeys.map((q) => ({ ...q, y: q.y - up })) } }), [], 'out of his reach'); }
    if (l.id === '8-7') { const w = s.sleepwalk!; assert.deepEqual(kinds({ sleepwalk: { ...w, gaps: [] } }), [], 'walkers and no gap to bridge'); assert.deepEqual(kinds({ sleepwalk: { ...w, gaps: w.gaps.map((g) => ({ ...g, y: g.y - up })) } }), [], 'out of his reach'); }
    if (l.id === '8-9') { const w = s.woodVoice!; assert.deepEqual(kinds({ woodVoice: { ...w, moths: [] } }), [], 'a wood and no moth in it'); assert.deepEqual(kinds({ woodVoice: { ...w, moths: w.moths.map((q) => ({ ...q, floor: q.floor - up })) } }), [], 'out of his reach'); }
    if (l.id === '8-8') { const change = (t: NightTreeLaid, row: (q: NightTreeLaid['row']) => NightTreeLaid['row']): NightTreeLaid => ({ ...t, row: row(t.row), ...(t.next ? { next: change(t.next, row) } : {}) }), w = s.nightTree!; assert.deepEqual(kinds({ nightTree: change(w, (q) => ({ ...q, beasts: [] })) }), [], 'a tree with nobody in it'); assert.deepEqual(kinds({ nightTree: change(w, (q) => ({ ...q, floor: q.floor - up })) }), [], 'out of his reach'); }
  }
});

