/**
 * THE PLAIN BOTS (ENG-34E; plainBots.ts) on both of 3-4's toys (the bar toy, direct/barHarness.ts; the hum toy, threadFixtureStage.ts),
 * Normal and Easy, seeds 1-16 (never seed 1 alone), in the real engine through the game's own InputEngine, with no rescue:
 *   - THE NEW PLAYER (knows only what the screen shows or says) and THE CAREFUL PLAYER (moves only on what a piece shows) each reach the
 *     exit of both toys on both settings on every seed, no life lost, and the never-stuck guard finds no span.
 *   - PLANTED: a player who stands for good past a point (a player and a piece waiting on each other, made sure): the guard names the
 *     span with the toy, his x and his phase, on both toys.
 * A failed run is a PIECE FAULT for the lead (the toy is not changed to pass): the assertion prints the run's last moves.
 */
import '../../src/game/headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PLAIN, plainPlay, spanLine, type PlainKind, type PlainRun } from './plainBots.ts';
import { BAR_TOY, withBarToy } from '../../src/game/direct/barHarness.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { withFixtureConfig } from '../../src/game/realPlay.ts';
import { HUM_FIXTURE_ID, humToyLayout, threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';

const SEEDS = Array.from({ length: 16 }, (_, i) => i + 1);
const SETTINGS = ['normal', 'easy'] as const;
function onToy(toy: 'bar' | 'hum', kind: PlainKind, setting: 'normal' | 'easy', seed: number, standAt = Infinity): PlainRun {
  if (toy === 'bar') return withBarToy(() => plainPlay('bar', BAR_TOY, kind, setting, seed, 240, standAt));
  DIRECT_LEVELS[HUM_FIXTURE_ID] = { id: HUM_FIXTURE_ID, layouts: [{ normal: humToyLayout('normal'), easy: humToyLayout('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(HUM_FIXTURE_ID), () => plainPlay('hum', HUM_FIXTURE_ID, kind, setting, seed, 240, standAt)); } finally { delete DIRECT_LEVELS[HUM_FIXTURE_ID]; }
}
const sum = (rs: PlainRun[], k: 'hits' | 'lives' | 'splashes' | 'knocks') => rs.reduce((a, r) => a + r[k], 0);

for (const kind of ['new', 'careful'] as PlainKind[]) {
  test(`THE ${kind === 'new' ? 'NEW' : 'CAREFUL'} PLAYER, both toys, both settings, seeds 1-16, no rescue: every run reaches the exit, no life lost, the guard finds no span`, () => {
    const all: PlainRun[] = [];
    for (const toy of ['bar', 'hum'] as const) for (const s of SETTINGS) for (const seed of SEEDS) all.push(onToy(toy, kind, s, seed));
    assert.equal(all.length, 64);
    const bad = all.filter((r) => r.end !== 'exit' || r.lives || r.still.length);
    for (const toy of ['bar', 'hum']) for (const s of SETTINGS) {
      const rs = all.filter((r) => r.toy === toy && r.setting === s);
      console.log(`# ${kind} player, ${toy} toy, ${s}, 16 seeds: exit ${rs.filter((r) => r.end === 'exit').length}, rescues 0, lives ${sum(rs, 'lives')}, still spans ${rs.reduce((a, r) => a + r.still.length, 0)}; counted: hits ${sum(rs, 'hits')}, drip knocks ${sum(rs, 'knocks')}, splashes ${sum(rs, 'splashes')}, slowest ${Math.max(...rs.map((r) => r.t))} s`);
    }
    assert.deepEqual(bad.map((r) => `${r.toy} ${r.setting} seed ${r.seed}: ${r.end} at x ${r.x} after ${r.t} s, lives ${r.lives}; ${r.still.map(spanLine).join('; ')}; last: ${r.log.slice(-6).join(' / ')}`), []);
  });
}

test(`PLANTED: a player who stands for good past a point: the never-stuck guard (bound ${PLAIN.bound} s) names the span with the toy, his x and his phase, both toys, both settings`, () => {
  for (const [toy, at] of [['bar', 1500], ['hum', 300]] as const) for (const s of SETTINGS) {
    const r = onToy(toy, 'new', s, 1, at);
    console.log(`# planted stand (${toy}, ${s}): ${r.end}; ${r.still.map(spanLine).join('; ')}`);
    assert.equal(r.end, 'time');
    assert.ok(r.still.length >= 1, `${toy} ${s}: the guard found no span`);
    assert.match(spanLine(r.still[0]), new RegExp(`^${toy} x \\d+: nothing changed for \\d+(\\.\\d)? s from .*PLANT: stands for good`));
  }
});
