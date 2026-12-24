/** The level check on 7-8's tower (waysCheck.ts, ENG-BOTS2): it comes up by his friend's stones, each only while the engine has it out; what is planted wrong it names. */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { FOOT_TOY, footLayout } from './direct/footHarness.ts';
import { layDirect } from './direct/lay.ts';
import { CROSSINGS } from './direct/level78.ts';
import { validateStage, type CheckGraph } from './levelCheck.ts';
import { generateStage, type GeneratedStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import type { WaysLaid } from './twoWays.ts';

type Mutable<T> = { -readonly [K in keyof T]: T[K] };
const errors = (st: GeneratedStage): string[] => validateStage(st, { slots: false }).errors;
/** the stage with its laid ways changed (after waysFaults: that is the rows' own check, this is the level's) */
const planted = (st: GeneratedStage, f: (r: Mutable<WaysLaid>, st: GeneratedStage) => void): GeneratedStage => { const c = { ...structuredClone({ ways: st.ways, platforms: st.platforms }) } as Pick<GeneratedStage, 'ways' | 'platforms'>, out = { ...st, ...c }; f(out.ways![0] as Mutable<WaysLaid>, out); return out; };
const stuck = (e: readonly string[]): string => e.find((q) => q.startsWith('exit platform')) ?? '';
/** as the game builds it */
const made = (s: 'normal' | 'easy') => generateStage({ ...generateAllLevels().find((l) => l.id === '7-8')!, unlocked: true } as never, s);
const TOWER = { normal: made('normal'), easy: made('easy') };

test('7-8 from its foot to the door on both settings, by his friend\'s stones: the door, every flag, heart and flower', () => {
  for (const s of ['normal', 'easy'] as const) assert.deepEqual(errors(TOWER[s]).filter((e) => /reach|platform|floor under/.test(e)), [], s);
  assert.deepEqual(errors(layDirect(threadFixtureLevel(FOOT_TOY), footLayout('normal'), 'normal')), []);
});

test('each stone is there only while it is: none before his friend stands at it and Pokey has knocked at its spot, and for good only once his friend has gone on', () => {
  let g: CheckGraph | undefined;
  const st = TOWER.normal, r = st.ways![0];
  validateStage(st, { slots: false, inspect: (x) => (g = x) });
  const walks = g!.states!, rank = (id: string) => r.stands.findIndex((q) => q.id === id), has = (w: CheckGraph, i: number) => w.plats.some((p) => p.id === r.stoneIds[i] && !p.broken);
  // (how he came into each walk: the last thing done)
  const by = new Map<number, string>(); for (const w of walks) for (const o of w.opens) if (!by.has(o.to)) by.set(o.to, o.name);
  assert.ok(!r.stones.some((_, i) => has(walks[0].g!, i)), 'at the start not one is out');
  let calls = 0;
  for (const [k, name] of by) {
    const m = /^stone '(.*)' is called$/.exec(name), i = m ? r.stones.findIndex((q) => q.id === m[1]) : -1;
    if (i < 0) continue;
    calls++;
    const w = walks[k].g!;
    r.stones.forEach((q, j) => assert.equal(has(w, j), j === i || rank(q.by) < rank(r.stones[i].by), `with ${m![1]} called, ${q.id}`));
    // (and he stands at its spot as it comes)
    assert.ok(walks.some((v) => v.opens.some((o) => o.to === k && o.at.x === r.stones[i].spot.x && Math.abs(o.at.y - r.stones[i].spot.floor) < 1)));
  }
  assert.equal(calls, r.stones.length, 'every stone was called');
});

test('planted: a stone taken out, a spot he cannot come to, one his friend is not there for, a face he cannot come to: no door, and it says how far his friend came', () => {
  for (const s of ['normal', 'easy'] as const) {
    const k = 3, no = (f: Parameters<typeof planted>[1]) => stuck(errors(planted(TOWER[s], f)));
    assert.match(no((r) => { r.stones = r.stones.filter((_, i) => i !== k); r.stoneIds = r.stoneIds.filter((_, i) => i !== k); }), /is not reachable: his friend never leaves 's3'/);
    assert.match(no((r) => { r.stones = r.stones.map((q, i) => (i === k ? { ...q, spot: { ...q.spot, floor: q.spot.floor - 200 } } : q)); }), /never leaves 's3'/);
    assert.match(no((r) => { r.stones = r.stones.map((q, i) => (i === k ? { ...q, by: 's4' } : q)); }), /never leaves 's3'/);
    assert.match(no((r) => { r.treads = r.treads.map((q) => (q.id === `T${k}` ? { ...q, floor: q.floor - 200 } : q)); }), /never leaves 's3'/);
  }
});

test('planted: a window that is rock from the start makes the door unreachable, at each of the four', () => {
  for (const [n, i] of CROSSINGS.entries()) {
    const e = stuck(errors(planted(TOWER.normal, (r, st) => { const c = r.changes[n + 1].shut!; st.platforms.push({ ...st.platforms[0], id: 9000, x: c.x0, y: c.y, width: c.x1 - c.x0, height: r.changes[n + 1].floor - c.y } as GeneratedStage['platforms'][number]); })));
    assert.match(e, new RegExp(`never leaves '(window ${i}|s${i - 1})'`), `window ${i}`);
  }
});

test('planted: whoever can come by the last face untrodden and over the top is shut in with his friend, and it is named; a face he cannot come by is none', () => {
  const at = (x0: number, x1: number) => errors(planted(TOWER.normal, (r) => { r.treads = r.treads.map((q) => (q.id === 'T14' ? { ...q, x0, x1 } : q)); })).filter((e) => /no way on/.test(e));
  // (flown, 12-24: from the last stone to the floor's right end, up the stair and over the wall: his friend's floor lies far down, the window under it is shut)
  assert.ok(at(470, 530).some((e) => /his friend at 's14'.*y 1040/.test(e)), at(470, 530).join('\n'));
});

test('a walk-under slot counts on a floor he comes to while it stands so, and a stage without a tower is not its business', () => {
  const all = validateStage(TOWER.normal).errors.filter((e) => /walk-under slot/.test(e)), bare = validateStage({ ...TOWER.normal, ways: undefined }).errors.filter((e) => /walk-under slot/.test(e));
  assert.equal(new Set(all).size, all.length);
  // (bare, his friend's floors lie at the foot for good and no stone is out: a slot under a stone it cannot see)
  assert.ok(!all.some((e) => / y4775,| y2090,| y1130,/.test(e)), 'the top of a shut window is under rock: no floor');
  assert.ok(bare.length > 0 && validateStage({ ...TOWER.normal, ways: [] }, { slots: false }).errors.some((e) => /is not reachable/.test(e)), 'and without its rows the tower cannot be climbed');
});
