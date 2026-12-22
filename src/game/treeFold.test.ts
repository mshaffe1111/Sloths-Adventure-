/**
 * THE BOTS UP A FOLDING TREE (ENG-W5G; tools/inspect/treePlan.ts, rudeBot.ts waysUp): a tree whose road folds back at every storey, so that "toward
 * the shrine" is the wrong way on every other one. Its storeys are of several floors (a sag, a break he jumps, a crumbling bough in one he can jump without it, a step); some ends
 * have three ways up, some two, one of them out past the net, off the road; one end's boughs fork, one arm a dead end. Every tier, both settings, seeds
 * 1 to 3: to the shrine, no rescue, no life, no heart; over the seeds every way of every end is climbed. Planted: with the plan off, RED.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type Climb, type DirectLayout, type Floor } from './direct/lay.ts';
import type { NetRow } from './direct/netLay.ts';
import { TREE_TOY } from './direct/rudeHarness.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { validateStage } from './levelCheck.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';

const { CAST_BOTS } = await import('../../tools/inspect/castBots.ts');
const { firstTimer } = await import('../../tools/inspect/firsttimer.ts');
const { RUDE_SKILL } = await import('../../tools/inspect/rudeBot.ts');
const { isTree, treeLegs } = await import('../../tools/inspect/treePlan.ts');

const G = 1900, UP = 340, L0 = 300, R0 = 1900;
const y = (k: number) => G - k * UP;
/** the ways up from storey k, at the end `o`, the road going away on side d */
type End = { net?: true; vine?: number; boughs?: ReadonlyArray<readonly [number, number, number, true?]> };
const ENDS: End[] = [
  { net: true, vine: 150, boughs: [[215, 330, 85], [325, 430, 170], [215, 320, 255]] },
  { net: true, vine: -60 }, // (two: the vine is out past the net, off the road)
  { vine: 150, boughs: [[215, 330, 85], [325, 430, 170, true], [90, 200, 170], [440, 540, 255], [215, 320, 255]] }, // (the boughs fork at the first; the outer arm crumbles, and forks again: 440 leads nowhere)
  { net: true, vine: 150 },
];
const ROADS: Array<(at: (u: number) => number, y: number) => Array<[number, number, number, true?]>> = [
  () => [[96, 600, 0], [600, 1000, 55], [1000, 1250, 0], [1390, 1790, 0]], // (a sag, then a break)
  () => [[-110, 620, 0], [670, 810, 0, true], [860, 1790, 0]], // (over the hidden vine too; a crumbling bough in a break he can also jump: a broken one grows back only off his screen)
  () => [[96, 700, 0], [700, 1000, -70], [1000, 1790, 0]], // (a step up and down)
  () => [[96, 1500, 0]],
];
function foldLayout(): DirectLayout {
  const span = (a: number, b: number) => (a < b ? { x0: a, x1: b } : { x0: b, x1: a });
  const floors: Floor[] = [{ x0: 0, x1: 2200, y: G, style: 'moss_stone' }], nets: NetRow[] = [], climbs: Climb[] = [];
  ENDS.forEach((e, k) => {
    const d = k % 2 ? -1 : 1, o = d > 0 ? L0 : R0, at = (u: number) => o + d * u, foot = y(k), top = y(k + 1);
    if (e.net) nets.push({ ...span(at(0), at(96)), top: top - 70, bottom: foot });
    if (e.vine) climbs.push({ x: at(e.vine), top: top - 30, bottom: foot - 6 });
    for (const [a, b, up, crumble] of e.boughs ?? []) floors.push({ ...span(at(a), at(b)), y: foot - up, style: 'moss_stone', thin: 30, ...(crumble ? { crumble } : {}) });
    for (const [a, b, dy, crumble] of ROADS[k](at, top)) floors.push({ ...span(at(a), at(b)), y: top + dy, style: 'moss_stone', thin: 56, ...(crumble ? { crumble } : {}) }); // (56 deep: over the sag's 55 px, so he never walks in under them, levelCheck.ts walk-under, ENG-AIRREACH)
  });
  return { width: 2200, height: 2150, spawn: { x: 900, floor: G }, exit: { x: 600, floor: y(4) }, beats: [{ name: 'the folding tree', x0: 0, x1: 2200, floors, nets, climbs }] };
}
function onFold<X>(fn: () => X): X {
  DIRECT_LEVELS[TREE_TOY] = { id: TREE_TOY, layouts: [{ normal: foldLayout(), easy: foldLayout() }] };
  try { return withFixtureConfig(threadFixtureLevel(TREE_TOY), fn); } finally { delete DIRECT_LEVELS[TREE_TOY]; setDifficulty('normal'); }
}
function climb(bot: string, s: 'normal' | 'easy', seed: number, cap = 400) {
  setDifficulty(s);
  const ways = new Set<string>();
  const r = firstTimer(TREE_TOY, seed, CAST_BOTS[bot][s]!, { cap, dotSetting: true, onFrame: (sim: RealPlay) => {
    const p = sim.p, k = Math.floor((G - p.y - 60) / UP);
    if (p.climbing && G - p.y - k * UP > 120) ways.add(`${k} ${p.netId !== undefined ? 'net' : 'vine'}`);
    if (p.grounded && sim.platforms.some((f) => f.height === 30 && Math.abs(f.y - p.y) < 2 && p.x > f.x && p.x < f.x + f.width)) ways.add(`${Math.floor((G - p.y) / UP)} boughs`);
  } });
  return { r, ways };
}
const ALL = ENDS.flatMap((e, k) => [...(e.net ? [`${k} net`] : []), ...(e.vine ? [`${k} vine`] : []), ...(e.boughs ? [`${k} boughs`] : [])]).sort();

test('the folding tree is a good stage: the level check passes it', () => onFold(() => {
  const v = validateStage(layDirect(threadFixtureLevel(TREE_TOY), foldLayout(), 'normal'));
  assert.ok(v.ok, v.errors.join('; '));
}));
for (const bot of Object.keys(CAST_BOTS)) test(`${bot}: up the folding tree, seeds 1 to 3, clean, and by every way`, (t) => onFold(() => {
  const all = new Set<string>();
  for (const s of Object.keys(CAST_BOTS[bot]) as Array<'normal' | 'easy'>) for (const seed of [1, 2, 3]) {
    const { r, ways } = climb(bot, s, seed);
    t.diagnostic(`${s} ${seed}: ${r.end} ${r.time.toFixed(0)} s, rescues ${r.rescues}, harms ${r.harms.length}, ${[...ways].join(', ')} ${JSON.stringify(r.stuck.map((q) => [q.x, q.y, q.what]))}`);
    assert.ok(r.end === 'shrine' && r.rescues === 0 && r.harms.length === 0, `${s} ${seed}: ${r.end}, rescues ${r.rescues}, harms ${r.harms.length}`);
    for (const w of ways) all.add(w);
  }
  assert.deepEqual([...all].filter((w) => ALL.includes(w)).sort(), ALL, 'every way of every end');
}));
test('planted: no plan: the tree is not climbed clean (RED for the proof)', () => onFold(() => {
  RUDE_SKILL.ways = false;
  try { for (const seed of [1, 2]) { const { r } = climb('adult', 'normal', seed, 90); assert.ok(r.end !== 'shrine' || r.rescues > 0, `seed ${seed}: ${r.end}, rescues ${r.rescues}`); } } finally { RUDE_SKILL.ways = true; }
}));
// (ENG-W5G 12-22: the first plan read every stage that travels up, and took 4-5's nets from the net bot: netFarBots, keepBots and offWay went red)
test('only a tree is read as one: every other climb in the game is left to the bots as they were', () => {
  onFold(() => assert.ok(isTree(new RealPlay(TREE_TOY, 1).stage), 'the toy is a tree'));
  const up = ['1-4', '2-6', '4-1', '4-5', '4-6', '6-8', '7-2', '9-2', '10-2'].map((id) => ({ id, st: new RealPlay(id, 1).stage as { config: { travel?: string } } }));
  for (const { id, st } of up) { assert.equal(st.config.travel, 'up', `${id} travels up`); assert.ok(!isTree(st), `${id} is no tree`); }
});

/** a tree whose second storey's road breaks off, the vine up hung `past` px beyond the broken end (DIRECT-57's ask): the only way on */
const leapLayout = (past: number): DirectLayout => {
  const end = 1300, v = end + past;
  return {
    width: 2200, height: 2150, spawn: { x: 900, floor: G }, exit: { x: 1900, floor: y(2) },
    beats: [{
      name: 'the leap', x0: 0, x1: 2200, floors: [{ x0: 0, x1: 2200, y: G, style: 'moss_stone' }, { x0: L0 + 96, x1: end, y: y(1), style: 'moss_stone', thin: 34 }, { x0: v - 30, x1: 2100, y: y(2), style: 'moss_stone', thin: 34 }],
      nets: [{ x0: L0, x1: L0 + 96, top: y(1) - 70, bottom: G }], climbs: [{ x: L0 + 150, top: y(1) - 30, bottom: G - 6 }, { x: v, top: y(2) - 30, bottom: y(1) + 60 }],
    }],
  };
};
for (const past of [60, 110]) test(`a vine hung ${past} px past a broken end: every tier leaps to it and climbs on, both settings, seeds 1 to 3, clean`, () => {
  for (const bot of Object.keys(CAST_BOTS)) for (const s of Object.keys(CAST_BOTS[bot]) as Array<'normal' | 'easy'>) for (const seed of [1, 2, 3]) onFold(() => {
    DIRECT_LEVELS[TREE_TOY] = { id: TREE_TOY, layouts: [{ normal: leapLayout(past), easy: leapLayout(past) }] };
    const { r } = climb(bot, s, seed);
    assert.ok(r.end === 'shrine' && r.rescues === 0 && r.harms.length === 0, `${bot} ${s} ${seed}: ${r.end} ${r.time.toFixed(0)} s, rescues ${r.rescues}, harms ${r.harms.length} ${JSON.stringify(r.stuck.map((q) => [q.x, q.y, q.what]))}`);
  });
});

/** a tree whose second storey is left by warm air alone (a fall's spray here; a teapot's steam is the same `updrafts` row): up on his leaf, and out onto the next floor */
const steamLayout = (): DirectLayout => ({
  width: 2200, height: 2150, spawn: { x: 900, floor: G }, exit: { x: 700, floor: y(2) },
  beats: [{
    name: 'steam', x0: 0, x1: 2200, floors: [{ x0: 0, x1: 2200, y: G, style: 'moss_stone' }, { x0: L0 + 96, x1: 1900, y: y(1), style: 'moss_stone', thin: 34 }, { x0: 500, x1: 1390, y: y(2), style: 'moss_stone', thin: 34 }],
    nets: [{ x0: L0, x1: L0 + 96, top: y(1) - 70, bottom: G }], climbs: [{ x: L0 + 150, top: y(1) - 30, bottom: G - 6 }], sprays: [{ x0: 1440, x1: 1640, top: y(2) - 110, floor: y(1) }],
  }],
});
test('warm air is a way up a storey: every tier rides it on his leaf to the next floor, both settings, seeds 1 to 3, clean', () => {
  for (const bot of Object.keys(CAST_BOTS)) for (const s of Object.keys(CAST_BOTS[bot]) as Array<'normal' | 'easy'>) for (const seed of [1, 2, 3]) onFold(() => {
    DIRECT_LEVELS[TREE_TOY] = { id: TREE_TOY, layouts: [{ normal: steamLayout(), easy: steamLayout() }] };
    const { r } = climb(bot, s, seed);
    assert.ok(r.end === 'shrine' && r.rescues === 0 && r.harms.length === 0, `${bot} ${s} ${seed}: ${r.end} ${r.time.toFixed(0)} s, rescues ${r.rescues}, harms ${r.harms.length} ${JSON.stringify(r.stuck.map((q) => [q.x, q.y, q.what]))}`);
  });
});

/** a storey whose road runs AWAY from the shrine, a chest and its ribbon on it (the drawer the step to a ledge over the road), its vine up at the far end (DIRECT-57's find on 5-7:
 *  he took his side of the ribbon from the shrine's, stood past the chest out of its reach, and waited for good) */
const ribbonLayout = (): DirectLayout => ({
  width: 2400, height: 2150, spawn: { x: 900, floor: G }, exit: { x: 700, floor: y(2) },
  beats: [{
    name: 'ribbon', x0: 0, x1: 2400, floors: [{ x0: 0, x1: 2400, y: G, style: 'moss_stone' }, { x0: L0 + 96, x1: 2200, y: y(1), style: 'moss_stone', thin: 56 }, { x0: 1300, x1: 1700, y: y(1) - 210, style: 'moss_stone', thin: 34 }, { x0: 500, x1: 2130, y: y(2) - 60, style: 'moss_stone', thin: 34 }],
    nets: [{ x0: L0, x1: L0 + 96, top: y(1) - 70, bottom: G }], climbs: [{ x: L0 + 150, top: y(1) - 30, bottom: G - 6 }, { x: 2060, top: y(2) - 90, bottom: y(1) - 6 }],
    tugs: [{ kind: 'drawer', x: 1105, floor: y(1), side: 'right', id: 'd' }],
  }],
});
test("a ribbon on a road that runs away from the shrine: he stands on its side of it, Dot pulls, and he goes on, every tier", () => {
  for (const bot of Object.keys(CAST_BOTS)) for (const s of Object.keys(CAST_BOTS[bot]) as Array<'normal' | 'easy'>) for (const seed of [1, 2, 3]) onFold(() => {
    const L = ribbonLayout(); L.exit = { x: 700, floor: y(2) - 60 };
    DIRECT_LEVELS[TREE_TOY] = { id: TREE_TOY, layouts: [{ normal: L, easy: L }] };
    const { r } = climb(bot, s, seed);
    assert.ok(r.end === 'shrine' && r.rescues === 0 && r.harms.length === 0 && r.time < 120, `${bot} ${s} ${seed}: ${r.end} ${r.time.toFixed(0)} s, rescues ${r.rescues}, harms ${r.harms.length} ${JSON.stringify(r.stuck.map((q) => [q.x, q.y, q.what]))}`);
  });
});
test('the plan never hops through a solid piece that stands between two floors (a trunk, whatever laid it)', () => {
  const p = (id: number, x: number, w: number, top: number, h: number, more = {}) => ({ id, x, y: top, width: w, height: h, type: 'solid', style: 'log', ...more });
  const a = p(1, 0, 600, 900, 34), b = p(2, 800, 600, 900, 34), hops = (extra: object[]) => treeLegs({ platforms: [a, b, ...extra] } as never).filter((l) => l.kind === 'hop' && [1, 2].includes(l.a.id) && [1, 2].includes(l.b.id)).length;
  assert.equal(hops([]), 2, 'a break he jumps, both ways');
  assert.equal(hops([p(3, 660, 80, 500, 300, { art: 'kit' })]), 0, 'a trunk hollow at its foot: his jump meets it');
  assert.equal(hops([p(3, 660, 80, 300, 200, { art: 'kit' })]), 2, 'a bough well over the jump');
  assert.equal(hops([p(3, 660, 80, 500, 300, { broken: true })]), 2, 'one that is not there');
  const v = { x: 680, topY: 500, bottomY: 960, vineType: 'tree_climb' }, top = p(4, 640, 300, 540, 34);
  const leaps = (extra: object[]) => treeLegs({ platforms: [a, top, ...extra], vines: [v] } as never).filter((l) => l.leap !== undefined).length;
  assert.deepEqual([leaps([]), leaps([p(3, 620, 30, 560, 300)])], [1, 0], 'nor leaps to a vine through one');
});
