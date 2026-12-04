// npx tsx --test tools/inspect/routeFalls.test.ts
// The route comes DOWN a stage the way he must: ledge to ledge, landing on the first wood under him, at his real fall speed; and it
// creeps a roof root an animal that leaps holds (ENG-ROUTE-a, 12-04). The fault: the level check links two ledges on reach alone (the
// deeper the drop the further it carries; it never asks what lies in the fall's way), and the route read each link as a move, so a
// stage that travels down (3-1) was one 5,955 px hop: 7 s for a quick player where the expert bot takes 269. Toys only: no stage is built.
import test from 'node:test';
import assert from 'node:assert/strict';
import '../../src/game/headlessDom.ts';
import { generateAllLevels } from '../../src/game/worldsData.ts';
import { PHYS } from '../../src/game/physics.ts';
import { ROOT_SPEED } from '../../src/game/rope.ts';
import { GLOW_STILL } from '../../src/game/zones.ts';
import { darkRims, litAfter } from '../../src/game/gen2/dark.ts';
import { findRoute, fallSec, fallsOnto, heldRoots, RUN } from './route.ts';
import { findBeats, sampleRoute } from './beats.ts';
import type { Stage } from './stages.ts';
import type { Platform, Rope, Vine } from '../../src/game/types.ts';

const W = 1280;
let nextId = 1;
const wood = (x: number, y: number, width: number, o: Partial<Platform> = {}): Platform => ({ id: nextId++, x, y, width, height: 24, type: 'solid', style: 'branch', ...o }) as Platform;

/**
 * A toy tower that travels DOWN, laid as 3-1's is (gen2 tower.ts, flow 'down'): `storeys` floors `drop` px apart, each one wall to wall but for a hole at one end
 * (right, then left, then right...), the way down. The start is on the top floor at the far end from its hole; the shrine on the last
 * floor, which has no hole. Nothing but wood: no vines, so the only way is to walk each floor and drop through its hole.
 */
function tower(storeys: number, drop = 340, o: { world?: string } = {}): Stage {
  nextId = 1;
  const cfg = generateAllLevels().find((c) => c.id === (o.world ?? '1-1'))!;
  const HOLE = 150;
  const platforms: Platform[] = [];
  for (let k = 0; k < storeys; k++) {
    const y = 500 + k * drop, last = k === storeys - 1;
    if (last) platforms.push(wood(0, y, W, { height: 90, style: 'log' }));
    else if (k % 2 === 0) platforms.push(wood(0, y, W - HOLE));
    else platforms.push(wood(HOLE, y, W - HOLE));
  }
  const lastY = 500 + (storeys - 1) * drop;
  // (its laid way, as gen2 records a tower's: one leg a floor, in at the end he lands on, out at its hole)
  const legs = platforms.map((p, k) => {
    const y = p.y, right = k % 2 === 0, last = k === storeys - 1;
    const entry = { x: k === 0 ? 100 : right ? HOLE - 30 : W - HOLE + 30, y };
    return { entry, exit: last ? { x: storeys % 2 ? 100 : W - 100, y } : { x: right ? W - HOLE : HOLE, y } };
  });
  return {
    config: { ...cfg, id: 'toy-down', levelWidth: W, levelHeight: lastY + 300, travel: 'down' }, trees: [], platforms, vines: [] as Vine[], ropes: [] as Rope[], enemies: [], boss: null,
    collectibles: [], spawnX: 100, spawnY: 500, exitTotemX: storeys % 2 ? 100 : W - 100, exitTotemY: lastY, checkpoints: [], zones: [],
    gen2: { plan: legs.map(() => ({})), tower: { flow: 'down', route: { legs, spawn: { x: 100, y: 500 } }, turns: [] } },
  } as unknown as Stage;
}
const seconds = (st: Stage) => {
  const r = findRoute(st);
  return { r, t: findBeats(st, r, sampleRoute(r)).total };
};

test('a fall is held to the engine\'s fall cap: 5,955 px takes 6.5 s, not 2.6', () => {
  // (the same number as the model always gave down to the depth where he reaches the cap)
  for (const h of [0, 40, 108, 250]) assert.ok(Math.abs(fallSec(h) - Math.sqrt((2 * h) / 1800)) < 1e-9, `fallSec(${h})`);
  assert.ok(fallSec(5955) > 5955 / PHYS.maxFall, `${fallSec(5955)} s is faster than his fall cap allows`);
  assert.ok(fallSec(5955) < 5955 / PHYS.maxFall + 0.6);
  // (and it never runs backwards)
  for (let h = 0; h < 3000; h += 50) assert.ok(fallSec(h + 50) > fallSec(h));
});

test('a fall off a ledge lands on the first wood under it, never on wood under that', () => {
  const st = tower(4);
  const [top, second, third] = st.platforms;
  const lands = fallsOnto(st, st.platforms, top);
  assert.ok(lands.has(second), 'the floor under the hole is not reached');
  assert.ok(!lands.has(third), 'the fall off the top floor passes through the floor under it');
  assert.equal(lands.size, 1);
});

test('a stage that travels DOWN is walked floor by floor: every storey is stood on, in order', () => {
  const st = tower(12);
  const { r, t } = seconds(st);
  assert.equal(r.traced, 'check');
  const stood = [...new Set(r.segs.filter((s) => s.plat).map((s) => s.plat!.y))];
  assert.deepEqual(stood, st.platforms.map((p) => p.y), 'the route skips a storey');
  // (no move comes down more than one storey)
  const deepest = Math.max(...r.segs.map((s) => s.y1 - s.y0));
  assert.ok(deepest <= 340 + 1, `one move falls ${deepest} px, through a storey`);
  // (its time is the walking and the falls: 11 floors of 980 px or more at a run, 11 falls of 340 px)
  const walk = (11 * (W - 150 - 150)) / RUN, falls = 11 * fallSec(340);
  assert.ok(t > 0.9 * (walk + falls), `${t.toFixed(1)} s is under its own walking and falling (${(walk + falls).toFixed(1)} s)`);
  assert.ok(t < 1.6 * (walk + falls), `${t.toFixed(1)} s`);
});

test('PLANTED: a down stage whose tower is cut short reads short', () => {
  const full = seconds(tower(30)).t, cut = seconds(tower(6)).t;
  assert.ok(full >= 100, `the full tower reads ${full.toFixed(1)} s`);
  assert.ok(cut < 100, `the cut tower reads ${cut.toFixed(1)} s: the length rule would pass a stage a fifth as long`);
  assert.ok(cut < full / 4, `${cut.toFixed(1)} s against ${full.toFixed(1)} s`);
});

test('a jump across a low step to a ledge past it still lands (the arc passes over the step)', () => {
  nextId = 1;
  const st = tower(2);
  // a bank, a low step right after its end, and a ledge past the step, each a little lower: all three are reached from the bank
  const bank = wood(0, 500, 400), step = wood(430, 540, 80), far = wood(560, 560, 300);
  st.platforms = [bank, step, far];
  const lands = fallsOnto(st, st.platforms, bank);
  assert.ok(lands.has(step) && lands.has(far), 'a jump out from the bank no longer reaches past the step');
});

test('a tall block beside a ledge shuts that way down: the fall does not pass through its body', () => {
  nextId = 1;
  const st = tower(2);
  // a ledge with a wall standing past its right end from far over his head to far under his feet, and a floor beyond the wall
  const ledge = wood(200, 500, 300), wall = wood(520, 100, 60, { height: 900, style: 'moss_stone' }), beyond = wood(600, 800, 300), under = wood(100, 800, 420);
  st.platforms = [ledge, wall, beyond, under];
  const lands = fallsOnto(st, st.platforms, ledge);
  assert.ok(lands.has(under), 'the floor under the ledge is not reached');
  assert.ok(!lands.has(beyond), 'the fall passes through the wall');
});

/** a level floor with a roof root over its middle and, when `held`, an ocelot (World 3's prowler, the animal that leaps) on it */
function rootRow(held: boolean): Stage {
  nextId = 1;
  const cfg = generateAllLevels().find((c) => c.id === '3-2')!;
  const floor = wood(0, 600, 3000, { height: 90, style: 'moss_stone' });
  const root: Rope = { id: 1, x0: 1000, x1: 1600, y: 600 - 190, g0: 600, g1: 600, required: false, look: 'root', speed: ROOT_SPEED } as Rope;
  const ocelot = { id: 1, type: 'ocelot', x: 1300, y: 600 - 40, width: 60, height: 40, patrolMinX: 1100, patrolMaxX: 1500, facing: 1 };
  return {
    config: { ...cfg, levelWidth: 3000, levelHeight: 900 }, trees: [], platforms: [floor], vines: [], ropes: [root], enemies: held ? [ocelot] : [], boss: null,
    collectibles: [], spawnX: 100, spawnY: 600, exitTotemX: 2900, exitTotemY: 600, checkpoints: [], zones: [],
    proto: { hints: [], covers: [], beats: [], ...(held ? { cast: { kinds: ['ocelot'], traps: [] } } : {}) },
  } as unknown as Stage;
}

test('a roof root over a floor an animal that leaps holds is crept at the root\'s speed, not walked under', () => {
  const st = rootRow(true);
  assert.equal(heldRoots(st).length, 1);
  const r = findRoute(st);
  const creep = r.segs.filter((s) => s.kind === 'creep');
  assert.equal(creep.length, 1, 'no creep along the root');
  assert.deepEqual([Math.round(creep[0].x0), Math.round(creep[0].x1)], [1010, 1600]);
  assert.ok(creep[0].dt >= 590 / ROOT_SPEED, `the creep takes ${creep[0].dt.toFixed(1)} s: faster than the root's ${ROOT_SPEED} px/s`);
  // (the way's line is the same: only its clock moved. The walk alone was 2,800 px at a run)
  const line = r.segs.reduce((a, s) => a + Math.abs(s.x1 - s.x0), 0);
  assert.equal(Math.round(line), 2800);
  const t = r.segs.reduce((a, s) => a + s.dt, 0);
  assert.ok(t > 2800 / RUN + 590 / ROOT_SPEED - 590 / RUN, `${t.toFixed(1)} s: the creep counted as nothing`);
  // (and it is a beat: he is busy for the whole creep)
  const beats = findBeats(st, r, sampleRoute(r)).beats;
  assert.ok(beats.some((b) => /roof root/.test(b.what) && b.act >= 590 / ROOT_SPEED));
});

test('a roof root nobody holds is walked under at a run, as the bots walk it', () => {
  const st = rootRow(false);
  assert.equal(heldRoots(st).length, 0);
  const r = findRoute(st);
  assert.equal(r.segs.filter((s) => s.kind === 'creep').length, 0);
  assert.ok(Math.abs(r.segs.reduce((a, s) => a + s.dt, 0) - 2800 / RUN) < 0.01);
});

/**
 * Three ledges going down in the glowworms' dark, on a stage gen2 laid: a rim, a landing 300 px under it with a sleeping light over it,
 * and a second landing `step` px under that with a sleeping light of its own. A stop at the first rim wakes every sleeping light in its
 * reach (zones.ts GLOW_REACH: 420 px down from his feet): the second one too when `step` is small, never when it is deep.
 */
function darkStair(step: number): Stage {
  nextId = 1;
  const cfg = generateAllLevels().find((c) => c.id === '3-2')!;
  const a = wood(0, 500, 400), b = wood(300, 800, 600), c = wood(800, 800 + step, 600, { height: 90, style: 'log' });
  const lights = [{ id: 1, x: 430, y: 760, r: 190, sleep: true }, { id: 2, x: 930, y: 800 + step - 40, r: 190, sleep: true }];
  return {
    config: { ...cfg, id: 'toy-dark', levelWidth: 1500, levelHeight: 1400 + step }, trees: [], platforms: [a, b, c], vines: [], ropes: [], enemies: [], boss: null,
    collectibles: [], spawnX: 100, spawnY: 500, exitTotemX: 1300, exitTotemY: 800 + step, checkpoints: [],
    zones: [{ kind: 'dark', x0: 0, x1: 1500, top: 300, bottom: 1400 + step, lights }], gen2: {},
  } as unknown as Stage;
}

test('in the glowworms\' dark he stands at a rim until the landing\'s light wakes; a light an earlier stop woke costs nothing', () => {
  const deep = darkStair(300);
  const rims = darkRims(deep as never).filter((r) => r.light?.sleep);
  assert.equal(rims.length, 2, 'the toy has no two dark rims with sleeping lights');
  const beatsOf = (st: Stage) => { const r = findRoute(st); return { r, br: findBeats(st, r, sampleRoute(r)) }; };
  const d = beatsOf(deep);
  const stops = d.br.beats.filter((x) => /dark rim/.test(x.what));
  assert.equal(stops.length, 2, 'a stop at each rim: the second light is out of the first stop\'s reach');
  for (const x of stops) assert.ok(x.dur >= GLOW_STILL, `a stop of ${x.dur} s: the glowworms take ${GLOW_STILL} s of stillness to wake`);
  const waits = rims.reduce((t, r) => t + litAfter(r.light!, r.x, r.y, r.dir), 0);
  const moves = d.r.segs.reduce((t, x) => t + x.dt, 0);
  assert.ok(d.br.total >= moves + waits - 0.01, `${d.br.total.toFixed(2)} s: the stops (${waits.toFixed(2)} s) are not in the stage's time`);
  // (a shallow second step: its light is inside the first stop's reach, so one stop serves both)
  const near = beatsOf(darkStair(80));
  assert.equal(darkRims(darkStair(80) as never).filter((r) => r.light?.sleep).length, 2);
  assert.equal(near.br.beats.filter((x) => /dark rim/.test(x.what)).length, 1, 'he stood again for a light his first stop woke');
});
