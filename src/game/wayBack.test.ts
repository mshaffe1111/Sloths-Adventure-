/** IS THERE A WAY BACK (wayBack.ts, ENG-W6HERD; the lead 12-24): a floor he falls to and never leaves is named by the level check, and one he does leave is not; held against the engine */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { setDifficulty } from './difficulty.ts';
import { generateAllLevels } from './worldsData.ts';
import { generateStage, type GeneratedStage } from './stageGenerator.ts';
import { validateStage, type CheckGraph } from './levelCheck.ts';
import { RealPlay } from './realPlay.ts';
import type { Platform, Vine } from './types.ts';

const cfg = (id: string) => generateAllLevels().find((l) => l.id === id)!, F = 1000;
const box = (id: number, x0: number, x1: number, down: number, height = 40, more: Partial<Platform> = {}): Platform => ({ id, x: x0, y: F + down, width: x1 - x0, height, type: 'solid', style: 'moss_stone', ...more }) as Platform;
/** a bare level: he comes in at 200, his road runs to the door at 1,800, over a pit from 800 to 1,040 with a floor `deep` under it and rock on both sides */
const pit = (deep: number, more: Platform[] = [], vines: Vine[] = [], also: object = {}): GeneratedStage => ({ config: { ...cfg('3-3'), levelWidth: 2000, levelHeight: 2400 }, trees: [], platforms: [box(1, 0, 800, 0, 1000), box(2, 960, 2000, 0, 1000), box(3, 800, 960, deep, 1000 - deep), ...more], vines, ropes: [], enemies: [], collectibles: [], checkpoints: [], spawnX: 200, spawnY: F, exitTotemX: 1800, exitTotemY: F, waterY: 2300, ...also }) as unknown as GeneratedStage;
const said = (st: GeneratedStage) => validateStage(st).errors.filter((e) => e.startsWith('no way back')), errors = (st: GeneratedStage) => validateStage(st).errors;
const NOTHING = { platforms: [box(1, 0, 800, 0, 1000), box(2, 960, 2000, 0, 1000)] };
const vine = (x: number, top: number, bottom: number) => ({ id: 1, x, topY: F + top, bottomY: F + bottom, vineType: 'tree_climb', width: 20 }) as unknown as Vine;

const graph = (st: GeneratedStage): CheckGraph => { let g: CheckGraph | undefined; validateStage(st, { inspect: (q) => { g = q; } }); return g!; };
const door = (st: GeneratedStage, g: CheckGraph) => g.plats.filter((p) => st.exitTotemX >= p.x && st.exitTotemX <= p.x + p.width && Math.abs(p.y - st.exitTotemY) < 6 && g.seen.has(g.key(p))).map((p) => g.key(p));

test('a pit he falls into and cannot leave is named, with where it is and where he falls from; the road over it is no part of the question', () => {
  for (const deep of [300, 400, 700]) { const e = errors(pit(deep)); assert.equal(e.length, 1, `${e}`); assert.match(e[0], new RegExp(`^no way back from the floor x 800-960, y ${F + deep}: he falls there from the floor x (20-800|960-1980), y ${F}, and nothing leads`)); }
  // (two floors down there, one lower than the other: both)
  assert.equal(said(pit(700, [box(4, 800, 880, 500, 200)])).length, 2);
});

test('no pit: whatever brings him out of it, or puts him back at a flag, or lets nobody in', () => {
  for (const [say, st] of [
    ['low enough', pit(100)], ['a step half way up', pit(300, [box(4, 830, 930, 150)])], ['a vine out of it', pit(400, [], [vine(840, -20, 380)])], ['nothing under it', pit(400, [], [], NOTHING)],
    ['water over its floor', pit(400, [], [], { waterY: F + 300 })], ['a pool in it', pit(400, [], [], { openWater: [{ kind: 'gray', x0: 800, x1: 960, y: F + 200, bed: F + 400 }] })], ['warm air', pit(400, [], [], { updrafts: [{ x0: 820, x1: 940, top: F - 40, bottom: F + 400 }] })],
    ['an end down there with nothing past it', pit(400, [], [], { platforms: [...NOTHING.platforms, box(3, 800, 900, 400, 60)] })], ['a lid on it', pit(400, [box(4, 800, 960, 0)])], ['rock right on its floor', pit(400, [box(4, 800, 960, 370, 30)], [], {})],
  ] as const) if (say !== 'rock right on its floor') assert.deepEqual(said(st), [], say); else assert.deepEqual(said(st).map((e) => /y (\d+):/.exec(e)?.[1]), [`${F + 370}`], `${say}: that one is the floor`);
  // (each of them is what does it: with it out of his reach he is held again)
  for (const [say, st] of [['a step too low to help', pit(500, [box(4, 830, 930, 420)])], ['a vine too high', pit(700, [], [vine(840, -20, 200)])], ['water under it', pit(400, [], [], { waterY: F + 900 })], ['warm air beside it', pit(400, [], [], { updrafts: [{ x0: 1300, x1: 1400, top: F - 40, bottom: F + 400 }] })]] as const) assert.ok(said(st).length, say);
});

test('a floor under another one that he cannot fall to is none of it: down the outside of a wall he does not get over, under a roof', () => {
  // (rock between the road and a chamber beside it, its floor lower: the road has no way in)
  const shut = pit(400, [box(4, 800, 960, 0, 40), box(5, 820, 940, 200)]); assert.deepEqual(said(shut), []);
});

test('a deep place he cannot get into is none: behind a wall he would have to rise to again from under another, and under a slab he would have to fall out of from inside (7-1 and 7-2 had both, and no play of the engine came there)', () => {
  const st = (platforms: Platform[]) => ({ ...pit(400), platforms, exitTotemX: 500 }) as GeneratedStage, links = (q: GeneratedStage, to: number) => { const g = graph(q); return [...g.adj.values()].some((all) => all.has(`p${to}`)); };
  // (off the ledge, under the wall that hangs, up over the one that stands, and down on to the floor that runs on under all of it. With the hanging one gone he does get over, and is held)
  const hangs = box(7, 800, 850, -400, 520), under = [box(1, 0, 600, 0, 1000), box(10, 600, 700, 0, 24), box(2, 600, 920, 250, 40), box(6, 600, 700, 125, 24), box(8, 920, 980, -50, 340), box(3, 600, 1300, 700, 300), box(9, 1300, 1360, -700, 1700)];
  assert.ok(links(st([...under, hangs]), 3), 'the map does let him in'); assert.deepEqual(said(st([...under, hangs])), []); assert.equal(said(st(under)).length, 1);
  // (a wall's top right under a slab, a floor behind it. With the slab begun further on there is a way in between)
  const slab = (x0: number) => [box(1, 0, 800, 0, 1000), box(2, 800, 1000, 150, 850), box(4, 1000, 1060, 14, 986), box(5, x0, 1500, 0, 44), box(3, 1060, 1500, 800, 200), box(9, 1500, 1560, -700, 1700)];
  assert.ok(links(st(slab(1000)), 3), 'the map does let him in'); assert.deepEqual(said(st(slab(1000))), []); assert.equal(said(st(slab(1160))).length, 1);
  // (but a road that itself goes in there is taken at its word, and what lies beside it is asked: here the door is behind the slab, and before the door a pit)
  const past = { ...st([...slab(1000).filter((p) => p.id !== 3 && p.id !== 5 && p.id !== 9), box(5, 1000, 1900, 0, 44), box(9, 1900, 1960, -700, 1700), box(3, 1060, 1300, 800, 500), box(11, 1300, 1440, 1150, 100), box(12, 1440, 1900, 800, 500)]), exitTotemX: 1700, exitTotemY: F + 800 }; assert.equal(errors(past).length, 1); assert.match(errors(past)[0], /^no way back from the floor x 1300-1440, y 2150/);
});

test('what holds him by its own rule is taken by name, and only right where it is: his own chair in its shaft, the great face over its own, the two who hand him up', () => {
  const chair = (x: number, animal: number | null = null, down: number | undefined = 40) => ({ loneChairs: [{ x, y: F - 40, animal, down }] }), face = (x: number) => ({ golemBrow: { x, y: F } }), two = (x: number, floor = F + 400) => ({ twoBodies: { x, floor } });
  const deep = (also: object) => said(pit(400, [], [], also)).length;
  assert.equal(deep(chair(880)), 0); for (const [say, c] of [['far off', chair(1500)], ["an animal's", chair(880, 7)], ['one that never goes down', { loneChairs: [{ x: 880, y: F - 40, animal: null }] }]] as const) assert.equal(deep(c), 1, say);
  assert.equal(deep(face(880)), 0); assert.equal(deep(face(1700)), 1); assert.equal(deep(two(880)), 0); assert.equal(deep(two(1500)), 1); assert.equal(deep(two(880, F)), 1);
});

test('held against the engine, depth by depth, both settings: where he gets out in play the check never says he is held; and it says so from 250 px down', () => {
  for (const s of ['normal', 'easy'] as const) {
    setDifficulty(s);
    const r = new RealPlay('5-2', 1), dice = (n: number) => () => { n = (n * 1103515245 + 12345) & 0x7fffffff; return n / 0x7fffffff; };
    for (let deep = 60; deep <= 320; deep += 20) {
      const st = pit(deep); r.bare([...st.platforms]); let out = false;
      for (let seed = 1; seed <= 14 && !out; seed++) { const d = dice(seed * 77); r.put(820 + d() * 120, F + deep); for (let k = 0, dir = d() < 0.5 ? -1 : 1; k < 300 && !out; dir = -dir) { const second = 5 + Math.floor(d() * 14), long = 20 + Math.floor(d() * 25); for (let i = 0; i < long && !out; i++, k++) { r.frame({ ...(dir > 0 ? { right: true } : { left: true }), jump: true, press: i === 0 || i === second }); out = r.p.grounded && r.p.y < F + deep - 40; } } }
      const held = said(st).length > 0; assert.ok(!(out && held), `${s}, ${deep} px: he is out, and the check says he is held`); if (deep >= 250) assert.ok(held, `${s}, ${deep} px`);
    }
  }
  setDifficulty('normal');
});


test("5-9 has a pit under its rock that nobody can get into, and the check says nothing of it: World 5's rooms let him out by their door alone. Its rooms taken away, it is named", () => {
  for (const s of ['normal', 'easy'] as const) {
    const st = generateStage(cfg('5-9'), s) as GeneratedStage & { proto: { w5: { rooms: { rooms: Array<{ x0: number }> } } } }; assert.deepEqual(errors(st), []);
    const g = graph({ ...st, proto: { ...st.proto, w5: { ...st.proto.w5, rooms: { ...st.proto.w5.rooms, rooms: [] } } } } as never); assert.ok(g.noWayBack(door(st, g)).some((h) => h.p.x === 3890 && h.p.width === 230), s);
    // (the engine: he walks to the rock beside the floor before it, and no two jumps carry him on. PUT 8 px into the rock he went right through it, and I took the pit for a trap)
    setDifficulty(s); const r = new RealPlay('5-9', 1), from = st.platforms.find((p) => p.x + p.width === 3130 && p.height === 40)!, ends = new Set<number>(); r.safe = false;
    for (let second = 6; second <= 30; second += 3) { r.put(3060, from.y); for (let k = 0; k < 60; k++) r.frame({ right: true }); assert.ok(r.p.x < 3130 - 16); for (let k = 0; k < 90; k++) r.frame({ right: true, press: k === 0 || k === second, jump: k < 8 || k >= second }); ends.add(r.standingOn); }
    assert.deepEqual([...ends], [from.id]);
  }
  setDifficulty('normal');
});

test('who proves something puts him where he can be: inside a rock is refused, loudly, for there he walks right through it; 19 px before a face he is clear, and on its top', () => {
  setDifficulty('normal'); const r = new RealPlay('5-2', 1); r.bare([box(1, 0, 1000, 0, 300), box(2, 500, 1000, -400, 400), box(3, 200, 300, -30, 30)]);
  for (const x of [500, 490, 484, 700, 1000]) assert.throws(() => r.put(x, F), /inside a rock \(platform 2, x 500-1000/, `${x}`);
  for (const [x, y] of [[481, F], [100, F], [250, F - 30], [600, F - 400], [250, F]]) { r.put(x, y); assert.deepEqual([Math.round(r.p.x), Math.round(r.p.y)], [x, y]); }
  // (why: from in there nothing stops him; from outside it does)
  r.stand(492, F); for (let k = 0; k < 40; k++) r.frame({ right: true }); assert.ok(r.p.x > 560, `${r.p.x}`); r.put(440, F); for (let k = 0; k < 40; k++) r.frame({ right: true }); assert.ok(r.p.x <= 482, `${r.p.x}`);
});

test("6-7's pocket as it was live (a level of many walks, tideCheck.ts asks it of each): the plank that mends it taken out, the check names that place, once, and nothing else", () => {
  // (40 s: 49 walks. With the plank it says nothing: levels.test.ts)
  const st = generateStage(cfg('6-7'), 'normal'), left = st.platforms.filter((p) => !(p.x < 5568 && p.x + p.width > 5416 && p.y > 1230 && p.y < 1500)); assert.equal(left.length, st.platforms.length - 1, 'the plank');
  const e = validateStage({ ...st, platforms: left }).errors; assert.equal(e.length, 1, `${e}`); assert.match(e[0], /^no way back from the floor x 5416-5568, y 1500: he falls there from the floor x 5416-5498, y 1230, /);
});
