/**
 * WHAT HOLDS THIS UP? (tools/engine/heldUp.ts; the lead, 12-23): Matt's three kinds (11-07). A skinny thing with nothing holding it and a grounded thing with no
 * floor under it are RED, each planted on a real level here; a platform may float, and is never RED.
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { heldUp, reds, type HeldStage } from '../../tools/engine/heldUp.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { setDifficulty } from './difficulty.ts';
import { RealPlay } from './realPlay.ts';
import type { Platform } from './types.ts';

const stage = (id: string): HeldStage => new RealPlay(id, 1).stage as unknown as HeldStage;
const say = (st: HeldStage) => reds(heldUp(st)).map((h) => `${h.what} at ${h.x}, ${h.y}`);
const floor = (q: Partial<Platform>): Platform => ({ id: 990001, x: 0, y: 0, width: 200, height: 24, type: 'solid', style: 'moss_stone', ...q }) as Platform;

test('every hand-made level from 5-5 on, both settings: nothing skinny hangs on air, nothing grounded stands on it, and no row is one this check does not know', () => {
  for (const id of Object.keys(DIRECT_LEVELS)) {
    const [w, n] = id.split('-').map(Number);
    if (!(w > 5 || (w === 5 && n >= 5))) continue;
    for (const setting of ['normal', 'easy'] as const) { setDifficulty(setting); const st = stage(id); assert.deepEqual([id, setting, say(st), heldUp(st).unknown], [id, setting, [], []]); }
  }
});

test('planted: a bough on open air is RED; hung by silk, or grown to a bank, it is not. In World 5 the same row is drawn as a thick log, and may float', () => {
  const bank = floor({ id: 990009, x: 600, y: 1000, width: 500, height: 1000 }), bough = floor({ style: 'branch', x: 700, y: 600 });
  const on = (worldIndex: number) => say({ config: { id: 'toy', levelHeight: 2000, worldIndex }, platforms: [bank, bough] });
  assert.deepEqual([on(6), on(5)], [['a bough at 700, 600'], []]);
  bough.hung = true;
  assert.deepEqual(on(6), []);
  delete bough.hung;
  // (its end at the bank's left side, under the bank's top, with nothing of its own)
  Object.assign(bough, { x: bank.x - bough.width, y: bank.y + 60 });
  assert.deepEqual(on(6), []);
});

test('planted: a flag with no floor under its foot is RED', () => {
  setDifficulty('normal');
  const st = stage('5-5'), flag = st.checkpoints!.find((c) => !c.post)!;
  flag.y -= 40;
  assert.deepEqual(say(st), [`a flag at ${flag.x}, ${flag.y}`]);
});

test('a platform may float (Matt, 11-07): a log and an island of earth on open air are said, and never RED; two boughs that rest only on each other are', () => {
  const at = { config: { id: 'toy', levelHeight: 2000 } };
  const air = heldUp({ ...at, platforms: [floor({ y: 500 }), floor({ id: 990002, x: 600, y: 500, height: 300 })] });
  assert.deepEqual(air.all.map((h) => [h.what, h.by]), [['a log or ledge', null], ['an island of earth', null]]);
  assert.deepEqual(reds(air), []);
  assert.equal(say({ ...at, platforms: [floor({ style: 'branch', y: 500 }), floor({ id: 990002, style: 'branch', x: 100, y: 524 })] }).length, 2);
});

test("a claw's root (World 6, clawRoot.ts): held by its trunk, or by a foot in the water or on a floor; with neither, RED", () => {
  const at = { config: { id: 'toy', levelHeight: 2000 }, platforms: [floor({ y: 1500, height: 500 })] }, root = { x0: 0, x1: 900, y: 1200 };
  const red = (r: object) => say({ ...at, clawRoots: [{ ...root, ...r }] }).length;
  assert.deepEqual([red({ trunk: { x0: 400, x1: 500 } }), red({ feet: [{ x: 900, y: 1600, wet: true }] }), red({ feet: [{ x: 60, y: 1500 }] }), red({ feet: [{ x: 700, y: 1500 }] }), red({})], [0, 0, 0, 1, 1]);
});
test('a claw\'s root that is a stick insect (9-3): held by its own legs where there are leaves for them; planted: no leaves over it, too high for its legs, or only over its tail, and it is RED; so is a plain branch under the same leaves', () => {
  const leaves = (q: Partial<Platform>) => floor({ y: 200, height: 890, width: 900, ...q }), red = (r: object, ...p: Platform[]) => say({ config: { id: 'toy', levelHeight: 2000 }, platforms: p, clawRoots: [{ x0: 0, x1: 900, y: 1200, ...r }] } as never).length;
  assert.deepEqual([red({ alive: true }, leaves({})) + red({ alive: true }, leaves({ height: 1100 })), red({ alive: true }), red({ alive: true }, leaves({ height: 600 })), red({ alive: true }, leaves({ width: 300 })), red({}, leaves({}))], [0, 1, 1, 1, 1]);
});
test("a claw's root that grows out of a stilt or a wall beside it (ENG-W6CLAW): held by what is really there; a stilt with a bare top holds nothing", () => {
  const root = { x0: 1000, x1: 1300, y: 500 }, stilt = { x: 980, w: 64, top: -900, foot: 900, bare: false }, on = (x: number, what: string) => ({ ...root, grown: [{ end: -1, x, w: 64, on: what }] });
  const red = (clawRoots: object[], more: object = {}) => heldUp({ config: { id: 't', levelHeight: 1200, worldIndex: 6 }, platforms: [], clawRoots, ...more } as never).all.filter((h) => !h.by).length;
  assert.equal(red([on(980, 'stilt')], { stiltRoots: [stilt] }), 0);
  assert.equal(red([on(980, 'stilt')]), 1, 'the row says a stilt, and none stands there');
  assert.equal(red([on(980, 'stilt')], { stiltRoots: [{ ...stilt, bare: true }] }), 2, 'the stilt and the root on it');
  assert.equal(red([on(980, 'stilt')], { stiltRoots: [{ ...stilt, foot: 400 }] }), 1, 'it ends above the root');
  const wall = { id: 1, x: 700, y: 450, width: 290, height: 400, type: 'solid', style: 'moss_stone' };
  assert.equal(red([on(990, 'wall')], { platforms: [wall] }), red([], { platforms: [wall] }));
  assert.equal(red([on(990, 'wall')]), 1);
});

test('a row of World 5 this check does not know is named, never passed in silence', () => {
  const st = stage('5-5') as HeldStage & { proto: { w5: Record<string, unknown> } };
  st.proto.w5.newThing = [{ x: 1, y: 2 }];
  assert.deepEqual(heldUp(st).unknown, ['w5.newThing']);
});

test("8-4's boughs: held by the trunks he climbs, as broad as they are painted, and by slim trees of their own (homeFlowers.ts woodOf); the same bough 300 px from its trunk is RED, and so are the four landings without their trees", () => {
  for (const setting of ['normal', 'easy'] as const) {
    setDifficulty(setting); const st = stage('8-4'), row = st.homeFlowers!.find((r) => r.foot)!; assert.deepEqual(say(st), [], setting);
    const bough = st.platforms.find((p) => p.style === 'branch' && p.x === 320 && p.y === 1800)!; bough.x += 300; assert.deepEqual(say(st), ['a bough at 620, 1800'], `${setting}: moved off its trunk`); bough.x -= 300;
    assert.equal(row.posts!.length, 4); const posts = row.posts; row.posts = []; assert.deepEqual(say(st).sort(), ['a bough at 1005, 1540', 'a bough at 1365, 1790', 'a bough at 1725, 2030', 'a bough at 3610, 1870'], setting); row.posts = posts;
    // (a tree that ends short of its bough holds nothing)
    row.posts = posts!.map((q) => ({ ...q, top: q.top + 60 })); assert.equal(say(st).length, 4, setting); row.posts = posts;
  }
  setDifficulty('normal');
});
