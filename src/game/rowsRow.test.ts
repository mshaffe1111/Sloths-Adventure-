/**
 * ROWS FOR WHAT EXISTS (ENG-W5B job 5; lay.ts Beat.carvings, Beat.tables, Beat.firefly, Beat.blooms; toys direct/rowsHarness.ts 5-87 and
 * 5-88). No new behaviour: each piece World 5 already had is now laid by a level-maker row.
 *   a. the carving tree (w5Kit.ts Carving): laid by its warning's id; on a fresh save her own words; on a save where the player cut it in
 *      5-M, the letters as they cut them (meecaCarved.ts carvingsForPokey), high on the trunk if they cut it high; an unknown id refused
 *   b. the set table (TeaTable): its card says the row's line
 *   c. a bounce bloom over a pond (the engine's bouncy platform, World 5's cap-w5): the maker lays it; a fall into the pond is a life on
 *      Normal and on Easy (engine.ts's water: loseLife('water')); a player can cross by it (a hop off the bank onto it, steer on)
 *   d. the firefly (Flicker): one pass, the first time he reaches its x, never again; small; on a set path at the view's LEFT edge, under
 *      the HUD band, both shapes; no touch, no cost; a second firefly row refused
 * Every bot, both settings, to the shrine on 5-87 unrescued. (5-88's bots: see the REPORT, a found gap, not asserted here.)
 * Planted: the save's carving ignored (the row's own words kept): the cut letters do not show (RED).
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect } from './direct/lay.ts';
import { withFixtureConfig, RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { validateStage } from './levelCheck.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { CARVING_HIGH, FIREFLY, fireflyAt, type W5Extras } from './w5Kit.ts';
import { CARVED_KEY, recordCarving } from './meecaCarved.ts';
import { MEECA_WARNINGS } from './meecaLines.ts';
import { HUD_BAND } from './cameraFollow.ts';
import { POND_TOY, pondToyLayout, ROWS_ROW as R, ROWS_TOY, rowsToyLayout } from './direct/rowsHarness.ts';
import type { Platform } from './types.ts';

const { castRun, CAST_BOTS } = await import('../../tools/inspect/castBots.ts');

const DT = 1 / 30;
function play(id: string, layout: typeof rowsToyLayout, setting: 'normal' | 'easy'): RealPlay {
  setDifficulty(setting);
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(id), () => new RealPlay(id, 1));
  } finally {
    delete DIRECT_LEVELS[id];
  }
}
const w5Run = (sim: RealPlay) => (sim.e as unknown as { w5: { fireflyAt: number } & Record<string, unknown> }).w5;
const w5Of = (sim: RealPlay) => (sim.stage as unknown as { proto: { w5: W5Extras } }).proto.w5;
const clearSave = () => localStorage.removeItem(CARVED_KEY);

test('a. the carving: laid by its id with her own words; an unknown id is refused', () => {
  clearSave();
  const st = layDirect(threadFixtureLevel(ROWS_TOY), rowsToyLayout('normal'), 'normal');
  const c = (st as unknown as { proto: { w5: W5Extras } }).proto.w5.carvings![0];
  assert.deepEqual(c.lines, MEECA_WARNINGS.find((m) => m.id === 'sit')!.lines);
  assert.equal(c.warn, 'sit');
  assert.deepEqual(c.trunk, { ground: R.floor, w: 128, h: 470 });
  const bad = structuredClone(rowsToyLayout('normal'));
  bad.beats[0].carvings![0].warn = 'nap';
  assert.throws(() => layDirect(threadFixtureLevel(ROWS_TOY), bad, 'normal'), /no warning 'nap'/);
});

test('a. the carving in the engine: a fresh save shows her words; a save where the player cut it shows their letters, high if cut high', () => {
  clearSave();
  const fresh = play(ROWS_TOY, rowsToyLayout, 'normal');
  assert.deepEqual(w5Of(fresh).carvings![0].lines, ['POKEY.', "DON'T", 'SIT.', 'M.']);
  const y0 = w5Of(fresh).carvings![0].y;
  const cut = { id: 'sit', lines: ['POKY', 'POKEY.', "DON'T", 'SIT.', 'M.'], along: 0.2, high: true, caught: 1 };
  recordCarving(cut);
  try {
    const sim = play(ROWS_TOY, rowsToyLayout, 'normal');
    assert.deepEqual(w5Of(sim).carvings![0].lines, cut.lines, 'the letters as the player cut them (a false start)');
    assert.equal(w5Of(sim).carvings![0].y, y0 - CARVING_HIGH, 'cut high: higher on the trunk');
  } finally {
    clearSave();
  }
});

test("planted: the save's carving ignored (the row's words kept): the cut letters do not show (RED)", () => {
  clearSave();
  recordCarving({ id: 'sit', lines: ['POKY', 'POKEY.'], along: 0.2, high: false, caught: 0 });
  const was = localStorage.getItem(CARVED_KEY);
  // (the plant: the save is out of reach as the stage starts, as if the read were skipped)
  localStorage.removeItem(CARVED_KEY);
  try {
    const sim = play(ROWS_TOY, rowsToyLayout, 'normal');
    assert.notDeepEqual(w5Of(sim).carvings![0].lines, ['POKY', 'POKEY.'], 'planted: not the cut letters');
  } finally {
    if (was) localStorage.setItem(CARVED_KEY, was);
    clearSave();
  }
});

test("b. the set table: its card says the row's line", () => {
  const sim = play(ROWS_TOY, rowsToyLayout, 'normal');
  assert.deepEqual(w5Of(sim).tables, [{ x: R.table, y: R.floor, card: R.card }]);
});

test('d. the firefly: one pass when he first reaches its x, never again; no touch, no cost; a second firefly row refused', () => {
  const sim = play(ROWS_TOY, rowsToyLayout, 'normal');
  const hp = sim.p.hp;
  sim.stand(R.firefly - 100, R.floor);
  for (let i = 0; i < 10; i++) sim.frame();
  assert.equal(w5Run(sim).fireflyAt, -1, 'not before');
  for (let i = 0; i < 30; i++) sim.frame({ right: true });
  const at = w5Run(sim).fireflyAt;
  assert.ok(at > 0, 'his pass began as he reached it');
  // (back past it again: never a second pass)
  sim.stand(R.firefly - 100, R.floor);
  for (let i = 0; i < 30 * 7; i++) sim.frame(i < 40 ? { right: true } : {});
  assert.equal(w5Run(sim).fireflyAt, at, 'once');
  assert.equal(sim.p.hp, hp, 'no cost');
  const bad = structuredClone(rowsToyLayout('normal'));
  bad.beats[1].firefly = { x: 1700 };
  assert.throws(() => layDirect(threadFixtureLevel(ROWS_TOY), bad, 'normal'), /a second firefly/);
});

test('d. the firefly flies at the LEFT edge, under the HUD band, small, upright and sideways', () => {
  for (const v of [{ w: 390, h: 844, band: HUD_BAND.port }, { w: 844, h: 390, band: HUD_BAND.land }]) {
    for (let u = 0; u <= 1; u += 0.02) {
      const f = fireflyAt(u, v.w, v.h);
      assert.ok(f.x >= 0.03 * v.w && f.x <= 0.08 * v.w, `at the left edge (${f.x.toFixed(0)} of ${v.w})`);
      assert.ok(f.y - FIREFLY.h >= v.band + 20, `under the HUD band (${(f.y - FIREFLY.h).toFixed(0)} vs ${v.band}) ${v.w}x${v.h}`);
      assert.ok(f.y <= 0.6 * v.h, 'over Pokey and Dot by him');
    }
  }
  assert.ok(FIREFLY.h <= 40, 'small');
});

test('c. the bounce bloom: laid as the engine\'s bouncy platform in the pond; the pond passes the level check', () => {
  for (const s of ['normal', 'easy'] as const) {
    setDifficulty(s);
    const st = layDirect(threadFixtureLevel(POND_TOY), pondToyLayout(s), s);
    const b = st.platforms.filter((q: Platform) => q.type === 'bouncy');
    assert.equal(b.length, 1);
    assert.deepEqual([b[0].x + b[0].width / 2, b[0].y], [R.bloom.x, R.bloom.y]);
    assert.equal(st.waterY, R.water);
    const v = validateStage(st);
    assert.ok(v.ok, `${s}: ${v.errors.join('; ')}`);
  }
  setDifficulty('normal');
});

for (const setting of ['normal', 'easy'] as const) {
  test(`c. 5-88 (${setting}): a fall into the pond is a life (the water's loseLife); a hop off the bank onto the bloom, steering on, crosses`, () => {
    const sim = play(POND_TOY, pondToyLayout, setting);
    sim.fly(R.pond.x0 + 30, R.floor - 40, 0, 0, 0);
    for (let i = 0; i < 60 && !sim.died; i++) sim.frame();
    assert.ok(sim.died, 'into the water: a life lost');
    const s2 = play(POND_TOY, pondToyLayout, setting);
    s2.stand(R.pond.x0 - 60, R.floor);
    let crossed = false, held = 0;
    for (let i = 0; i < 30 * 5 && !s2.died && !crossed; i++) {
      // (a plain jump off the bank's lip onto the bloom (held a quarter second), then steering on as it throws him)
      const lip = s2.p.x > R.pond.x0 - 25 && s2.p.grounded && Math.abs(s2.p.y - R.floor) < 1;
      if (lip && !held) held = 8;
      s2.frame({ right: true, ...(held > 0 ? { jump: true, press: held === 8 } : {}) });
      if (held > 0) held--;
      crossed = s2.p.grounded && s2.p.x > R.pond.x1 + 20 && Math.abs(s2.p.y - R.floor) < 1;
    }
    assert.ok(crossed, `crossed by the bloom (x ${s2.p.x.toFixed(0)}, died ${s2.died})`);
  });
}

for (const bot of Object.keys(CAST_BOTS)) {
  for (const s of Object.keys(CAST_BOTS[bot]) as Array<'normal' | 'easy'>) {
    test(`${bot} ${s}: 5-87 (the firefly, the carving, the table) to the shrine, unrescued`, () => {
      setDifficulty(s);
      DIRECT_LEVELS[ROWS_TOY] = { id: ROWS_TOY, layouts: [{ normal: rowsToyLayout('normal'), easy: rowsToyLayout('easy') }] };
      try {
        withFixtureConfig(threadFixtureLevel(ROWS_TOY), () => {
          const r = castRun(bot, s, ROWS_TOY, 1);
          assert.ok(r.pass && r.end === 'shrine', `${r.end}, rescues ${r.rescues}`);
        });
      } finally {
        delete DIRECT_LEVELS[ROWS_TOY];
        setDifficulty('normal');
      }
    });
  }
}

test('the firefly path helper is a pure curve: shown from nothing and gone again (fades)', () => {
  assert.equal(fireflyAt(0, 390, 844).a, 0);
  assert.ok(fireflyAt(0.5, 390, 844).a === 1);
  assert.ok(fireflyAt(1, 390, 844).a === 0);
  assert.ok(DT > 0);
});
