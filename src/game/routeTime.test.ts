/** The way he really goes, in seconds (routeTime.ts), held to the bots that play it (castBots, Normal, touch, seeds 1 to 4, 12-23 8:12 PM, on t-w6-scout 9324bd941: all nine levels with their last cures; a level that is laid anew is PLAYED anew here). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { generateAllLevels } from './worldsData.ts';
import { generateStage } from './stageGenerator.ts';
import type { GeneratedStage } from './stageGenerator.ts';
import { FLOOR_TYPICAL, MODEL_FAST, MODEL_TYPICAL, modelStage, playedRoute } from './stageTime.ts';
import { readsStates } from './routeTime.ts';
import { CLAW } from './clawRoot.ts';

const config = (id: string) => generateAllLevels().find((l) => l.id === id)!;
const made = new Map<string, GeneratedStage>(), build = (id: string): GeneratedStage => made.get(id) ?? made.set(id, generateStage(config(id))).get(id)!;
/** the typical bot's runs and the quick one's (s): nobody lifted, every one at the door.
 *  TWO LIMITS, known (the lead, 12-23): 6-2 reads about 40 s SHORT (130 against 173: the waits for the hungry one under him are not in the model), and 6-4, 6-6 and 6-7 read up to 6% LONG
 *  (164 against 155, 149 against 145, 149 against 141). So a level this model passes by less than 6% is played before it is called long enough */
const PLAYED: Record<string, { middle: number[]; expert: number[] }> = {
  '6-1': { middle: [173, 165, 164, 172], expert: [158, 160, 156, 167] },
  '6-2': { middle: [177, 173, 172, 170], expert: [165, 163, 163, 175] },
  '6-4': { middle: [155, 154, 155, 155], expert: [152, 153, 152, 148] },
  '6-6': { middle: [142, 141, 146, 150], expert: [138, 141, 138, 144] },
  '6-7': { middle: [148, 135, 142, 139], expert: [133, 136, 133, 140] },
  '6-8': { middle: [129, 140, 162, 154], expert: [129, 140, 116, 138] },
  '6-9': { middle: [194, 194, 190, 185], expert: [188, 187, 181, 190] },
};

test('a level with claw roots or moving water reads as its bots play it: the typical one no longer than 8% over the bots\' mean and no shorter than 30% under it, the quick one never over the quick bot\'s slowest', () => {
  for (const [id, b] of Object.entries(PLAYED)) {
    const s = build(id), t = modelStage(s, MODEL_TYPICAL).total, f = modelStage(s, MODEL_FAST).total, mean = b.middle.reduce((a, q) => a + q, 0) / b.middle.length;
    assert.ok(readsStates(s), id);
    assert.ok(t <= mean * 1.08 && t >= mean * 0.7, `${id}: ${t.toFixed(0)} s, its bots ${mean.toFixed(0)}`);
    assert.ok(f < t && f <= Math.max(...b.expert), `${id}, the quick one: ${f.toFixed(0)} s, its bots ${b.expert.join(', ')}`);
  }
});

test('nothing else moved: a level with neither keeps the model it had, 4-1 (a live climb) and 4-3 to the thousandth', () => {
  for (const [id, typical, fast] of [['4-1', 137.096, 115.976], ['4-3', 178.743, 156.869]] as const) {
    const s = build(id);
    assert.equal(readsStates(s), false);
    assert.deepEqual([modelStage(s, MODEL_TYPICAL).total.toFixed(3), modelStage(s, MODEL_FAST).total.toFixed(3)], [typical.toFixed(3), fast.toFixed(3)], id);
  }
  const reads = generateAllLevels().filter((l) => l.objectiveType !== 'boss_lair' && readsStates(build(l.id))).map((l) => l.id);
  for (const id of reads) { const s = build(id); assert.ok(s.direct && (s.clawRoots?.length || s.tides?.length || s.tanks?.length), id); }
});

test('he turns the wheels he needs, in an order he can, and pays for the way to each: 6-7', () => {
  const r = playedRoute(build('6-7'))!, water = (r as unknown as { way: string[] }).way.map((l) => Number(/water (\d+)/.exec(l)![1])), seen = [...new Set(water)];
  assert.equal(seen[0], 0, 'from the start, the water as it lies');
  assert.ok(seen.length >= 2, `the water moved ${seen.length - 1} times`);
  // (never back to a state he has left: what he has turned stays turned)
  assert.equal(water.filter((q, i) => i && q !== water[i - 1]).length, seen.length - 1);
});

test('6-8 is climbed: up its trunk by lianas and roots, and the sea it calls carries him last', () => {
  const way = (playedRoute(build('6-8')) as unknown as { way: string[] }).way, y = way.map((l) => Number(/ y (\d+)$/.exec(l)![1]));
  assert.ok(y[0] - Math.min(...y) > 4000, 'from its foot to its crown');
  assert.ok(way.filter((l) => /  v\d+ /.test(l)).length >= 6 && way.some((l) => /  c\d+ /.test(l)), 'lianas, and under a root');
  assert.ok(/water [1-9]/.test(way.at(-1)!), 'the sea is up when he comes to the door');
});

test('a level that IS too short still reads short, and creeping costs what it costs (planted)', () => {
  // (6-2 with its door on the ground he stands on two thirds of the way: the bar is 125 s)
  const s = build('6-2'), at = s.platforms.filter((p) => p.type === 'solid' && p.x < s.exitTotemX * 0.66 && p.width > 200 && p.y === s.exitTotemY).sort((a, b) => b.x - a.x)[0] ?? s.platforms.filter((p) => p.type === 'solid' && p.width > 200 && p.x < s.exitTotemX * 0.66).sort((a, b) => b.x - a.x)[0];
  const cut = modelStage({ ...s, exitTotemX: at.x + at.width / 2, exitTotemY: at.y }, MODEL_TYPICAL).total;
  assert.ok(cut > 20 && cut < FLOOR_TYPICAL, `${cut.toFixed(0)} s`);
  // (and with claws twice as quick under every root it is quicker by what he creeps)
  const quick = modelStage({ ...s, clawRoots: s.clawRoots!.map((r) => ({ ...r, speed: 2 * (r.speed ?? CLAW.speed) })) }, MODEL_TYPICAL).total, is = modelStage(s, MODEL_TYPICAL).total;
  assert.ok(is - quick > 8, `${is.toFixed(0)} s, and ${quick.toFixed(0)}`);
});
