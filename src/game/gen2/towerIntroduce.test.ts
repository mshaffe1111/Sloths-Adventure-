/**
 * R-165.663 ruling (c), the lead's open gap 12-03: the climb-down introduce (gen2.tower.intro, the first risen way-down trunk met by
 * route, tower.ts introTrunk) is a TEACHING beat, so its storey must be quiet. A roll that lays any of these is refused BY NAME
 * (TowerRefusal), never shipped and never mended silently:
 *   R1 a hurt bed (a pit: 'hurt' piece) on the introduce's storey;
 *   R2 a tip socket within one view of the introduce trunk (one phone screen; the size is the camera rule the tip reach uses);
 *   R3 a first mechanic on its storey (the first piece of a kind the stage has not shown before: here the first crumbling piece);
 *   R4 a closed storey (walled at both ends) with no trunk reaching the storey below.
 *   R5 (ruling (c)/(d), ENG-INTRO31-f, way C) no FULL-rise lesson trunk: the lay capped every risen way-down trunk (the 3-1 Easy shape
 *      101, 101, 101, 71), so there is nothing to teach the climb-down on: (a) no introduce marked at all, or (b) one left on a capped
 *      trunk. Both are refused by name ('no full-rise lesson trunk'). The trunks are found by property (risen at TOWER.rise), never
 *      by a roll's number (D151); the plant caps each to TOWER.rise - 9 (101), its top lowered by what it lost.
 * Each toy builds a real down tower, PLANTS the one defect on the built stage, and hands it to the refuser (`towerIntroduce(st, M)`).
 * On the base nothing refuses: the plant goes through, and the toy is RED by behaviour ("Missing expected exception"). On the fix it
 * throws a TowerRefusal whose message names the cause. R0 is the control: the unplanted stage is never refused (green on both).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import '../headlessDom.ts';
import type { Gen2Stage } from './types.ts';
import * as pipe from './pipeline.ts';
import * as tower from './tower.ts';
import { TowerRefusal } from './tower.ts';
import { towerCfg, upKit } from './toyTower.ts';

const SEEDS = [1, 2, 3];
const M = upKit.manifest;
const down = (seed: number) => pipe.buildGen2Stage({ config: towerCfg('5-93', 'sprint', 'down'), kit: upKit, seed, difficulty: 'normal' });
/** the refuser, wherever the fix puts it (tower.ts next to introTrunk, or pipeline.ts beside tipMisses). Absent on the base: then the
 *  plant goes through and nothing refuses, which is the defect */
type Refuser = (st: Gen2Stage, m: typeof M) => void;
const refuser = ((tower as Record<string, unknown>).towerIntroduce ?? (pipe as Record<string, unknown>).towerIntroduce) as Refuser | undefined;
const judge = (st: Gen2Stage) => { refuser?.(st, M); };
const clone = (st: Gen2Stage): Gen2Stage => structuredClone(st);
/** the run of wood at the introduce's floor that holds its trunk (wood level within 1 px, end to end within 2 px) */
function storey(st: Gen2Stage): { a: number; b: number; y: number } {
  const intro = st.gen2.tower!.intro!;
  const solid = st.platforms.filter((p) => p.type === 'solid' && Math.abs(p.y - intro.y) <= 1);
  let a = intro.x, b = intro.x, grew = true;
  while (grew) {
    grew = false;
    for (const q of solid) if (q.x <= b + 2 && q.x + q.width >= a - 2 && (q.x < a || q.x + q.width > b)) { a = Math.min(a, q.x); b = Math.max(b, q.x + q.width); grew = true; }
  }
  return { a, b, y: intro.y };
}
const refusedFor = (why: RegExp) => (e: unknown) => {
  assert.ok(e instanceof TowerRefusal, `refused as a TowerRefusal, not ${(e as Error)?.name}: ${(e as Error)?.message}`);
  assert.match(e.message, why);
  return true;
};
const intros = SEEDS.map((seed) => ({ seed, st: down(seed) })).filter(({ st }) => st.gen2.tower?.intro);

test('R0 (control): an unplanted down tower with an introduce is never refused for it', () => {
  assert.ok(intros.length === SEEDS.length, `every seed marks an introduce: ${intros.map((q) => q.seed).join(', ')}`);
  for (const { seed, st } of intros) assert.doesNotThrow(() => judge(st), `seed ${seed}`);
});

test('R1: a hurt bed on the introduce\'s storey is refused by name', () => {
  for (const { seed, st } of intros) {
    const p = clone(st), s = storey(p), intro = p.gen2.tower!.intro!;
    const x = intro.x + 60 + 64 <= s.b ? intro.x + 60 : intro.x - 60 - 64;
    p.platforms.push({ ...p.platforms.find((q) => q.type === 'solid')!, id: 990001, x, y: s.y, width: 64, pit: 'hurt' });
    assert.throws(() => judge(p), refusedFor(/introduce.*hurt bed/), `seed ${seed}: hurt bed at x ${x}-${x + 64}, y ${s.y} on the introduce's storey (trunk x ${intro.x})`);
  }
});

test('R2: a tip socket within one view of the introduce trunk is refused by name', () => {
  for (const { seed, st } of intros) {
    const p = clone(st), intro = p.gen2.tower!.intro!;
    const x = intro.x + 100, y = intro.y;
    p.gen2.fills.push({ ...(p.gen2.fills[0] ?? {}), role: 'tip', what: 'toy tip', x, y, unsaid: undefined, socket: 'floor' } as never);
    const hints = ((p.proto as { hints?: unknown[] }).hints ??= []);
    hints.push({ x, text: 'toy tip', band: [y - 200, y + 50] });
    assert.throws(() => judge(p), refusedFor(/introduce.*tip/), `seed ${seed}: tip socket at x ${x}, y ${y}, 100 px from the introduce trunk (x ${intro.x})`);
  }
});

test('R3: a first mechanic on the introduce\'s storey is refused by name', () => {
  for (const { seed, st } of intros) {
    const p = clone(st), s = storey(p), intro = p.gen2.tower!.intro!;
    assert.equal(p.platforms.filter((q) => q.type === 'fragile').length, 0, `seed ${seed}: the toy has no crumbling piece before the plant`);
    const x = intro.x + 60 + 80 <= s.b ? intro.x + 60 : intro.x - 60 - 80;
    p.platforms.push({ ...p.platforms.find((q) => q.type === 'solid')!, id: 990002, x, y: s.y, width: 80, type: 'fragile' });
    assert.throws(() => judge(p), refusedFor(/introduce.*first mechanic/), `seed ${seed}: the stage's first crumbling piece at x ${x}-${x + 80}, y ${s.y} on the introduce's storey`);
  }
});

test('R4: a closed storey with no trunk reaching the storey below is refused by name', () => {
  for (const { seed, st } of intros) {
    const p = clone(st), s = storey(p), intro = p.gen2.tower!.intro!;
    // (every climb trunk standing in the storey stops at its floor: none reaches the storey below)
    for (const v of p.vines) if (v.x > s.a && v.x < s.b && v.topY < s.y && v.bottomY > s.y) v.bottomY = s.y;
    // (and both its ends are walled: tower.ts walledEnd reads a piece over the floor, past a step, reaching below his body's top)
    const wall = p.platforms.find((q) => q.type === 'solid')!;
    p.platforms.push({ ...wall, id: 990003, x: s.a - 30, y: s.y - 400, width: 30, height: 400 }, { ...wall, id: 990004, x: s.b, y: s.y - 400, width: 30, height: 400 });
    assert.ok(tower.walledEnd(p.platforms, s.a, -1, s.y) && tower.walledEnd(p.platforms, s.b, 1, s.y), `seed ${seed}: the plant walls both ends (${s.a}, ${s.b})`);
    assert.throws(() => judge(p), refusedFor(/introduce.*closed storey/), `seed ${seed}: the storey ${s.a}-${s.b} at y ${s.y} is closed and no trunk reaches below it (trunk x ${intro.x})`);
  }
});

/** the plant of R5: the lay's wood capped every full rise (risen TOWER.rise) to TOWER.rise - 9, each top lowered by what it lost */
function capAll(p: Gen2Stage): number[] {
  const capped: number[] = [];
  for (const v of p.vines) if (v.vineType === 'tree_climb' && v.risen && v.risen >= tower.TOWER.rise) {
    const r = tower.TOWER.rise - 9;
    v.topY += v.risen - r; v.risen = r; capped.push(v.id);
  }
  return capped;
}

test('R5a: every risen trunk capped and no introduce marked is refused by name (no full-rise lesson trunk)', () => {
  for (const { seed, st } of intros) {
    const p = clone(st), capped = capAll(p);
    assert.ok(capped.length > 0, `seed ${seed}: the toy has a full rise to cap`);
    delete p.gen2.tower!.intro;
    assert.ok(!p.vines.some((v) => v.risen && v.risen >= tower.TOWER.rise), `seed ${seed}: no full rise is left after the plant`);
    assert.throws(() => judge(p), refusedFor(/no full-rise lesson trunk/), `seed ${seed}: trunks ${capped.join(', ')} capped to ${tower.TOWER.rise - 9}, no introduce marked`);
  }
});

test('R5b: an introduce left on a capped trunk is refused by name (no full-rise lesson trunk)', () => {
  for (const { seed, st } of intros) {
    const p = clone(st), capped = capAll(p), intro = p.gen2.tower!.intro!;
    assert.ok(capped.includes(intro.vine), `seed ${seed}: the introduce trunk ${intro.vine} was a full rise the plant capped`);
    assert.throws(() => judge(p), refusedFor(/no full-rise lesson trunk/), `seed ${seed}: the introduce stays on trunk ${intro.vine}, capped to ${tower.TOWER.rise - 9}`);
  }
});
