/** The level check on 7-8's tower (waysCheck.ts, ENG-BOTS2): it comes up by his friend's stones, each only while the engine has it out; what is planted wrong it names. */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { FOOT, FOOT_TOY, footLayout } from './direct/footHarness.ts';
import { layDirect } from './direct/lay.ts';
import { CROSSINGS } from './direct/level78.ts';
import { validateStage, walkUnderSlots, type CheckGraph } from './levelCheck.ts';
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

/** the foot's toy (7-43), one storey; `f`: its platforms and its row changed */
const foot = (f: Parameters<typeof planted>[1] = () => {}) => planted(layDirect(threadFixtureLevel(FOOT_TOY), footLayout('normal'), 'normal'), f);
const P = (id: number, x0: number, x1: number, up: number) => ({ id, x: x0, y: FOOT.foot - up, width: x1 - x0, height: 24, type: 'solid' }) as GeneratedStage['platforms'][number];
test('planted: whoever comes by the last face untrodden and over the wall is shut in with his friend, if that lies too deep to hop out of; and it is named', () => {
  // (flown on 7-8, 12-24: up the last stair, over the wall, and down to his friend's floor. Its cure is the level's; here the toy, whose shaft is 160 deep, and planted 300)
  assert.deepEqual(errors(foot()), []);
  const e = errors(foot((r, st) => { const y = FOOT.y(FOOT.his), low = FOOT.y(100); r.stands = r.stands.map((q) => (q.id === 'in1' ? { ...q, floor: low } : q)); for (const p of st.platforms) if (p.y === y && p.x >= FOOT.x(340)) p.y = low; }));
  assert.ok(e.length > 0 && e.every((q) => /^with his friend at 'in1'.* there is no way on from floor/.test(q)), e.join('\n'));
});

test('a walk-under slot counts on a floor he comes to, and only there; the top of a shut window is no floor', () => {
  const slots = (st: GeneratedStage) => validateStage(st).errors.filter((e) => /walk-under slot/.test(e)).length;
  // (a step up, a ledge, and the next 60 over it with 180 px of air beside: walked in under. The same pair 100 higher, no step to it: nobody comes there)
  const pair = (up: number) => [P(9001, 110, 190, up), P(9002, 195, 275, up + 60)], near = foot((_, st) => { st.platforms.push(P(9000, 20, 100, 90), ...pair(180)); }), far = foot((_, st) => { st.platforms.push(...pair(280)); });
  assert.deepEqual([slots(foot()), slots(near), slots(far)], [0, 1, 0]);
  assert.equal(walkUnderSlots(far).length, 1, 'the rule itself sees that one too: it is only that he never stands there');
  for (const s of ['normal', 'easy'] as const) assert.ok(!validateStage(TOWER[s]).errors.some((e) => / y4775,| y2090,| y1130,/.test(e)));
  // (and without its rows the tower cannot be climbed)
  assert.ok(errors({ ...TOWER.normal, ways: [] }).some((e) => /is not reachable/.test(e)));
});
