/**
 * THE BAR'S ROWS, PLAYED BY THE BOTS (ENG-34A; barBots.ts on src/game/direct/barHarness.ts): every bot of the cast, both settings, seeds
 * 1-16 (never seed 1 alone), in the real engine, over a direct level on a stage tempo with each of the bar's rows.
 *   - With the skills: every run reaches the exit with no life lost; no let-go off a liana comes down in the water (the swing he is judged
 *     on is the swing played); no drip finds a bot (BAR_SKILL.dripWait: he stands short of one whose fall his run would meet); no lit cap
 *     goes dark under a bot (the pad skill on caps in step, BAR_SKILL.inStep). Missed catches (into soft water, free: kid and adult
 *     cannot stand and wait at a lip, by design) and lit hops that fall short (a tier thumb's fumble, as on any pond) are counted and
 *     printed, not judged here; so is a 'late' cap (he came down on it with its shiver nearly spent: a hop that ran long, barBots.ts).
 *   - The in-step case: each bot set on the first cap just before the row shivers (barRun onCap). With inStep, no cap goes dark under
 *     a bot standing on it through the shiver.
 *   - Planted: dripWait off, drips find the bots; inStep off, in the in-step case, caps go dark under the bots waiting out the next
 *     one's shiver.
 */
import '../../src/game/headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { barRun, type BarRun } from './barBots.ts';
import { CAST_BOTS } from './castBots.ts';
import { BAR_SKILL } from './firsttimer.ts';
import type { Setting } from './tierBots.ts';

const SEEDS = Array.from({ length: 16 }, (_, i) => i + 1);
const sum = (rs: BarRun[], k: keyof BarRun) => rs.reduce((a, r) => a + (r[k] as number), 0);
function runs(bots: string[], settings: Setting[], seeds: number[], onCap = false): BarRun[] {
  const out: BarRun[] = [];
  for (const setting of settings) for (const bot of bots.filter((b) => CAST_BOTS[b]?.[setting])) for (const seed of seeds) out.push(barRun(bot, setting, seed, {}, 300, onCap));
  return out;
}

test('with the skills, every bot on both settings over seeds 1-16: the exit, no life lost, no let-go into the water, no drip on him, no cap dark under him', () => {
  const all = runs(Object.keys(CAST_BOTS), ['normal', 'easy'], SEEDS);
  assert.equal(all.length, 144);
  const bad = all.filter((r) => r.end !== 'shrine' || r.lives || r.leap || r.drips || r.sunk);
  assert.deepEqual(bad.map((r) => `${r.bot} ${r.setting} ${r.seed}: ${r.end}, lives ${r.lives}, leap ${r.leap}, drips ${r.drips}, sunk ${r.sunk}`), []);
  assert.ok(all.every((r) => r.held >= 2), 'every run swung both lianas');
  // (counted, not judged here: the catch into soft water and the lit hop that fell short)
  console.log(`# bar toy, 144 runs: exit ${all.filter((r) => r.end === 'shrine').length}, lives ${sum(all, 'lives')}, leap ${sum(all, 'leap')}, drips ${sum(all, 'drips')}, sunk ${sum(all, 'sunk')}; counted: late ${sum(all, 'late')}, catch ${sum(all, 'catch')}, short ${sum(all, 'short')}`);
});

test('planted: with dripWait off, drips find the bots (every bot, both settings, seeds 1-8)', () => {
  BAR_SKILL.dripWait = false;
  try {
    const all = runs(Object.keys(CAST_BOTS), ['normal', 'easy'], SEEDS.slice(0, 8));
    console.log(`# planted dripWait off, 72 runs: drips ${sum(all, 'drips')}`);
    assert.ok(sum(all, 'drips') >= 3, `drips found the bots ${sum(all, 'drips')} times`);
  } finally {
    BAR_SKILL.dripWait = true;
  }
});

test('the in-step case (set on the first cap a quarter second before the row shivers), every bot, both settings, seeds 1-16: with inStep no cap goes dark under a bot; planted, inStep off: they wait out the next cap\'s shiver and go down with it', () => {
  const with_ = runs(Object.keys(CAST_BOTS), ['normal', 'easy'], SEEDS, true);
  const bad = with_.filter((r) => r.end !== 'shrine' || r.lives || r.sunk);
  assert.deepEqual(bad.map((r) => `${r.bot} ${r.setting} ${r.seed}: ${r.end}, lives ${r.lives}, sunk ${r.sunk}`), []);
  BAR_SKILL.inStep = false;
  try {
    const off = runs(Object.keys(CAST_BOTS), ['normal', 'easy'], SEEDS, true);
    console.log(`# in-step case, 144 runs: with inStep sunk ${sum(with_, 'sunk')} (late ${sum(with_, 'late')}); planted off sunk ${sum(off, 'sunk')}`);
    assert.ok(sum(off, 'sunk') >= 72, `with inStep off, caps went dark under the bots ${sum(off, 'sunk')} times of 144`);
  } finally {
    BAR_SKILL.inStep = true;
  }
});
