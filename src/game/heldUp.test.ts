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

test('planted: a bough on open air is RED; hung by silk, or grown to a bank, it is not', () => {
  setDifficulty('normal');
  const st = stage('5-5'), bank = st.platforms.find((p) => p.y + p.height >= st.config.levelHeight - 2 && p.height > 700)!, bough = floor({ style: 'branch', x: bank.x + 100, y: bank.y - 400 });
  st.platforms.push(bough);
  assert.deepEqual(say(st), [`a bough at ${bough.x}, ${bough.y}`]);
  bough.hung = true;
  assert.deepEqual(say(st), []);
  delete bough.hung;
  // (its end at the bank's left side, under the bank's top, with nothing of its own)
  Object.assign(bough, { x: bank.x - bough.width, y: bank.y + 60 });
  assert.deepEqual(say(st), []);
});

test('planted: a flag with no floor under its foot is RED', () => {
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

test('a row of World 5 this check does not know is named, never passed in silence', () => {
  const st = stage('5-5') as HeldStage & { proto: { w5: Record<string, unknown> } };
  st.proto.w5.newThing = [{ x: 1, y: 2 }];
  assert.deepEqual(heldUp(st).unknown, ['w5.newThing']);
});
