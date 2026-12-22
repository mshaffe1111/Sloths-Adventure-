/**
 * THE LIGHT OF WORLD 5 BY HIS X (ENG-LIGHT; w5LightRow.ts, laid by lay.ts DirectLayout.light, stepped by w5Play.ts, toy 5-80):
 *   a. the rule: at a stop's x the light is its mood; it arrives over at least 1200 px; walking back brings the last one back the same
 *   b. a hop or a knock never flickers it: the shown light only ever moves toward his place, a little a frame
 *   c. two backdrops at a time, and the pair never thrashes at a stop
 *   d. the passage carries no more full-screen layers than the gold afternoon, at any point of it
 *   e. the maker refuses a bad row (each fault planted)
 *   f. in the engine: 'light:dusk' comes once, when he first walks into the dusk; the firefly that waits for it waits; a stage with no row
 *      has no light row's anything
 *   g. every bot, both settings, 5-80 to the shrine unrescued
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect } from './direct/lay.ts';
import { DUSK_ROW as D, DUSK_TOY, duskToyLayout } from './direct/lightHarness.ts';
import { rowsToyLayout, ROWS_TOY } from './direct/rowsHarness.ts';
import { withFixtureConfig, RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { LIGHT, lightAt, lightFaults, lightMix, newLight, overThenOut, passOver, passPart, stepLight, type LightMoment, type LightStop } from './w5LightRow.ts';
import { lightBackdrop, MOOD_LOOK } from './w5LightLook.ts';

const { castRun, CAST_BOTS } = await import('../../tools/inspect/castBots.ts');
const DT = 1 / 30;
const ROW: LightStop[] = [{ x: 0, mood: 'gold' }, { x: 3000, mood: 'dusk' }, { x: 6000, mood: 'gold' }];

test('a. at a stop the light is its mood; it arrives over at least 1200 px of walking, both ways the same', () => {
  assert.equal(lightAt(ROW, 0), 0);
  assert.equal(lightAt(ROW, 3000 - LIGHT.over), 0);
  assert.equal(lightAt(ROW, 3000 - LIGHT.over / 2), 0.5);
  assert.equal(lightAt(ROW, 3000), 1);
  assert.equal(lightAt(ROW, 6000 - LIGHT.over), 1);
  assert.equal(lightAt(ROW, 9999), 2);
  for (let x = 1; x < 7000; x++) assert.ok(lightAt(ROW, x) >= lightAt(ROW, x - 1) && lightAt(ROW, x) - lightAt(ROW, x - 1) <= 1 / LIGHT.min + 1e-9, `at ${x}`);
  assert.deepEqual(lightMix(ROW, 1), { a: 'dusk', b: 'gold', k: 0 });
  assert.deepEqual(lightMix(ROW, 2), { a: 'gold', b: 'gold', k: 0 });
  // (a nearer stop takes less, never under the least)
  assert.equal(passOver([{ x: 0, mood: 'gold' }, { x: 1700, mood: 'dusk' }], 1), 1300);
});

test('b. a hop to and fro moves the shown light by less than he moved, and it settles where he stands', () => {
  let st = newLight(ROW, 2200);
  const from = st.s;
  let most = 0;
  for (let i = 0; i < 15; i++) { st = stepLight(ROW, st, 2360, DT); most = Math.max(most, st.s - from); }
  for (let i = 0; i < 15; i++) st = stepLight(ROW, st, 2200, DT);
  assert.ok(most < 160 / LIGHT.over * 0.6, `moved ${most}`);
  for (let i = 0; i < 300; i++) st = stepLight(ROW, st, 2200, DT);
  assert.equal(st.s, lightAt(ROW, 2200));
  // (and in one frame never more than a twentieth of the passage, short of a restart, which shows its own light at once)
  assert.ok(Math.abs(stepLight(ROW, newLight(ROW, 3000), 1400, DT).s - 1) < 0.05);
  assert.equal(stepLight(ROW, newLight(ROW, 6000), 0, DT).s, 0);
});

test('c. two backdrops at a time: on past a stop, back at it, and standing on either side of it loads nothing', () => {
  let st = newLight(ROW, 0);
  assert.equal(st.pair, 0);
  st = stepLight(ROW, st, 3000 + LIGHT.turn - 1, DT); assert.equal(st.pair, 0);
  st = stepLight(ROW, st, 3000 + LIGHT.turn, DT); assert.equal(st.pair, 1);
  st = stepLight(ROW, st, 3000, DT); assert.equal(st.pair, 1);
  st = stepLight(ROW, st, 2999, DT); assert.equal(st.pair, 0);
  assert.ok(LIGHT.turn < LIGHT.settle, 'the next backdrop is asked for before its passage may begin');
  // (at the stop they share, either pair shows the same set)
  assert.deepEqual([lightBackdrop(ROW, 0, 1).b, lightBackdrop(ROW, 0, 1).k], [lightBackdrop(ROW, 1, 1).a, 1 - lightBackdrop(ROW, 1, 1).k]);
});

test('d. at no point of the passage are there more full-screen layers than the gold afternoon has', () => {
  // (a strip shown at any strength counts whole; the sun is one more over the gold's own three strips and wash)
  const strips = (k: number) => {
    let n = 0;
    const far = passPart('far', k);
    n += (far < 1 ? 1 : 0) + (far > 0 ? 1 : 0);
    for (const p of ['mid', 'near'] as const) { const q = overThenOut(passPart(p, k)); n += (q.a > 0 ? 1 : 0) + (q.b > 0 ? 1 : 0); }
    return n + (MOOD_LOOK.gold.sun * (1 - passPart('sun', k)) > 0 ? 1 : 0);
  };
  const gold = 4;
  for (let i = 0; i <= 1000; i++) assert.ok(strips(i / 1000) <= gold, `${strips(i / 1000)} layers at ${i / 1000}`);
  // (and one of the two is always whole: never a see-through forest)
  for (let i = 0; i <= 100; i++) { const q = overThenOut(i / 100); assert.equal(Math.max(q.a, q.b), 1); }
});

test('e. the maker refuses a bad row, saying what is wrong', () => {
  const bad = (light: unknown) => { const L = structuredClone(duskToyLayout('normal')); L.light = light as LightStop[]; return () => layDirect(threadFixtureLevel(DUSK_TOY), L, 'normal'); };
  assert.throws(bad([]), /light: no stops/);
  assert.throws(bad([{ x: 100, mood: 'gold' }]), /not at the start/);
  assert.throws(bad([{ x: 0, mood: 'gold' }, { x: 3000, mood: 'noon' }]), /no mood 'noon'/);
  assert.throws(bad([{ x: 0, mood: 'gold' }, { x: 1500, mood: 'dusk' }]), /under 1200: he would see a switch/);
  assert.throws(bad([{ x: 0, mood: 'gold' }, { x: 3000, mood: 'dusk', over: 900 }]), /under 1200/);
  assert.throws(bad([{ x: 0, mood: 'gold' }, { x: 3000, mood: 'dusk', over: 2800 }]), /no time to load/);
  assert.throws(bad([{ x: 0, mood: 'gold' }, { x: 3000, mood: 'gold' }]), /both 'gold'/);
  assert.throws(bad([{ x: 0, mood: 'gold' }, { x: 9000, mood: 'dusk' }]), /outside the world/);
  assert.deepEqual(lightFaults([{ x: 0, mood: 'gold' }], { width: 3000, world: 4 }), ["World 4 has none of the light's backdrops (World 5's)"]);
  const lone = structuredClone(duskToyLayout('normal'));
  lone.light = [{ x: 0, mood: 'gold' }];
  assert.throws(() => layDirect(threadFixtureLevel(DUSK_TOY), lone, 'normal'), /the firefly waits for 'light:dusk', which its light never brings/);
});

type Lit = { lightView: { a: string; b: string; k: number; s: number; pair: number } | null; moment(m: LightMoment): boolean; fireflyAt: number };
function play(id: string, layout: typeof duskToyLayout, setting: 'normal' | 'easy'): RealPlay {
  setDifficulty(setting);
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(id), () => new RealPlay(id, 1)); } finally { delete DIRECT_LEVELS[id]; }
}
const lit = (sim: RealPlay) => (sim.e as unknown as { w5: Lit }).w5;

for (const setting of ['normal', 'easy'] as const) {
  test(`f. in the engine (${setting}): gold at the start; the dusk's moment and its firefly come when he walks into it, not before; walking back brings the gold back`, () => {
    const sim = play(DUSK_TOY, duskToyLayout, setting);
    const at = (x: number, y: number, s: number) => { sim.stand(x, y); for (let i = 0; i < s * 30; i++) sim.frame(); };
    at(D.spawn, D.floor, 0.5);
    assert.deepEqual([lit(sim).lightView!.a, lit(sim).lightView!.k, lit(sim).moment('light:gold'), lit(sim).moment('light:dusk')], ['gold', 0, true, false]);
    at(D.dusk - 60, D.high, 6);
    assert.ok(lit(sim).lightView!.k > 0.9 && lit(sim).lightView!.k < 1);
    assert.equal(lit(sim).moment('light:dusk'), false);
    assert.equal(lit(sim).fireflyAt, -1, 'past its x, the firefly still waits for the dusk');
    at(D.dusk + 20, D.high, 6);
    assert.equal(lit(sim).moment('light:dusk'), true);
    assert.ok(lit(sim).fireflyAt > 0);
    assert.equal(lit(sim).lightView!.a, 'dusk');
    const flew = lit(sim).fireflyAt;
    at(1000, D.floor, 6);
    assert.deepEqual([lit(sim).lightView!.a, lit(sim).lightView!.k], ['gold', 0]);
    assert.equal(lit(sim).moment('light:dusk'), true, 'once come, it stays');
    at(D.dusk + 20, D.high, 3);
    assert.equal(lit(sim).fireflyAt, flew, 'one pass only');
  });
}

test('f. a stage with no light row has none of it', () => {
  const sim = play(ROWS_TOY, rowsToyLayout, 'normal');
  assert.equal(lit(sim).lightView, null);
  assert.equal(lit(sim).moment('light:gold'), false);
});

for (const bot of Object.keys(CAST_BOTS)) for (const s of Object.keys(CAST_BOTS[bot]) as Array<'normal' | 'easy'>) {
  test(`g. ${bot} ${s}: 5-80 to the shrine, unrescued`, () => {
    DIRECT_LEVELS[DUSK_TOY] = { id: DUSK_TOY, layouts: [{ normal: duskToyLayout('normal'), easy: duskToyLayout('easy') }] };
    setDifficulty(s);
    try {
      withFixtureConfig(threadFixtureLevel(DUSK_TOY), () => {
        const r = castRun(bot, s, DUSK_TOY, 1);
        assert.ok(r.pass && r.rescues === 0, JSON.stringify({ end: r.end, rescues: r.rescues, time: r.time }));
      });
    } finally { delete DIRECT_LEVELS[DUSK_TOY]; }
  });
}
