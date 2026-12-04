// RED on the base, GREEN on the fix: the three readings, asked with nothing but what the base's tools export (the tree is the first
// argument after --, so the same file runs against both).   ROUTE_TREE=<tree> npx tsx --test reference/qa-reports/ENG-ROUTE-a/basered.mts
import test from 'node:test';
import assert from 'node:assert/strict';
const T = process.env.ROUTE_TREE!;
await import(`${T}/src/game/headlessDom.ts`);
const { generateAllLevels } = await import(`${T}/src/game/worldsData.ts`);
const { findRoute, RUN } = await import(`${T}/tools/inspect/route.ts`);
const { findBeats, sampleRoute } = await import(`${T}/tools/inspect/beats.ts`);
const { ROOT_SPEED } = await import(`${T}/src/game/rope.ts`);
const { darkRims, litAfter } = await import(`${T}/src/game/gen2/dark.ts`);
const W = 1280, HOLE = 150;
let id = 1;
const wood = (x: number, y: number, width: number, o: object = {}) => ({ id: id++, x, y, width, height: 24, type: 'solid', style: 'branch', ...o });
const cfgOf = (s: string) => generateAllLevels().find((c: any) => c.id === s);
function tower(storeys: number, drop = 340) {
  id = 1;
  const platforms: any[] = [];
  for (let k = 0; k < storeys; k++) { const y = 500 + k * drop; platforms.push(k === storeys - 1 ? wood(0, y, W, { height: 90, style: 'log' }) : k % 2 === 0 ? wood(0, y, W - HOLE) : wood(HOLE, y, W - HOLE)); }
  const lastY = 500 + (storeys - 1) * drop;
  const legs = platforms.map((p, k) => { const right = k % 2 === 0, last = k === storeys - 1; return { entry: { x: k === 0 ? 100 : right ? HOLE - 30 : W - HOLE + 30, y: p.y }, exit: last ? { x: storeys % 2 ? 100 : W - 100, y: p.y } : { x: right ? W - HOLE : HOLE, y: p.y } }; });
  return { config: { ...cfgOf('1-1'), id: 'toy-down', levelWidth: W, levelHeight: lastY + 300, travel: 'down' }, trees: [], platforms, vines: [], ropes: [], enemies: [], boss: null, collectibles: [], spawnX: 100, spawnY: 500, exitTotemX: storeys % 2 ? 100 : W - 100, exitTotemY: lastY, checkpoints: [], zones: [], gen2: { plan: legs.map(() => ({})), tower: { flow: 'down', route: { legs, spawn: { x: 100, y: 500 } }, turns: [] } } };
}
const seconds = (st: any) => { const r = findRoute(st); return { r, t: findBeats(st, r, sampleRoute(r)).total as number }; };

test('a 12-floor tower that travels down takes at least its own walking (11 floors of 980 px at a run)', () => {
  const { t } = seconds(tower(12));
  assert.ok(t > 0.9 * ((11 * 980) / RUN), `${t.toFixed(1)} s for a quick player; the walking alone is ${((11 * 980) / RUN).toFixed(1)} s`);
});
test('a 30-floor tower reads 100 s or more, and the same tower cut to 6 floors reads under 100', () => {
  const full = seconds(tower(30)).t, cut = seconds(tower(6)).t;
  assert.ok(full >= 100, `the full tower reads ${full.toFixed(1)} s`);
  assert.ok(cut < 100 && cut < full / 4, `the cut tower reads ${cut.toFixed(1)} s against ${full.toFixed(1)} s`);
});
test('a 600 px roof root over a floor an ocelot holds costs its creep at the root\'s speed', () => {
  id = 1;
  const floor = wood(0, 600, 3000, { height: 90, style: 'moss_stone' });
  const st: any = { config: { ...cfgOf('3-2'), levelWidth: 3000, levelHeight: 900 }, trees: [], platforms: [floor], vines: [], ropes: [{ id: 1, x0: 1000, x1: 1600, y: 410, g0: 600, g1: 600, required: false, look: 'root', speed: ROOT_SPEED }], enemies: [{ id: 1, type: 'ocelot', x: 1300, y: 560, width: 60, height: 40, patrolMinX: 1100, patrolMaxX: 1500, facing: 1 }], boss: null, collectibles: [], spawnX: 100, spawnY: 600, exitTotemX: 2900, exitTotemY: 600, checkpoints: [], zones: [], proto: { hints: [], covers: [], beats: [], cast: { kinds: ['ocelot'], traps: [] } } };
  const move = findRoute(st).segs.reduce((a: number, s: any) => a + s.dt, 0);
  const least = (2800 - 590) / RUN + 590 / ROOT_SPEED;
  assert.ok(move >= least, `${move.toFixed(1)} s of moving; the walk and the creep take ${least.toFixed(1)} s`);
});
test('two dark rims with sleeping lights out of each other\'s reach cost two stops', () => {
  id = 1;
  const a = wood(0, 500, 400), b = wood(300, 800, 600), c = wood(800, 1100, 600, { height: 90, style: 'log' });
  const lights = [{ id: 1, x: 430, y: 760, r: 190, sleep: true }, { id: 2, x: 930, y: 1060, r: 190, sleep: true }];
  const st: any = { config: { ...cfgOf('3-2'), id: 'toy-dark', levelWidth: 1500, levelHeight: 1700 }, trees: [], platforms: [a, b, c], vines: [], ropes: [], enemies: [], boss: null, collectibles: [], spawnX: 100, spawnY: 500, exitTotemX: 1300, exitTotemY: 1100, checkpoints: [], zones: [{ kind: 'dark', x0: 0, x1: 1500, top: 300, bottom: 1700, lights }], gen2: {} };
  const r = findRoute(st), total = findBeats(st, r, sampleRoute(r)).total as number;
  const waits = darkRims(st).filter((q: any) => q.light?.sleep).reduce((t: number, q: any) => t + litAfter(q.light, q.x, q.y, q.dir), 0);
  const moves = r.segs.reduce((t: number, s: any) => t + s.dt, 0);
  assert.ok(total >= moves + waits - 0.01, `${total.toFixed(2)} s; the moves take ${moves.toFixed(2)} s and the two stops ${waits.toFixed(2)} s`);
});
