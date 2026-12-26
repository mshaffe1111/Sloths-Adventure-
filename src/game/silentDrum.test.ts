/**
 * A STAGE THAT KEEPS ITS BAR FOR ITS LIANAS AND NO DRUM (ENG-W5E; tempo.ts TempoSpec.silent, engine.ts drumStep; toy 5-71): the drum is never put on the
 * audio clock, and every liana swings on the bar exactly as it does with the drum, frame by frame, both settings.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { withFixtureConfig, RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { SILK_TOY, silkToyLayout } from './direct/webHarness.ts';
import { sound } from './audio.ts';
import { tempoBar } from './tempo.ts';
import { vinePeriod } from './physics.ts';

/** ten seconds of the toy: how often the drum was asked for, and where every liana was */
function run(silent: boolean, s: 'normal' | 'easy') {
  const was = sound.drumTick;
  let drum = 0;
  sound.drumTick = () => { drum++; };
  setDifficulty(s);
  const layout = silkToyLayout(s);
  layout.tempo = { ...layout.tempo!, silent: silent ? true : undefined };
  DIRECT_LEVELS[SILK_TOY] = { id: SILK_TOY, layouts: [{ normal: layout, easy: layout }] };
  try {
    return withFixtureConfig(threadFixtureLevel(SILK_TOY), () => {
      const sim = new RealPlay(SILK_TOY, 1), at: string[] = [];
      for (let f = 0; f < 300; f++) { sim.frame({}); at.push(sim.vines.filter((v) => !v.slip).map((v) => (v.swingAngle ?? 0).toFixed(5)).join(' ')); }
      const bar = tempoBar((sim.stage as { tempo: Parameters<typeof tempoBar>[0] }).tempo, s === 'easy');
      return { drum, at, onBar: sim.vines.filter((v) => !v.slip).every((v) => Math.abs(vinePeriod(v) - bar) < 1e-9 && v.swingPhase !== undefined) };
    });
  } finally { delete DIRECT_LEVELS[SILK_TOY]; sound.drumTick = was; setDifficulty('normal'); }
}

for (const s of ['normal', 'easy'] as const) test(`silent (${s}): no drum, and every liana on the bar as before, frame by frame; with the drum it is asked for every step`, () => {
  const quiet = run(true, s), loud = run(false, s);
  assert.equal(quiet.drum, 0);
  assert.ok(loud.drum >= 300, `${loud.drum}`);
  assert.deepEqual(quiet.at, loud.at);
  assert.ok(new Set(quiet.at).size > 60, 'and they do swing');
  assert.ok(quiet.onBar);
});
