/**
 * THE LIGHT OF WORLD 5 BY HIS X (ENG-LIGHT; w5LightRow.ts, laid by lay.ts DirectLayout.light, stepped by w5Play.ts, toy 5-80):
 *   a. the rule: at a stop's x the light is its mood; it arrives over at least 1200 px; walking back brings the last one back the same
 *   b. a hop or a knock never flickers it: the shown light only ever moves toward his place, a little a frame
 *   c. two backdrops at a time, and the pair never thrashes at a stop
 *   d. the passage carries no more full-screen layers than the gold afternoon, at any point of it
 *   e. the maker refuses a bad row (each fault planted)
 *   f. in the engine: 'light:dusk' comes once, when he first walks into the dusk; the firefly that waits for it waits; a stage with no row
 *      has no light row's anything
 *   g. every bot, both settings, each toy to the shrine unrescued
 *   h. the moods, their seams and washes; the lamps, lanterns and candles
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect } from './direct/lay.ts';
import { CANDLES_TOY, candlesToyLayout, DUSK_ROW as D, DUSK_TOY, duskToyLayout, HALL_TOY, hallToyLayout, LAMPS_TOY, lampsToyLayout, MOON_TOY, moonToyLayout } from './direct/lightHarness.ts';
import { W5_SEAMS } from './w5SeamData.ts';
import { dropGlades, glades } from './scenery.ts';
import { rowsToyLayout, ROWS_TOY } from './direct/rowsHarness.ts';
import { withFixtureConfig, RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { LIGHT, LIGHT_KIND, LIGHT_LOAD, LIGHT_STEM, lightAt, lightByOf, lightPlace, lightStem, clearings, oneForest, moodAt, RISE, risePart, lightSourceFaults, HE_STANDS, lightFaults, lightMix, newLight, passOver, passPart, seamAt, stepLight, type LightMoment, type LightStop } from './w5LightRow.ts';
import { barkAt, drawLightRow, lightBackdrop, MOOD_LOOK, WASH_ON_HIM } from './w5LightLook.ts';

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

/** the widest phone's view sideways and the narrowest upright (world px) */
const VIEWS = [1200, 1100, 440];
test('c. two backdrops at a time: the pair turns only when the old forest is wholly out of view, and the next is asked for before it comes in', () => {
  const at = ROW[1].x, next = at + LIGHT.turn + LIGHT.load + LIGHT.before, row: LightStop[] = [ROW[0], ROW[1], { x: next, mood: 'gold' }];
  let st = newLight(row, 0);
  assert.equal(st.pair, 0);
  st = stepLight(row, st, at + LIGHT.turn - 1, DT); assert.equal(st.pair, 0);
  st = stepLight(row, st, at + LIGHT.turn, DT); assert.equal(st.pair, 1);
  st = stepLight(row, st, at + LIGHT.turn - LIGHT.back, DT); assert.equal(st.pair, 1, 'to and fro there loads nothing');
  st = stepLight(row, st, at + LIGHT.turn - LIGHT.back - 1, DT); assert.equal(st.pair, 0);
  for (const vw of VIEWS) for (const par of [0.2, 0.42]) {
    const cam = (x: number) => x - vw * HE_STANDS;
    assert.ok(Math.abs(seamAt(at, cam(at), vw, par) - vw * HE_STANDS) < 1e-9, 'the first tree passes him at the stop');
    assert.ok(seamAt(at, cam(at + LIGHT.turn - LIGHT.back), vw, par) < 0, `${vw}: the old forest has left the view when its set is let go`);
    assert.ok(seamAt(next, cam(next - LIGHT.before), vw, par) > vw, `${vw}: the new forest is not in the view yet when its set must be in`);
  }
});

test('d. at no point of the passage are there more full-screen layers than the gold afternoon has, and the trees are never part faded', () => {
  // (a layer shown at any strength counts whole: the far sky or skies, and the sun)
  for (let i = 0; i <= 1000; i++) {
    const far = passPart('far', i / 1000), sun = 1 - passPart('sun', i / 1000);
    assert.ok((far < 1 ? 1 : 0) + (far > 0 ? 1 : 0) + (sun > 0 ? 1 : 0) <= 2, `at ${i / 1000}`);
  }
});

test('e. the maker refuses a bad row, saying what is wrong', () => {
  const bad = (light: unknown) => { const L = structuredClone(duskToyLayout('normal')); L.light = light as LightStop[]; return () => layDirect(threadFixtureLevel(DUSK_TOY), L, 'normal'); };
  assert.throws(bad([]), /light: no stops/);
  assert.throws(bad([{ x: 100, mood: 'gold' }]), /not at the start/);
  assert.throws(bad([{ x: 0, mood: 'gold' }, { x: 3000, mood: 'noon' }]), /no mood 'noon'/);
  assert.throws(bad([{ x: 0, mood: 'gold' }, { x: 1500, mood: 'dusk' }]), /under 1200: he would see a switch/);
  assert.throws(bad([{ x: 0, mood: 'gold' }, { x: 3000, mood: 'dusk', over: 900 }]), /under 1200/);
  assert.throws(bad([{ x: 0, mood: 'gold' }, { x: 3000, mood: 'dusk', over: 2800 }]), /px of steady 'gold'/);
  assert.throws(bad([{ x: 0, mood: 'gold' }, { x: 1700, mood: 'dusk' }, { x: 5000, mood: 'evening' }]), /three forests/);
  const lost = structuredClone(duskToyLayout('normal'));
  lost.beats[0].says = [{ x: 400, text: 'It is getting late.', story: 'Dot', on: 'light:moon' }];
  assert.throws(() => layDirect(threadFixtureLevel(DUSK_TOY), lost, 'normal'), /waits on 'light:moon'/);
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

test("f. a story line waits on the light: a says row `on: 'light:dusk'` is said once he has walked into the dusk, not before", () => {
  const line = 'The lamps will be coming on.';
  const sim = play(DUSK_TOY, (s) => { const L = structuredClone(duskToyLayout(s)); L.beats[1].says = [{ x: D.dusk - 700, text: line, story: 'Dot', on: 'light:dusk' }]; return L; }, 'normal');
  const e = sim.e as unknown as { moments: string[]; proto: { hints: Array<{ text: string; shown?: boolean }> } };
  const said = () => !!e.proto.hints.find((h) => h.text === line)!.shown;
  sim.stand(D.dusk - 300, D.high);
  for (let i = 0; i < 120; i++) sim.frame();
  assert.deepEqual([e.moments.includes('light:gold'), e.moments.includes('light:dusk'), said()], [true, false, false]);
  sim.stand(D.dusk + 30, D.high);
  for (let i = 0; i < 300; i++) sim.frame();
  assert.deepEqual([e.moments.filter((m) => m === 'light:dusk').length, said()], [1, true]);
});

test('f. a stage with no light row has none of it', () => {
  const sim = play(ROWS_TOY, rowsToyLayout, 'normal');
  assert.equal(lit(sim).lightView, null);
  assert.equal(lit(sim).moment('light:gold'), false);
});

const TOYS = { [DUSK_TOY]: duskToyLayout, [LAMPS_TOY]: lampsToyLayout, [HALL_TOY]: hallToyLayout, [MOON_TOY]: moonToyLayout, [CANDLES_TOY]: candlesToyLayout };

test('f. what is laid in the light takes the light the backdrop shows: never the evening over the afternoon\'s forest while the evening is on its way', () => {
  const w5 = lit(play(DUSK_TOY, duskToyLayout, 'normal')) as unknown as { lightSt: unknown; lightSeen: unknown; lightView: { a: string; k: number }; lightDrawn: { a: string; b: string; k: number } | null };
  w5.lightSt = newLight([{ x: 0, mood: 'gold' }, { x: D.dusk, mood: 'dusk' }], D.dusk + 10);
  assert.equal(w5.lightView.a, 'dusk', 'his place is in the dusk');
  assert.equal(w5.lightDrawn!.a, 'dusk', 'no picture in at all: his place\'s');
  w5.lightSeen = { a: 'gold', b: 'dusk', k: 0.2 };
  assert.deepEqual(w5.lightDrawn, { a: 'gold', b: 'dusk', k: 0.2 });
  const none = lit(play(ROWS_TOY, rowsToyLayout, 'normal')) as unknown as typeof w5;
  none.lightSeen = { a: 'gold', b: 'dusk', k: 0.2 };
  assert.equal(none.lightDrawn, null, 'a stage with no light row has none');
  const row: LightStop[] = [{ x: 0, mood: 'gold' }, { x: 5000, mood: 'dusk' }];
  assert.deepEqual([lightBackdrop(row, 0, true, 0.5).moodA, lightBackdrop(row, 0, true, 0.5).moodB, lightBackdrop(row, 1, false, 1).moodB], ['gold', 'dusk', 'dusk']);
});

test('f. a drop on such a level has no water to see, and a fall into it no splash; without the light row both are as they were; the fall costs the same', () => {
  const run = (lightOn: boolean) => {
    const sim = play(DUSK_TOY, duskToyLayout, 'normal');
    const e = sim.e as unknown as { currentStage: { waterY?: number; safeWater?: unknown }; player: { x: number; y: number; vy: number; grounded: boolean }; platforms: unknown[]; w5: Lit; spawnWaterSplash(...a: unknown[]): void; pricedFall(why: string): boolean; drawWaterAndFlags(c: unknown, w: unknown): void; camera: { x: number; y: number } };
    if (!lightOn) Object.defineProperty(e.w5, 'lightView', { get: () => null, set() {} });
    e.currentStage.waterY = 1400;
    e.currentStage.safeWater = undefined;
    let n = 0, splashes = 0;
    const lost: string[] = [];
    e.spawnWaterSplash = () => { splashes++; };
    e.pricedFall = (why) => { lost.push(why); return true; };
    const ctx = new Proxy({}, { get: (_t, k) => String(k).startsWith('create') ? () => ({ addColorStop() {} }) : k === 'canvas' ? { width: 800, height: 450 } : () => { n++; }, set: () => true });
    e.currentStage.waterY = undefined;
    e.drawWaterAndFlags(ctx, { id: 5 });
    const none = n;
    n = 0;
    e.currentStage.waterY = 1400;
    e.drawWaterAndFlags(ctx, { id: 5 });
    const water = n > none;
    e.platforms.length = 0;
    Object.assign(e.player, { y: 1390, vy: 600, grounded: false });
    for (let i = 0; i < 12 && !lost.length; i++) sim.frame();
    return { water, splashes, lost: lost[0] };
  };
  assert.deepEqual(run(true), { water: false, splashes: 0, lost: 'water' });
  assert.deepEqual(run(false), { water: true, splashes: 1, lost: 'water' });
});

test('h. every mood names a backdrop with a seam to begin at, and no wash over the world is heavy enough to hide him', () => {
  for (const [mood, look] of Object.entries(MOOD_LOOK)) {
    const seam = W5_SEAMS[LIGHT_STEM[mood as keyof typeof LIGHT_STEM]];
    assert.ok(seam, `${mood}: no seam measured for its set (python3 tools/art/w5/seams.py)`);
    for (const p of [seam.mid, seam.near]) assert.ok(p.from >= 0 && p.from < 1 && p.cover >= 0 && p.cover < 1 && (p.cover - p.from + 1) % 1 > 0.03);
    // (he stands in the middle of the view: the wash there is the 0.55 stop's; the last stop lies on the earth under him)
    assert.ok(look.wash[1][3] <= WASH_ON_HIM && look.wash[2][3] <= 0.3, `${mood}: its wash is ${look.wash[1][3]} over him`);
  }
});

test('h. nothing bright is laid over him: over the finished view a mood lays one wash and no more, the sun and moon behind the world', () => {
  for (const mood of Object.keys(MOOD_LOOK) as Array<keyof typeof MOOD_LOOK>) {
    const calls: string[] = [];
    const ctx = new Proxy({ globalAlpha: 1 } as Record<string, unknown>, {
      get: (o, k: string) => (k in o ? o[k] : k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : () => { calls.push(k); }),
      set: (o, k: string, v) => { o[k] = v; if (k === 'globalCompositeOperation' && v !== 'source-over') calls.push(`blend ${String(v)}`); return true; },
    }) as unknown as CanvasRenderingContext2D;
    drawLightRow(ctx, 440, 952, { a: mood, b: mood, k: 0 }, 3);
    assert.deepEqual([calls.filter((c) => c === 'fill').length, calls.filter((c) => c === 'drawImage' || c.startsWith('blend')).length], [1, 0], mood);
  }
});

test('h. the lights: each stands on a floor, needs a light row, and a view never holds more of them than the frame can carry', () => {
  const bad = (f: (L: ReturnType<typeof hallToyLayout>) => void) => { const L = structuredClone(hallToyLayout('normal')); f(L); return () => layDirect(threadFixtureLevel(HALL_TOY), L, 'normal'); };
  assert.throws(bad((L) => { L.beats[0].lights!.push({ kind: 'lamp', x: 800, floor: 500 }); }), /the lamp at 800 has no floor under it at 500/);
  assert.throws(bad((L) => { delete L.light; }), /no light row/);
  assert.throws(bad((L) => { L.beats[0].lights!.push({ kind: 'torch' as never, x: 800, floor: 900 }); }), /no light 'torch'/);
  assert.throws(bad((L) => { for (let i = 0; i < 6; i++) L.beats[0].lights!.push({ kind: 'lamp', x: 1100 + i * 50, floor: 900 }); }), /too many for one view/);
  // (on a table: `up` px over its floor)
  const L = structuredClone(hallToyLayout('normal'));
  L.beats[0].lights!.push({ kind: 'candle', x: 800, floor: 900, up: 60 });
  const laid = (layDirect(threadFixtureLevel(HALL_TOY), L, 'normal') as unknown as { proto: { w5: { lights: Array<{ kind: string; x: number; y: number }> } } }).proto.w5.lights;
  assert.deepEqual(laid.find((q) => q.kind === 'candle'), { kind: 'candle', x: 800, y: 840 });
  assert.ok((2 * LIGHT_KIND.lantern.reach) ** 2 / LIGHT_LOAD.area < LIGHT_LOAD.most);
});

for (const [toy, layout] of Object.entries(TOYS)) for (const bot of Object.keys(CAST_BOTS)) for (const s of Object.keys(CAST_BOTS[bot]) as Array<'normal' | 'easy'>) {
  test(`g. ${bot} ${s}: ${toy} to the shrine, unrescued`, () => {
    DIRECT_LEVELS[toy] = { id: toy, layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
    setDifficulty(s);
    try {
      withFixtureConfig(threadFixtureLevel(toy), () => {
        const r = castRun(bot, s, toy, 1);
        assert.ok(r.pass && r.rescues === 0, JSON.stringify({ end: r.end, rescues: r.rescues, time: r.time }));
      });
    } finally { delete DIRECT_LEVELS[toy]; }
  });
}

// ── a carved trunk is of one wood with the trees round it (the lead, 5-8's last carving: daylight beige under the moon) ──
test("a carved trunk takes the light of the place it stands in, wherever he is; in daylight, and with no light row, it is as painted", () => {
  const row: LightStop[] = [{ x: 0, mood: 'gold' }, { x: 3000, mood: 'dusk' }, { x: 6000, mood: 'moon' }];
  assert.deepEqual([0, 2999, 3000, 5000, 6000, 9000].map((x) => moodAt(row, x)), ['gold', 'gold', 'dusk', 'dusk', 'moon', 'moon']);
  assert.equal(barkAt(row, 500), null);
  assert.equal(barkAt(row, 7000), MOOD_LOOK.moon.bark);
  assert.equal(barkAt(undefined, 7000), null, 'the live stages: as painted');
});

test("in every mood the carved trunk's bark comes out near the painted trees' own", () => {
  // (read off the art: the kit's tall trunk, its mean; each mood's middle strip, its trunks' median with the strip's grade on it)
  const BARK = [159, 128, 97];
  const TREES: Record<keyof typeof MOOD_LOOK, number[]> = { gold: [187, 143, 91], dusk: [122, 83, 118], lamps: [109, 63, 100], evening: [61, 62, 111], moon: [55, 65, 133], hall: [91, 70, 90], clearing: [91, 70, 90], late: [68, 49, 84], candles: [107, 76, 91] };
  const far = (a: number[], b: number[]) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
  for (const mood of Object.keys(TREES) as Array<keyof typeof TREES>) {
    const [r, g, b, a] = (MOOD_LOOK[mood].bark?.match(/[\d.]+/g) ?? ['0', '0', '0', '0']).map(Number);
    const now = BARK.map((v, i) => v * (1 - a) + [r, g, b][i] * a);
    assert.ok(far(now, TREES[mood]) <= 30, `${mood}: ${now.map(Math.round)} by trees of ${TREES[mood]}`);
    // (its grain and its cut words still show: never a flat shape of colour)
    assert.ok(a <= 0.6);
  }
  assert.ok(far(BARK, TREES.moon) > 90, 'as it was, under the moon');
});

// ── the light by height (the lead, for 5-7: a road that folds back over one x eleven times) ──
const UP: LightStop[] = [{ x: 0, mood: 'dusk' }, { x: 1560, mood: 'evening' }, { x: 5000, mood: 'moon' }];
const upToy = (row: LightStop[] = UP) => ({ ...hallToyLayout('normal'), height: 1300, light: row, lightBy: 'height' as const });

test('by height: the same row read by how far he has climbed; nothing of a level lit by x is touched', () => {
  const w = { light: UP, lightFoot: 5900 };
  assert.deepEqual([lightPlace(w, 300, 5900), lightPlace(w, 3000, 5900), lightPlace(w, 300, 900)], [0, 0, 5000], 'only his height counts');
  assert.equal(lightPlace({ light: UP }, 300, 5900), 300);
  assert.equal(lightByOf({ light: UP }), undefined);
  assert.deepEqual([0, 1560, 3700, 5000].map((x) => lightAt(UP, x, 'height')), [0, 1, 1, 2]);
  assert.ok(lightAt(UP, 960, 'height') === 0.5, 'half way through a passage of RISE.over');
  // (up and down again: at a stop the painting before it goes, and it is asked for again only a little under it, with no flutter between)
  let st = newLight(UP, 0, undefined, 'height');
  const go = (x: number) => { for (let i = 0; i < 200; i++) st = stepLight(UP, st, x, 1 / 30, undefined, 'height'); return st.pair; };
  const back = RISE.back * RISE.over;
  assert.deepEqual([go(1559), go(1560), go(1560 - back), go(1559 - back), go(1559)], [0, 1, 1, 0, 0]);
  assert.ok(back >= 150, 'more than a bough, so a hop down and up again there loads nothing');
  assert.equal(risePart('near', 1 - RISE.back - 0.03), 1, 'under a stop the old painting is asked for before any strip of it shows');
});

test('by height every mood stands in the same trees, so one passes into the next without a ghost; one strip at a time', () => {
  for (const [a, b] of [['dusk', 'evening'], ['evening', 'moon']] as const) {
    const A = W5_SEAMS[lightStem(a, 'height')], B = W5_SEAMS[lightStem(b, 'height')];
    assert.deepEqual([A.mid.from, A.near.from, A.near.cover], [B.mid.from, B.near.from, B.near.cover], `${a} and ${b}`);
  }
  for (let k = 0; k <= 1.0001; k += 0.02) assert.ok((['far', 'mid', 'near', 'shaft'] as const).filter((q) => risePart(q, k) > 0 && risePart(q, k) < 1).length <= 1, `at ${k.toFixed(2)}`);
  const up = lightBackdrop(UP, 1, true, 1.5, 'height');
  assert.deepEqual([up.a, up.b, up.k, up.rise, up.xA, up.xB], ['w5high1', 'w5high2', 0.5, true, 1560, 5000]);
  assert.equal(lightBackdrop([{ x: 0, mood: 'gold' }, { x: 9000, mood: 'dusk' }], 0, true, 0.5).rise, undefined);
  // (one painting in two grades: two stops, told apart by where they begin, one set to hold)
  const foot = lightBackdrop(UP, 0, true, 0.5, 'height'), alone = lightBackdrop(UP, 1, false, 1, 'height');
  assert.deepEqual([foot.a, foot.b, foot.gradeA === foot.gradeB, alone.a, alone.b, alone.k, alone.xB], ['w5high1', 'w5high1', false, 'w5high1', 'w5high1', 0, null]);
});

test('by height, one light is held away from a passage and two around it, asked for RISE.ahead px before it begins; all he can see is held, up and down', () => {
  const two: number[] = [];
  let st = newLight(UP, 0, undefined, 'height'), changes = 0;
  const climb = (x0: number, x1: number) => {
    // (at a quick climb: 120 px a second)
    for (let x = x0; Math.sign(x1 - x0) * (x1 - x) >= 0; x += Math.sign(x1 - x0) * 4) {
      const was = `${st.pair}${st.two}`;
      st = stepLight(UP, st, x, 1 / 30, undefined, 'height');
      if (`${st.pair}${st.two}` !== was) changes++;
      const held = st.two ? [st.pair, st.pair + 1] : [st.pair];
      // (what of the passage is on the screen: with its last strip over, only the new painting is, though the shafts still come)
      const i = Math.floor(st.s), k = st.s - i;
      for (const n of [...(k < 1 && risePart('near', k) < 1 ? [i] : []), ...(k > 0 ? [i + 1] : [])]) assert.ok(held.includes(n), `climbed ${x}: the light of stop ${n} shows, held ${held}`);
      if (st.two) two.push(x);
    }
  };
  climb(0, 5290);
  // (from RISE.ahead before each passage to its stop, and not a step later: 60 to 1560, and 3500 to 5000)
  assert.ok(Math.abs(two.length * 4 - (1500 + 1500)) <= 12, `two held over ${two.length * 4} px of 5290`);
  assert.ok(two.every((x) => x < 1560 || x >= 5000 - 1200 - 300 - 4), 'none between storey 5 and the last stretch');
  assert.equal(two.find((x) => x > 2500), 3500, 'the moon is asked for 300 px before it begins to show');
  assert.equal(changes, 4, 'up: the next in, the last out, twice; at the door only the moon is held');
  changes = 0;
  climb(5290, 0);
  assert.equal(changes, 3, 'down: the evening asked for again, the moon out, the dusk in (the evening is still inside its 3 s at the foot, at this pace)');
  assert.deepEqual([st.pair, st.two], [0, true]);
});

test('by height, what may not be laid: a mood with other trees, one mood twice, a passage too short, a stop over the top, lightBy with no row', () => {
  const bad = (row: LightStop[], rise = 5900) => lightFaults(row, { width: 3800, world: 5, rise }).join(' | ');
  assert.equal(bad(UP), '');
  assert.match(bad([{ x: 0, mood: 'gold' }, { x: 2000, mood: 'evening' }]), /'gold' has other trees/);
  assert.match(bad([{ x: 0, mood: 'dusk' }, { x: 2000, mood: 'evening' }, { x: 4000, mood: 'dusk' }]), /'dusk' twice/);
  assert.match(bad([{ x: 0, mood: 'dusk' }, { x: 800, mood: 'evening' }]), /in 500 px, under 700/);
  assert.match(bad(UP, 4000), /the stop at 5000 is outside/);
  const { light: _, ...none } = upToy();
  assert.throws(() => layDirect(threadFixtureLevel(HALL_TOY), none as never, 'normal'), /lightBy with no light row/);
  // (lamps one over the other on a folded road: only those that share a view are counted together)
  const lamps = [0, 1, 2, 3, 4].map((i) => ({ kind: 'lantern' as const, x: 500, y: 900 + i * 1300, floor: 900 + i * 1300 })), floors = lamps.map((q) => ({ x: 0, y: q.floor, width: 2000 }));
  assert.ok(lightSourceFaults(lamps, floors).length && !lightSourceFaults(lamps, floors, 'height').length);
});

test('by height, in play: walking never moves it, a hop never moves it, standing higher does, and down again brings the foot\'s light back', () => {
  const tower = () => ({
    width: 2400, height: 2400, spawn: { x: 200, floor: 2200 }, exit: { x: 2200, floor: 2200 }, light: [{ x: 0, mood: 'dusk' as const }, { x: 1050, mood: 'evening' as const }], lightBy: 'height' as const,
    beats: [{ name: 'A the tower', x0: 0, x1: 2400, floors: [{ x0: 0, x1: 2400, y: 2200, style: 'moss_stone' as const }, { x0: 800, x1: 1400, y: 1640, style: 'moss_stone' as const, thin: 30 }, { x0: 800, x1: 1400, y: 1100, style: 'moss_stone' as const, thin: 30 }], flags: [{ x: 400, floor: 2200 }] }],
  });
  const sim = play(HALL_TOY, tower as never, 'normal'), now = () => lit(sim).lightView!;
  const at = (x: number, y: number, t: number) => { sim.stand(x, y); for (let i = 0; i < t * 30; i++) sim.frame(); };
  at(200, 2200, 0.5);
  assert.deepEqual([now().a, now().k], ['dusk', 0]);
  at(2000, 2200, 4);
  assert.equal(now().s, 0, 'all along the ground: the same');
  at(1000, 1640, 5);
  const half = now().s;
  assert.ok(half > 0.2 && half < 0.5, `on the first ledge ${half}`);
  // (in the air over the ledge: held where he last stood)
  const p = (sim.e as unknown as { player: { y: number; vy: number; grounded: boolean } }).player;
  p.y -= 120; p.vy = -200; p.grounded = false;
  for (let i = 0; i < 6; i++) sim.frame();
  assert.ok(!p.grounded && Math.abs(now().s - half) < 1e-3, 'a hop is not a climb');
  // (carried up through the air for as long as a pot's steam does it: it follows)
  for (let i = 0; i < 60; i++) { p.y = 1300; p.vy = 0; p.grounded = false; sim.frame(); }
  assert.ok(now().s > half + 0.1, `a long ride up ${now().s}`);
  at(1000, 1100, 6);
  assert.deepEqual([now().a, now().s, lit(sim).moment('light:evening')], ['evening', 1, true]);
  at(200, 2200, 8);
  assert.equal(now().s, 0);
});

// ── the tea hour's three stretches (the lead, 12-23, for 5-6: the forest, a clearing he walks through, the forest again with dusk down) ──
test('forest, clearing, forest: one set of trees, and it ends and begins again at a place, between two of them: none is ever half there', () => {
  // (changed 12-23 by the lead's word: they thinned out all at once in the middle of the passage, and stood round him as ghosts)
  const row: LightStop[] = [{ x: 0, mood: 'hall' }, { x: 9000, mood: 'clearing' }, { x: 18000, mood: 'late' }];
  assert.deepEqual(lightFaults(row, { width: 24000, world: 5 }), []);
  assert.ok(oneForest(row) && !oneForest([{ x: 0, mood: 'gold' }, { x: 9000, mood: 'dusk' }]) && !oneForest([{ x: 0, mood: 'candles' }]));
  assert.deepEqual(clearings(row), [[9000, 18000]]);
  assert.deepEqual(clearings([{ x: 0, mood: 'clearing' }, { x: 9000, mood: 'late' }]), [[-Infinity, 9000]]);
  assert.deepEqual(clearings(row.slice(0, 2)), [[9000, Infinity]]);
  for (const m of Object.keys(LIGHT_STEM) as LightStop['mood'][]) if (m !== 'clearing') assert.deepEqual(clearings([{ x: 0, mood: m }]), [], m);
  assert.deepEqual(lightBackdrop(row, 0, true, 0.5).clear, [[9000, 18000]]);
  assert.equal(lightBackdrop([{ x: 0, mood: 'gold' }, { x: 9000, mood: 'dusk' }], 0, true, 0.5).clear, undefined, 'and no other level is asked');
  for (const [vw, vh, pitch] of [[440, 952, 1300], [1100, 508, 1700]]) {
    dropGlades();
    for (let camX = 6000; camX < 19000; camX += 137) for (const zoom of [1, 1.12]) {
      const spans = glades([[9000, 18000]], 0.9, camX, vw * zoom, vh * zoom, pitch);
      for (const s of spans) for (const e of [s.from, s.to]) if (Number.isFinite(e)) assert.ok(Math.abs((((e - s.origin) / pitch) % 1) - 0.9) < 1e-6, 'an end stands in the open air');
      for (let i = 1; i < spans.length; i++) assert.ok(spans[i].from > spans[i - 1].to);
    }
    // (the forest's end is the gap nearest to where his place in the row says: never more than half a strip off)
    const camX = 9000 - vw * HE_STANDS - (0.6 * pitch) / 0.2, [first] = glades([[9000, 18000]], 0.9, camX, vw, vh, pitch);
    assert.ok(Math.abs(first.to - seamAt(9000, camX, vw, 0.2)) <= pitch / 2 + pitch * 0.12, `${first.to} by ${seamAt(9000, camX, vw, 0.2)}`);
  }
});
