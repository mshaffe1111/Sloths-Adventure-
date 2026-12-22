/**
 * A WAY OF STEPS THAT COME AND GO IS A WAY ON (ENG-W5H 12-22; comesAndGoes.ts, read by the level check and the bots' route). A toy of
 * TWO ROADS: the ground straight on ends at a wall too high for him; a bough over it leads to the great flower, and the steps it opens go on from there.
 *   - as the stage stands at 0 s the tracer finds no way (RED before); with the steps counted as there it does, over the steps, and every
 *     bot is home, no rescue (before: some are rescued)
 *   - PLANTED: the same steps really gone, and a step out of any hop's reach: still 'failed'
 *   - leaf pads by their own rows; a stage with neither is handed back itself, on every shipped direct level
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { MOON_TOY, WALKON_TOY, walkOnToyLayout } from './direct/moonHarness.ts';
import type { DirectLayout, Setting } from './direct/lay.ts';
import { validateStage } from './levelCheck.ts';
import type { Stage } from '../../tools/inspect/stages.ts';

const { castRun, CAST_BOTS } = await import('../../tools/inspect/castBots.ts');
const { findRoute } = await import('../../tools/inspect/route.ts');
const { asIfThere, COMES } = await import('./comesAndGoes.ts');

const moss = (x0: number, x1: number, y: number) => ({ x0, x1, y, style: 'moss_stone' as const });
const twoRoads = (_s: Setting): DirectLayout => ({
  width: 3400, height: 1400, spawn: { x: 160, floor: 1000 }, exit: { x: 3200, floor: 640 },
  beats: [
    { name: 'the start', x0: 0, x1: 800, floors: [moss(0, 400, 1000), moss(400, 500, 925), moss(500, 600, 855), moss(600, 700, 785), moss(700, 800, 855)], flags: [{ x: 300, floor: 1000 }] },
    {
      name: 'two roads', x0: 800, x1: 2500, floors: [moss(800, 900, 925), moss(900, 2500, 1000), { x0: 765, x1: 1400, y: 715, style: 'branch', thin: 26 }],
      moons: [{ x: 1060, floor: 715, follow: true, steps: Array.from({ length: 11 }, (_, i) => ({ x: 1450 + i * 100, y: 715 - 7 * i, w: 100 })) }],
    },
    { name: 'the bank', x0: 2500, x1: 3400, floors: [moss(2500, 3400, 640)], flags: [{ x: 2700, floor: 640 }] },
  ],
});
/** the tracer on the stage as it stands at 0 s, as it was before the rule */
const asItStands = (st: Stage) => { COMES.on = false; try { return findRoute(st); } finally { COMES.on = true; } };
function onToy<X>(id: string, layout: (s: Setting) => DirectLayout, fn: () => X): X {
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(id), fn); } finally { delete DIRECT_LEVELS[id]; setDifficulty('normal'); }
}
const stageOf = (id: string, layout: (s: Setting) => DirectLayout, s: Setting): Stage => onToy(id, layout, () => { setDifficulty(s); return new RealPlay(id, 1).stage as Stage; });
const stepsOf = (st: Stage) => (st as unknown as { proto: { w5: { moons: Array<{ steps: Array<{ x: number; petal?: number; bark?: number }> }> } } }).proto.w5.moons.flatMap((m) => m.steps);

for (const s of ['normal', 'easy'] as const) test(`${s}: two roads: 'failed' as it stands at 0 s, over the steps once they count as there; really gone, or out of reach, stays 'failed'`, (t) => {
  const st = stageOf(MOON_TOY, twoRoads, s);
  assert.equal(asItStands(st).traced, 'failed', 'RED before: the steps are away at 0 s');
  const r = findRoute(asIfThere(st));
  t.diagnostic(`${r.traced}: ${r.segs.map((q) => `${Math.round(q.x0)},${Math.round(q.y0)}>${Math.round(q.x1)},${Math.round(q.y1)}`).join(' ')}`);
  assert.notEqual(r.traced, 'failed');
  assert.ok(r.segs.every((q) => q.x0 < 1450 || Math.max(q.y0, q.y1) < 800), 'by the bough and the steps, not the ground');
  // PLANTED: the steps past the first named by no row (a floor really gone)
  const gone = { ...st, platforms: st.platforms, proto: { ...(st as unknown as { proto: object }).proto, w5: { moons: [{ steps: stepsOf(st).filter((q) => q.x < 1500) }] } } } as unknown as Stage;
  assert.equal(findRoute(asIfThere(gone)).traced, 'failed', 'planted: really gone');
  // PLANTED: the steps of the middle taken 900 px down (no hop reaches it, none leaves it)
  const mid = new Set(stepsOf(st).slice(1, 10).flatMap((q) => [q.petal, q.bark]));
  const far = { ...st, platforms: st.platforms.map((p) => (mid.has(p.id) ? { ...p, y: p.y + 900 } : p)) } as Stage;
  assert.equal(findRoute(asIfThere(far)).traced, 'failed', 'planted: out of reach');
});

test('two roads: every bot, both settings: home by the high road, no rescue; the dark steps and the walk-on trace too', (t) => {
  let red = 0;
  onToy(MOON_TOY, twoRoads, () => {
    for (const bot of Object.keys(CAST_BOTS)) for (const s of Object.keys(CAST_BOTS[bot]) as Setting[]) {
      setDifficulty(s);
      const r = castRun(bot, s, MOON_TOY, 1);
      COMES.on = false;
      const was = castRun(bot, s, MOON_TOY, 1);
      COMES.on = true;
      red += was.rescues;
      t.diagnostic(`${bot} ${s}: ${r.end} ${r.time.toFixed(1)} s, rescues ${r.rescues} | before: ${was.end} ${was.time.toFixed(1)} s, rescues ${was.rescues}`);
      assert.ok(r.pass && r.rescues === 0, `${bot} ${s}: ${r.end}, rescues ${r.rescues}`);
    }
  });
  assert.ok(red > 0, 'RED before: with no way on, bots are lost on the ground road');
  for (const s of ['normal', 'easy'] as const) {
    const st = stageOf(WALKON_TOY, walkOnToyLayout, s);
    assert.equal(asItStands(st).traced, 'failed');
    assert.notEqual(findRoute(asIfThere(st)).traced, 'failed', 'dark and walk-on steps');
  }
});

test('leaf pads by their rows; a stage with no such row is itself, on every shipped direct level', () => {
  const st = { platforms: [{ id: 1, broken: true }, { id: 2, broken: true }], proto: { w5: { web: { groups: [{ pads: [{ plat: 1 }] }] } } } } as unknown as Stage;
  assert.deepEqual(asIfThere(st).platforms.map((p) => p.broken), [false, true]);
  let n = 0;
  for (const id of Object.keys(DIRECT_LEVELS)) for (const s of ['normal', 'easy'] as const) {
    setDifficulty(s);
    const live = new RealPlay(id, 1).stage as Stage;
    // (5-9 is the first live level with leaves and petals: there every one of them stands, as the first line's do, and nothing else moves)
    const w5 = (live as unknown as { proto?: { w5?: { moons?: Array<{ steps: Array<{ petal?: number; bark?: number }> }>; web?: { groups: Array<{ pads: Array<{ plat: number }> }> } } } }).proto?.w5;
    const rows = new Set([...(w5?.moons ?? []).flatMap((m) => m.steps.map((q) => q.bark ?? q.petal)), ...(w5?.web?.groups ?? []).flatMap((g) => g.pads.map((q) => q.plat))]);
    if (!rows.size) assert.equal(asIfThere(live), live, id);
    else {
      const there = asIfThere(live).platforms;
      assert.ok(there.filter((q) => rows.has(q.id)).length === rows.size && there.every((q) => !rows.has(q.id) || !q.broken), `${id} ${s}: a leaf or a petal is not there`);
      const twice = new Set((w5?.moons ?? []).flatMap((m) => m.steps.flatMap((q) => (q.bark !== undefined ? [q.petal] : []))));
      assert.deepEqual(there.filter((q) => !rows.has(q.id) && !twice.has(q.id)), live.platforms.filter((q) => !rows.has(q.id) && !twice.has(q.id)), `${id} ${s}: another floor moved`);
    }
    n++;
  }
  setDifficulty('normal');
  assert.ok(n > 0);
});

test('THE LEVEL CHECK reads them too: the two roads, the dark flower and the walk on have no errors; as they stand at 0 s, and with the steps really gone, it says the shrine cannot be reached', () => {
  for (const s of ['normal', 'easy'] as const) for (const [id, lay] of [[MOON_TOY, twoRoads], [WALKON_TOY, walkOnToyLayout]] as const) {
    const st = stageOf(id, lay, s);
    assert.deepEqual(validateStage(st as never).errors, [], `${id} ${s}`);
    COMES.on = false;
    try { assert.ok(validateStage(st as never).errors.length > 0, `RED before: ${id} ${s}`); } finally { COMES.on = true; }
    const gone = { ...st, proto: { ...(st as unknown as { proto: object }).proto, w5: { moons: [] } } };
    assert.ok(validateStage(gone as never).errors.length > 0, `planted, really gone: ${id} ${s}`);
  }
});
