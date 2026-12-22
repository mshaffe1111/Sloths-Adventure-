/**
 * SHY ORCHIDS (ENG-W5B; w5Kit.ts SHY/stepShy, lay.ts Beat.shyOrchids, w5Play.ts runs and draws them; toy direct/shyHarness.ts, 5-86).
 * The lead's design (12-21): the roadside orchids close AS HE PASSES and open again behind him; a dressing row: never a floor, never a
 * cost, drawn from the painted open / half / closed frames; the live stages' timed orchids are untouched.
 * Proved here: the rule (open while he is far, closing once he is near, shut as he passes, open again once he is behind it, never a
 * flicker at the edge); in the REAL engine on 5-86, both settings, walking the row: each orchid is open as he comes, closes as he passes
 * and is open again behind him; they lay no platform and cost nothing; every bot, both settings, to the shrine; a shy orchid with no floor
 * under it is refused.
 * Planted: SHY.near set to nothing: no orchid ever closes as he passes (RED).
 *   - (ENG-W5T, DIRECT-51's ask 12-22) one orchid may carry its own number, `opens`: it opens again once he is that far past it (upright
 *     shows about 125 px behind him, the default is 220) and pops open, so he sees it even at a run, never a flicker at its edge; the rest keep the default; a number out of range is
 *     refused.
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
import { SHY, stepShy, type W5Extras } from './w5Kit.ts';
import { SHY_ROW as R, SHY_TOY, shyToyLayout } from './direct/shyHarness.ts';

const { castRun, CAST_BOTS } = await import('../../tools/inspect/castBots.ts');

const DT = 1 / 30;
function register() {
  DIRECT_LEVELS[SHY_TOY] = { id: SHY_TOY, layouts: [{ normal: shyToyLayout('normal'), easy: shyToyLayout('easy') }] };
}
function toy(setting: 'easy' | 'normal'): RealPlay {
  setDifficulty(setting);
  register();
  try {
    return withFixtureConfig(threadFixtureLevel(SHY_TOY), () => new RealPlay(SHY_TOY, 1));
  } finally {
    delete DIRECT_LEVELS[SHY_TOY];
  }
}
const view = (sim: RealPlay) => (sim.e as unknown as { w5: { shyView: ReadonlyArray<{ open: number; shut: boolean }> } }).w5.shyView;
const mutable = SHY as { -readonly [K in keyof typeof SHY]: number };

test('the rule: open while he is far; closing once he is near; shut as he passes; open again once he is behind it; no flicker at the edge', () => {
  const o = { x: 1000, y: 900, w: 96 };
  let st = { open: 1, shut: false };
  const trace: number[] = [];
  for (let x = 600; x <= 1500; x += 285 * DT) {
    st = stepShy(o, st, x, DT);
    trace.push(st.open);
    if (x < o.x - SHY.near - 1) assert.equal(st.open, 1, `open while he is far (x ${x.toFixed(0)})`);
  }
  assert.ok(Math.min(...trace) === 0, 'shut as he passed');
  assert.equal(trace[trace.length - 1], 1, 'open again behind him');
  // (between near and behind it holds: standing there it never opens and shuts by turns)
  let a = { open: 0, shut: true };
  for (let i = 0; i < 90; i++) a = stepShy(o, a, o.x + (SHY.near + SHY.behind) / 2, DT);
  assert.ok(a.shut && a.open === 0, 'held shut between near and behind');
});

test("an orchid's own distance: it opens again once he is that far past it, the default's at 220; it closes as he comes all the same; no flicker at its edge (ENG-W5T)", () => {
  /** walking right past it at a run: how far behind him it was when it began to open, and how far before him when it began to close */
  const pass = (opens?: number) => {
    const o = { x: 1000, y: 900, w: 72, ...(opens ? { opens } : {}) };
    let st: ReturnType<typeof stepShy> = { open: 1, shut: false };
    let shutAt = NaN, openAt = NaN;
    for (let x = 600; x <= 1500; x += 285 * DT) {
      const was = st.shut;
      st = stepShy(o, st, x, DT);
      if (!was && st.shut) { assert.ok(Number.isNaN(shutAt), 'it closes once'); shutAt = o.x - x; }
      if (was && !st.shut) { assert.ok(Number.isNaN(openAt), 'and opens once'); openAt = x - o.x; }
    }
    return { shutAt, openAt };
  };
  const step = 285 * DT;
  for (const n of [60, 100, 160]) {
    const r = pass(n);
    assert.ok(r.openAt >= n && r.openAt < n + step, `${n}: opened ${r.openAt.toFixed(0)} px behind him`);
    assert.equal(r.shutAt, pass().shutAt, `${n}: closes as he comes, as the others do`);
  }
  // (at a run he SEES it: at 60 it is well open while its middle is still on an upright screen, 125 px behind him; the default is shut there)
  const openAt125 = (opens?: number) => {
    const q = { x: 1000, y: 900, w: 72, ...(opens ? { opens } : {}) };
    let s: ReturnType<typeof stepShy> = { open: 1, shut: false };
    for (let x = 600; x <= 1125; x += step) s = stepShy(q, s, x, DT);
    return s.open;
  };
  assert.ok(openAt125(60) > 0.6 && openAt125(100) > 0.15 && openAt125() === 0, `open as it leaves an upright screen: 60 ${openAt125(60).toFixed(2)}, 100 ${openAt125(100).toFixed(2)}, default ${openAt125().toFixed(2)}`);
  const plain = pass();
  assert.ok(plain.openAt >= SHY.behind && plain.openAt < SHY.behind + step, `the default stays (${plain.openAt.toFixed(0)})`);
  // (he stops right on its edge and shuffles: it opens once and stays; back beside it, it shuts again)
  const o = { x: 1000, y: 900, w: 72, opens: 100 };
  let st: ReturnType<typeof stepShy> = { open: 1, shut: false };
  for (let x = 800; x < 1100; x += step) st = stepShy(o, st, x, DT);
  let turns = 0;
  for (let i = 0; i < 120; i++) {
    const was = st.shut;
    st = stepShy(o, st, 1100 + (i % 2 ? 6 : -6), DT);
    if (was !== st.shut) turns++;
  }
  assert.ok(turns === 1 && !st.shut && st.open === 1, `opened once and stayed (${turns} turns)`);
  st = stepShy(o, st, 1010, DT);
  assert.ok(st.shut, 'he comes back beside it: it shuts');
  // (he comes near, not past, and goes off again: it shuts, and opens once he is well away)
  st = { open: 1, shut: false };
  for (const x of [700, 880, 870, 860]) st = stepShy(o, st, x, DT);
  assert.ok(st.shut, 'he only came near: shut');
  for (let x = 860; x > 760; x -= step) st = stepShy(o, st, x, DT);
  assert.ok(!st.shut, 'gone off: open again');
});

test('the toy is laid: its orchids are dressing (no platform), passes the level check; an orchid with no floor under it is refused', () => {
  for (const s of ['normal', 'easy'] as const) {
    setDifficulty(s);
    const st = layDirect(threadFixtureLevel(SHY_TOY), shyToyLayout(s), s);
    const shy = (st as unknown as { proto: { w5: W5Extras } }).proto.w5.shy!;
    assert.equal(shy.length, R.orchids.length);
    assert.equal(st.platforms.length, 2, 'only the two floors: an orchid is never a floor');
    const v = validateStage(st);
    assert.ok(v.ok, `${s}: ${v.errors.join('; ')}`);
  }
  const bad = structuredClone(shyToyLayout('normal'));
  bad.beats[0].shyOrchids!.push({ x: 600, floor: 700 });
  assert.throws(() => layDirect(threadFixtureLevel(SHY_TOY), bad, 'normal'), /shy orchids: the orchid at 600 has no floor/);
  for (const opens of [SHY.opensMin - 1, SHY.behind + 1, NaN]) {
    const own = structuredClone(shyToyLayout('normal'));
    own.beats[0].shyOrchids![0].opens = opens;
    assert.throws(() => layDirect(threadFixtureLevel(SHY_TOY), own, 'normal'), /shy orchids: the orchid at 520 opens again at/);
  }
  setDifficulty('normal');
});

/** walk the row: for each orchid, was it open as he came, shut as he passed, open again behind him */
function walk(sim: RealPlay) {
  const shy = (sim.stage as unknown as { proto: { w5: W5Extras } }).proto.w5.shy!;
  const seen = shy.map(() => ({ openBefore: false, shutAt: false, openAfter: false }));
  const hp = sim.p.hp;
  for (let i = 0; i < 30 * 16 && sim.p.x < R.exit - 100; i++) {
    sim.frame({ right: true, ...(sim.p.x > R.step - 120 && sim.p.x < R.step && i % 30 < 10 ? { jump: true, press: i % 30 === 0 } : {}) });
    view(sim).forEach((v, k) => {
      const o = shy[k], d = sim.p.x - o.x;
      if (d < -SHY.near - 30 && v.open === 1) seen[k].openBefore = true;
      if (Math.abs(d) < 25 && v.open < 0.3) seen[k].shutAt = true;
      if (d > SHY.behind + SHY.open * 285 + 20 && v.open === 1) seen[k].openAfter = true;
    });
  }
  return { seen, hurt: sim.p.hp < hp, x: sim.p.x };
}

for (const setting of ['normal', 'easy'] as const) {
  test(`5-86 (${setting}): walking the row, each orchid is open as he comes, shut as he passes, open again behind him; no cost`, () => {
    const sim = toy(setting);
    const r = walk(sim);
    assert.ok(r.x > R.exit - 300, `walked the row (x ${r.x.toFixed(0)})`);
    r.seen.forEach((s, k) => assert.deepEqual(s, { openBefore: true, shutAt: true, openAfter: true }, `orchid ${k} at ${R.orchids[k]}`));
    assert.equal(r.hurt, false, 'never a cost');
  });
}

test('5-86: the orchid with its own number opens again near behind him, the others at the default, in the engine (ENG-W5T)', () => {
  for (const s of ['normal', 'easy'] as const) {
    const sim = toy(s);
    const shy = (sim.stage as unknown as { proto: { w5: W5Extras } }).proto.w5.shy!;
    const at = shy.map(() => NaN);
    let was = view(sim).map((v) => v.shut);
    for (let i = 0; i < 30 * 16 && sim.p.x < R.exit - 100; i++) {
      sim.frame({ right: true, ...(sim.p.x > R.step - 120 && sim.p.x < R.step && i % 30 < 10 ? { jump: true, press: i % 30 === 0 } : {}) });
      const now = view(sim).map((v) => v.shut);
      now.forEach((v, k) => { if (was[k] && !v) at[k] = sim.p.x - shy[k].x; });
      was = now;
    }
    shy.forEach((o, k) => {
      const want = o.x === R.own.x ? R.own.opens : SHY.behind;
      assert.ok(at[k] >= want - 2 && at[k] < want + 24, `${s}: the orchid at ${o.x} opened ${at[k].toFixed(0)} px behind him (${want})`);
    });
  }
  setDifficulty('normal');
});

test('planted: SHY.near set to nothing, no orchid closes as he passes (RED)', () => {
  const was = mutable.near;
  mutable.near = -1;
  try {
    const r = walk(toy('normal'));
    assert.ok(r.seen.every((s) => !s.shutAt), 'planted: none shut');
  } finally {
    mutable.near = was;
    setDifficulty('normal');
  }
});

for (const bot of Object.keys(CAST_BOTS)) {
  for (const s of Object.keys(CAST_BOTS[bot]) as Array<'normal' | 'easy'>) {
    test(`${bot} ${s}: along the shy orchids to the shrine, unrescued`, () => {
      setDifficulty(s);
      register();
      try {
        withFixtureConfig(threadFixtureLevel(SHY_TOY), () => {
          const r = castRun(bot, s, SHY_TOY, 1);
          assert.ok(r.pass && r.end === 'shrine', `${r.end}, rescues ${r.rescues}`);
        });
      } finally {
        delete DIRECT_LEVELS[SHY_TOY];
        setDifficulty('normal');
      }
    });
  }
}
