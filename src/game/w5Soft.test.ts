/**
 * WORLD 5'S ONE RULE: soft ground (ENG-W5A; w5-plan.md rulings 1 and 2; w5Kit.ts SOFT, run by w5Play.ts).
 *   - the kit, pure: walking over soft never sits him; stopping on it SOFT.settle s sits him; the trap chair's wiggle frees him (popped
 *     'wiggle'); Easy stands him up after SOFT.easyUp s by himself; nobody is held past SOFT.giveUp; his eyes droop on soft and wake off it
 *   - in the REAL engine on the toy row 5-81 (softHarness.ts), both settings: over the bed his eyes droop and Dot says the rule once, never
 *     a hold; stopped on it he sits and is held (his thumb is not his), never a heart; the wiggle pops him off the way he came onto the
 *     bark past the soft's end; on Easy he stands up by himself within 2 s
 *   - the old rule is gone: standing still on bark in a live World 5 stage (5-3) is safe forever
 *   - the lead's words, held verbatim (12-21)
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { G } from './protoStage.ts';
import { newSoft, SOFT, stepSoft, W5_TEACH, type SoftInput, type SoftState } from './w5Kit.ts';
import { SOFT_ROW as T, SOFT_TOY, softToyLayout } from './direct/softHarness.ts';
import { PADS_TOY, padsToyLayout } from './direct/webHarness.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { forgetSent } from './tipMemory.ts';

const DT = 1 / 30;
function run(s: SoftState, secs: number, inp: Partial<SoftInput>, easy = false) {
  let out = { s, sat: false, wiggled: false, popped: null as string | null };
  const sat: number[] = [], popped: string[] = [];
  for (let i = 0; i < Math.round(secs / DT); i++) {
    out = stepSoft(out.s, { onSoft: true, stopped: false, steer: 0, poke: false, ...inp }, DT, easy);
    if (out.sat) sat.push(i);
    if (out.popped) popped.push(out.popped);
  }
  return { s: out.s, sat, popped };
}

test('the lead\'s words for the rule, verbatim (12-21)', () => {
  assert.equal(W5_TEACH.soft, 'Soft makes you sleepy, Pokey. Don\'t stop on it.');
  assert.equal(W5_TEACH.sat, 'Wiggle! Left, right, left, right!');
  assert.ok(!('still' in W5_TEACH) && !('sit' in W5_TEACH) && !('wrapped' in W5_TEACH) && !('wrapGentle' in W5_TEACH), 'the old stillness lines are gone');
});

test('the kit: walking over soft never sits him; his eyes droop on it and wake off it', () => {
  const w = run(newSoft(), 8, { stopped: false });
  assert.equal(w.sat.length, 0);
  assert.equal(w.s.phase, 'free');
  assert.equal(w.s.droop, 1, 'all the way heavy after a while on soft');
  const off = run(w.s, SOFT.droopOut + 0.1, { onSoft: false });
  assert.equal(off.s.droop, 0, 'awake again off it');
  // (stopped on BARK forever: nothing)
  const bark = run(newSoft(), 30, { onSoft: false, stopped: true });
  assert.equal(bark.sat.length, 0);
  assert.equal(bark.s.droop, 0);
});

test('the kit: stopped on soft he sits after SOFT.settle; a pause shorter than that does not', () => {
  assert.equal(run(newSoft(), SOFT.settle - 0.1, { stopped: true }).s.phase, 'free');
  const r = run(newSoft(), SOFT.settle + 0.1, { stopped: true });
  assert.equal(r.sat.length, 1);
  assert.equal(r.s.phase, 'sink');
});

test('the kit: held until he wiggles (the trap chair\'s count, left and right); never on Normal by time alone before giveUp', () => {
  let s = run(newSoft(), SOFT.settle + SOFT.sink + 0.2, { stopped: true }).s;
  assert.equal(s.phase, 'held');
  assert.equal(run(s, SOFT.giveUp - 2, { stopped: true }).s.phase, 'held', 'no thumb: still held');
  // left, right, left, right
  const pops: string[] = [];
  for (let k = 0; k < 4 && s.phase === 'held'; k++) {
    const r = run(s, 0.2, { stopped: true, steer: k % 2 ? 1 : -1 });
    s = r.s;
    pops.push(...r.popped);
  }
  assert.deepEqual(pops, ['wiggle']);
  assert.equal(s.phase, 'pop');
  assert.equal(run(s, SOFT.pop + 0.05, { onSoft: false }).s.phase, 'free');
  // (nobody is ever held for good)
  const g = run(run(newSoft(), SOFT.settle + 0.05, { stopped: true }).s, SOFT.giveUp + 0.1, { stopped: true });
  assert.deepEqual(g.popped, ['giveUp']);
});

test('the kit: Easy stands him up by himself SOFT.easyUp (2 s) after he sat, and never later', () => {
  assert.equal(SOFT.easyUp, 2);
  const sat = run(newSoft(), SOFT.settle + 0.02, { stopped: true }, true).s;
  assert.equal(sat.phase, 'sink');
  const r = run(sat, SOFT.easyUp + 0.05, { stopped: true }, true);
  assert.deepEqual(r.popped, ['easy']);
});

/** the toy as the engine's stage on a setting */
function toy(setting: 'easy' | 'normal'): RealPlay {
  setDifficulty(setting);
  DIRECT_LEVELS[SOFT_TOY] = { id: SOFT_TOY, layouts: [{ normal: softToyLayout('normal'), easy: softToyLayout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(SOFT_TOY), () => new RealPlay(SOFT_TOY, 1));
  } finally {
    delete DIRECT_LEVELS[SOFT_TOY];
  }
}
const soft = (sim: RealPlay) => (sim.e as unknown as { w5: { held: boolean; silk: number; softNow: SoftState } }).w5;

for (const setting of ['normal', 'easy'] as const) {
  test(`5-81 (${setting}): over the bed his eyes droop and Dot says the rule once; walking on, he is never held`, () => {
    const sim = toy(setting);
    sim.safe = false;
    sim.stand(T.bed.x0 - 200, T.low);
    const hp = sim.p.hp;
    let drooped = 0, held = false;
    for (let i = 0; i < 90 && sim.p.x < T.bed.x1 + 120; i++) {
      sim.frame({ right: true });
      drooped = Math.max(drooped, soft(sim).softNow.droop);
      held ||= soft(sim).held;
    }
    assert.ok(sim.p.x > T.bed.x1 + 60, `walked over it (x ${Math.round(sim.p.x)})`);
    assert.ok(drooped > 0.5, `his eyes drooped (${drooped.toFixed(2)})`);
    assert.equal(held, false, 'walking over soft never sits him');
    assert.equal(sim.said.filter((s) => s.text === W5_TEACH.soft).length, 1, 'Dot said the rule once');
    assert.equal(sim.p.hp, hp);
    sim.wait(SOFT.droopOut + 0.2);
    assert.equal(soft(sim).softNow.droop, 0, 'stepped off, he wakes');
    assert.equal(sim.p.sleepy, undefined);
  });

  test(`5-81 (${setting}): stopped on the bed he sits, held, never a heart; ${setting === 'easy' ? 'he stands up by himself within 2 s' : 'the wiggle pops him off the way he came, onto the bark'}`, () => {
    const sim = toy(setting);
    sim.safe = false;
    sim.stand(T.bed.x0 + 60, T.low);
    for (let i = 0; i < 4; i++) sim.frame({ right: true });
    const hp = sim.p.hp;
    let t = 0;
    while (!soft(sim).held && t < 3) { sim.frame(); t += DT; }
    assert.ok(soft(sim).held, 'he sat');
    const at = sim.p.x;
    assert.equal(sim.p.sleepy?.seat, 'sink');
    // (his thumb is not his: a push does not walk him, a flick does not jump him)
    for (let i = 0; i < 10; i++) sim.frame({ right: true, jump: i === 3 });
    assert.ok(Math.abs(sim.p.x - at) < 1 && sim.p.grounded, 'held in the seat');
    assert.ok(sim.said.some((s) => s.text === W5_TEACH.sat), 'Dot says to wiggle');
    if (setting === 'easy') {
      let held = 10 * DT;
      while (soft(sim).softNow.phase !== 'pop' && held < 4) { sim.frame(); held += DT; }
      assert.ok(held <= SOFT.easyUp + 2 * DT, `stood up by himself after ${held.toFixed(2)} s`);
    } else {
      sim.wait(SOFT.sink + 1.5);
      assert.ok(soft(sim).held, 'no wiggle: still held');
      for (let k = 0; k < 8 && soft(sim).softNow.phase === 'held'; k++) for (let i = 0; i < 3; i++) sim.frame(k % 2 ? { right: true } : { left: true });
      assert.equal(soft(sim).softNow.phase, 'pop', 'wiggled free');
    }
    sim.wait(SOFT.pop + 0.3);
    assert.equal(soft(sim).held, false);
    assert.ok(sim.p.grounded && sim.p.x < T.bed.x0 && Math.abs(sim.p.y - T.low) < 2, `set down on the bark before the bed, the way he came (x ${Math.round(sim.p.x)}, y ${Math.round(sim.p.y)})`);
    assert.equal(sim.p.hp, hp, 'never a heart');
    const shed = (sim.e as unknown as { w5: { tally(c: never[], w: boolean): { silkShed: number } } }).w5.tally([], false).silkShed;
    assert.equal(shed, setting === 'easy' ? 0 : 1, 'a wiggle-free counts for the Silk Shaker; standing up on Easy does not');
  });
}

test('the old rule is gone: standing still on bark in 5-5 for 12 s costs nothing and holds nothing', () => {
  setDifficulty('normal');
  const sim = new RealPlay('5-5', 1);
  sim.safe = false;
  sim.stand(600, G);
  for (let i = 0; i < 3; i++) sim.frame({ right: true });
  const hp = sim.p.hp;
  sim.wait(12);
  assert.equal(sim.p.hp, hp);
  assert.equal(soft(sim).held, false);
  assert.equal(soft(sim).silk, 0);
});

test('the Silk Shaker: a shed is one wiggle-free now, and a medal already earned under the old rule is never taken away (an old save)', async () => {
  const { award, emptyStore, evaluate } = await import('./badges.ts');
  // (an old save: bronze and silver earned by the old rule's sheds, its counter at 45)
  const old = { ...emptyStore(), earned: { silk_5: 1000, silk_40: 2000 } };
  old.counters = { ...old.counters, silkShed: 45 };
  const ctx = { levels: [], gateFound: false, thornHeart: false };
  const now = evaluate({ ...ctx, store: old });
  assert.ok(now.includes('silk_5') && now.includes('silk_40'), 'both still held');
  assert.ok(!now.includes('silk_150'), 'gold not given');
  // (and with the counter somehow lower, a medal earned stays earned)
  const low = { ...old, counters: { ...old.counters, silkShed: 0 } };
  const after = award(low, ctx, 3000);
  assert.ok(evaluate({ ...ctx, store: after.store }).includes('silk_40'));
  assert.equal(after.store.earned.silk_40, 2000, 'its date unchanged');
});

test("a level that takes the soft rule as known (`known: ['soft']`): Dot never says it there, and the soft is as soft as ever", () => {
  for (const s of ['normal', 'easy'] as const) {
    const heard = (known?: Array<keyof typeof W5_TEACH>) => {
      setDifficulty(s);
      forgetSent();
      const lay = (q: 'normal' | 'easy') => ({ ...softToyLayout(q), ...(known ? { known } : {}) });
      DIRECT_LEVELS[SOFT_TOY] = { id: SOFT_TOY, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
      try {
        const sim = withFixtureConfig(threadFixtureLevel(SOFT_TOY), () => new RealPlay(SOFT_TOY, 1));
        const w5 = (sim.e as unknown as { w5: { held: boolean; onSoftNow: boolean } }).w5;
        let sat = false;
        // (on till he is over soft ground, then he stops on it)
        for (let k = 0; k < 30 * 40 && !sat; k++) { sim.frame(w5.onSoftNow && k % 200 > 60 ? {} : { right: true }); sat = w5.held; }
        for (let k = 0; k < 10; k++) sim.frame();
        return { sat, soft: sim.said.some((l) => l.text === W5_TEACH.soft), wiggle: sim.said.some((l) => l.text === W5_TEACH.sat) };
      } finally { delete DIRECT_LEVELS[SOFT_TOY]; }
    };
    assert.deepEqual(heard(), { sat: true, soft: true, wiggle: true }, `${s}, planted (no row): she says it`);
    assert.deepEqual(heard(['soft']), { sat: true, soft: false, wiggle: true }, `${s}: known, unsaid; he still sits, and is still told how to get off`);
    assert.throws(() => heard(['sofft' as 'soft']), /no such lesson as sofft/);
  }
  setDifficulty('normal');
});

test("and the web's lesson the same way (`known: ['soft', 'pads']`, 5-5): unsaid, on both settings; without the row she says it", () => {
  for (const s of ['normal', 'easy'] as const) {
    const heard = (known?: Array<keyof typeof W5_TEACH>) => {
      setDifficulty(s);
      forgetSent();
      const lay = (q: 'normal' | 'easy') => ({ ...padsToyLayout(q), ...(known ? { known } : {}) });
      DIRECT_LEVELS[PADS_TOY] = { id: PADS_TOY, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
      try {
        const sim = withFixtureConfig(threadFixtureLevel(PADS_TOY), () => new RealPlay(PADS_TOY, 1));
        for (let k = 0; k < 30 * 20; k++) sim.frame(k % 60 < 40 ? { right: true } : {});
        return sim.said.some((l) => l.text === W5_TEACH.pads);
      } finally { delete DIRECT_LEVELS[PADS_TOY]; }
    };
    assert.deepEqual([heard(), heard(['soft', 'pads'])], [true, false], s);
  }
  setDifficulty('normal');
});
