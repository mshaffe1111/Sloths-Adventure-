/**
 * ENG-AIRQUICK: the level check's quick answers are the flood's own (airPath.ts plainWay; levelCheck.ts airTold). The check asks "is there
 * air from this ledge to that landing" some 580 times a walk on 1-1 and nearly every answer is a yes, so a plain way is looked for before
 * the air is flooded, and a walk over a world already told reads its answers. Neither may ever say a thing the flood does not.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { airFrom, airWorld, plainWay } from './airPath.ts';
import { flyBound } from './airBound.ts';
import { AIR_TOLD_KEEP, AIR_TOLD_PIECES, airTold, validateStage } from './levelCheck.ts';
import { levelConfig } from './realPlay.ts';
import { generateStage } from './stageGenerator.ts';
import type { Platform } from './types.ts';

const P = (id: number, x: number, y: number, width: number, height: number, type = 'solid'): Platform => ({ id, x, y, width, height, type }) as Platform;
/** a plain repeatable roll (mulberry32) */
const dice = (seed: number) => () => { let t = (seed += 0x6d2b79f5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** every ledge question of a world, asked both ways: how many the plain way answers, how many the flood does, and any it got wrong */
function both(pieces: Platform[], bound: ReturnType<typeof flyBound>, lo: number, hi: number, faults: string[]) {
  const solid = pieces.filter((p) => p.type === 'solid');
  const world = airWorld({ walls: solid.filter((p) => p.height >= 50), lids: solid, half: 16, height: 48, land: bound.land, lo, hi }, pieces);
  // (his flights are told by whole px: a height between two reads the lower, as levelCheck.ts airReach)
  const rise = bound.ledge.top, reach = (dy: number) => bound.ledge.at(Math.floor(dy));
  const bottom = Math.max(...pieces.map((p) => p.y)) + 1;
  const n = { asked: 0, plain: 0, air: 0 };
  for (const a of pieces) {
    const from = { x0: a.x, x1: a.x + a.width, y0: a.y, y1: a.y };
    const lands = airFrom(from, world, rise, reach, bottom, pieces);
    for (const b of pieces) {
      if (a === b || Math.max(b.x - a.x - a.width, a.x - b.x - b.width) > 1200) continue;
      const quick = plainWay(from, b, world, rise, reach), air = lands(b);
      n.asked++;
      if (quick) n.plain++;
      if (air) n.air++;
      if (quick && !air) faults.push(`${JSON.stringify([a.x, a.y, a.width, a.height])} to ${JSON.stringify([b.x, b.y, b.width, b.height])}`);
    }
  }
  return n;
}

test('his reach never grows with height, on either setting, with the help, the leaf or neither (a column within reach at its top is within it all the way down)', () => {
  for (const setting of ['normal', 'easy'] as const) for (const assist of [0, 0.4, 1]) for (const glide of [false, true]) {
    const b = flyBound({ setting, assist, glide });
    for (let d = 420; d > -4000; d--) assert.ok(b.ledge.at(d - 1) >= b.ledge.at(d) - 1e-6, `${setting} ${assist} ${glide}: ${b.ledge.at(d - 1)} at ${d - 1}, ${b.ledge.at(d)} at ${d}`);
  }
});

test('a plain way is never one the flood has not: 600 rolled scenes, whole and broken px, open and walled in', () => {
  const faults: string[] = [], sum = { asked: 0, plain: 0, air: 0 };
  const bounds = [flyBound({ setting: 'normal', assist: 0, glide: false }), flyBound({ setting: 'easy', assist: 1, glide: false }), flyBound({ setting: 'normal', assist: 0, glide: true })];
  for (let s = 0; s < 600; s++) {
    const r = dice(s + 1), px = s % 3 === 0 ? (v: number) => v : Math.round;
    const wide = 500 + 1500 * r(), tall = 300 + 900 * r();
    const pieces: Platform[] = [];
    for (let i = 0, n = 6 + Math.floor(r() * 18); i < n; i++) {
      const wall = r() < 0.5;
      // (walls that stand on edge, slabs, thin ledges; some share an edge or a height, as laid ground does)
      const w = px(wall && r() < 0.5 ? 20 + 60 * r() : 40 + 400 * r()), h = px(wall ? 50 + 500 * r() : 12 + 36 * r());
      const near = pieces.length && r() < 0.4 ? pieces[Math.floor(r() * pieces.length)] : null;
      const x = near ? (r() < 0.5 ? near.x + near.width : near.x) : px(wide * r()), y = near && r() < 0.5 ? near.y : px(tall * r());
      pieces.push(P(i + 1, x, y, w, h, r() < 0.1 ? 'moving' : 'solid'));
    }
    const n = both(pieces, bounds[s % bounds.length], s % 5 === 0 ? 200 : -400, s % 5 === 0 ? wide - 100 : wide + 800, faults);
    sum.asked += n.asked; sum.plain += n.plain; sum.air += n.air;
  }
  console.log(`# ${sum.asked} questions, the flood says yes to ${sum.air}, the plain way to ${sum.plain}; ${sum.asked - sum.air} no`);
  assert.deepEqual(faults.slice(0, 5), [], `${faults.length} wrong`);
  assert.ok(sum.plain > 0.5 * sum.air && sum.asked - sum.air > 0.1 * sum.asked, 'both answers are asked, and the plain way finds most of the yes');
});

test('a plain way is never one the flood has not: built stages', () => {
  const faults: string[] = [], bound = flyBound({ setting: 'normal', assist: 0, glide: false });
  for (const id of ['1-1', '2-4', '3-1', '4-9', '5-3']) {
    const st = generateStage({ ...levelConfig(id), unlocked: true }, 'normal');
    const n = both(st.platforms.filter((p) => !p.broken && p.type !== 'drift'), bound, 60, st.config.levelWidth - 60, faults);
    console.log(`# ${id}: ${n.asked} asked, ${n.air} yes, ${n.plain} by the plain way`);
  }
  assert.deepEqual(faults.slice(0, 5), [], `${faults.length} wrong`);
});

test('a world told is another once anything the air test reads of it differs', () => {
  const pieces = () => [P(1, 0, 500, 200, 400), P(2, 260, 500, 200, 400), P(3, 300, 700, 100, 20)];
  const first = airTold(pieces(), 0, 3000, 'a')!;
  first[1] = 2;
  assert.equal(airTold(pieces(), 0, 3000, 'a'), first, 'the same numbers in new pieces: the same answers');
  const change = (i: number, more: Partial<Platform>) => pieces().map((p, k) => (k === i ? { ...p, ...more } as Platform : p));
  const others: Array<[string, Platform[], number, number, string]> = [
    ['1 px right', change(1, { x: 261 }), 0, 3000, 'a'], ['1 px down', change(1, { y: 501 }), 0, 3000, 'a'], ['1 px wider', change(1, { width: 201 }), 0, 3000, 'a'],
    ['1 px taller', change(1, { height: 401 }), 0, 3000, 'a'], ['not solid', change(1, { type: 'fragile' }), 0, 3000, 'a'], ['it moves', change(1, { type: 'moving' }), 0, 3000, 'a'],
    ['broken', change(1, { broken: true }), 0, 3000, 'a'], ['a boulder', change(1, { push: {} as Platform['push'] }), 0, 3000, 'a'], ['a lift', change(1, { lift: {} as Platform['lift'] }), 0, 3000, 'a'],
    ['one piece more', [...pieces(), P(4, 900, 500, 100, 20)], 0, 3000, 'a'], ['two swapped', [pieces()[1], pieces()[0], pieces()[2]], 0, 3000, 'a'],
    ['the strip\'s start', pieces(), 1, 3000, 'a'], ['the strip\'s end', pieces(), 0, 2999, 'a'], ['the reach', pieces(), 0, 3000, 'b'],
  ];
  for (const [what, ps, lo, hi, reach] of others) {
    airTold(pieces(), 0, 3000, 'a')![1] = 2;
    const t = airTold(ps, lo, hi, reach)!;
    assert.ok(t.every((v) => v === 0), `${what}: nothing told yet`);
  }
  // bounded: the oldest goes, and a world of too many pieces is never kept
  const kept = airTold(pieces(), 0, 3000, 'a')!;
  kept[1] = 2;
  for (let i = 0; i < AIR_TOLD_KEEP; i++) airTold(pieces(), 0, 4000 + i, 'a');
  assert.ok(airTold(pieces(), 0, 3000, 'a')!.every((v) => v === 0), 'dropped, and made again empty');
  assert.equal(airTold(Array.from({ length: AIR_TOLD_PIECES + 1 }, (_, i) => P(i, i * 100, 0, 50, 20)), 0, 3000, 'a'), null);
});

test('a stage checked twice, and checked after others, says the same', () => {
  const stage = (id: string) => generateStage({ ...levelConfig(id), unlocked: true }, 'normal');
  const said = (v: ReturnType<typeof validateStage>) => JSON.stringify({ e: v.errors, r: [...v.reachableIds].sort((a, b) => a - b) });
  const ids = ['1-1', '1-2', '2-4', '3-1', '4-9', '5-3'], stages = ids.map(stage);
  const first = stages.map((s) => said(validateStage(s)));
  assert.deepEqual(stages.map((s) => said(validateStage(s))), first, 'again');
  assert.deepEqual([...stages].reverse().map((s) => said(validateStage(s))).reverse(), first, 'in the other order');
});
