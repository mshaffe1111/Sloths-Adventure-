// 3-4's notes and band on the REAL engine (ENG-34C): the hum toy (threadFixtureStage.ts 3-93) played by hand on both settings, every cue the
// engine hands the sound (game/audio.ts humTick) recorded on game time; and the stages that do not hum sound as they did (2-9's court
// drum, 3-2), the lead's ruling 12-08 9:44 PM.
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import type { Setting } from './direct/lay.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { HANG_DROP, ropeYAt } from './rope.ts';
import { tempoBar } from './tempo.ts';
import { sound } from './audio.ts';
import type { MusicState } from '../audio/adaptive.ts';
import type { HumCue } from './humMusic.ts';
import { TUNE_STEPS } from './humTune.ts';
import { HUM_FIXTURE_ID, HUM_TEMPO, HUM_TOY, humToyBeat, humToyLayout, threadFixtureLevel } from './threadFixtureStage.ts';

const DT = 1 / 30;

/** every call the engine makes to the sound's beat and music while `fn` runs */
type Heard = { cues: Array<HumCue & { now: number }>; drums: number; humTicks: number; bands: Array<MusicState['band']> };
/** the music's state the engine hands the sound (engine.ts musicState, read as the frame loop reads it: RealPlay runs no frame loop) */
const bandOf = (sim: RealPlay): MusicState['band'] => (sim.e as unknown as { musicState(near: number): Partial<MusicState> }).musicState(9999).band;
function listen<T>(fn: (heard: Heard) => T): T {
  const s = sound as unknown as Record<string, (...a: unknown[]) => unknown>;
  const was = { humTick: s.humTick, drumTick: s.drumTick };
  const heard: Heard = { cues: [], drums: 0, humTicks: 0, bands: [] };
  s.humTick = (now: unknown, cues: unknown) => {
    heard.humTicks++;
    for (const c of cues as HumCue[]) heard.cues.push({ ...c, now: now as number });
  };
  s.drumTick = () => void heard.drums++;
  try {
    return fn(heard);
  } finally {
    Object.assign(s, was);
  }
}

function withToy<T>(fn: () => T): T {
  DIRECT_LEVELS[HUM_FIXTURE_ID] = { id: HUM_FIXTURE_ID, layouts: [{ normal: humToyLayout('normal'), easy: humToyLayout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(HUM_FIXTURE_ID), fn);
  } finally {
    delete DIRECT_LEVELS[HUM_FIXTURE_ID];
    setDifficulty('normal');
  }
}

/** stand still until game time is `shift` s after a ONE (to within half a step) */
function waitForOne(sim: RealPlay, setting: Setting, shift = 0): number {
  const bar = tempoBar(HUM_TEMPO, setting === 'easy');
  for (let i = 0; i < 400; i++) {
    const one = Math.round((sim.t - shift) / bar) * bar;
    if (Math.abs(sim.t - shift - one) <= DT / 2 + 1e-9 && one > 0) return one;
    sim.frame();
  }
  throw new Error('no ONE in 13 s');
}
function hangAtRoot(sim: RealPlay) {
  const r = sim.ropes[0];
  sim.hang(r, r.x0, ropeYAt(r, r.x0) + HANG_DROP);
  sim.frame();
  return r;
}
function creepPast(sim: RealPlay, x: number) {
  for (let i = 0; i < 900 && sim.p.x < x; i++) sim.frame({ right: true });
}
const music = (sim: RealPlay) => (sim.e as unknown as { humMusic: { layers: number } | null }).humMusic;

/** one run of the toy's creep: a clean try, then a soft one, then a fall from the root; what was heard at each */
export function playCreep(s: Setting) {
  return listen((heard) => {
    setDifficulty(s);
    const sim = new RealPlay(HUM_FIXTURE_ID, 1);
    const B = humToyBeat(s), bar = tempoBar(HUM_TEMPO, s === 'easy');
    // a clean try: from the listening ledge (its phrase starts as he steps off it), set off on ONE, a steady creep
    sim.stand(HUM_TOY.ledge[0] + 40, 770);
    sim.frame();
    hangAtRoot(sim);
    const one = waitForOne(sim, s);
    const c0 = heard.cues.length;
    creepPast(sim, HUM_TOY.root[1] - 30);
    for (let i = 0; i < Math.ceil((2 * bar) / DT); i++) sim.frame();
    const clean = heard.cues.slice(c0);
    const afterClean = music(sim)!.layers;
    heard.bands.push(bandOf(sim));
    // back to the ledge, a soft try (half a beat late): his notes ring pale, the band stays
    sim.stand(HUM_TOY.ledge[0] + 40, 770);
    sim.frame();
    hangAtRoot(sim);
    const one2 = waitForOne(sim, s, B / 2) - 0;
    const c1 = heard.cues.length;
    creepPast(sim, HUM_TOY.root[1] - 30);
    sim.frame();
    const during = () => (sim.e as unknown as { bar: { during(t: number): unknown } }).bar.during(sim.t);
    for (let i = 0; i < 400 && during(); i++) sim.frame();
    const soft = heard.cues.slice(c1);
    const afterSoft = music(sim)!.layers;
    // a fall into the pool once the phrase is over (no ledge to go back to: the pool's own put-back): back to the hum all the same
    const outside = during();
    const root = sim.ropes[0], over = HUM_TOY.water[0] + 300;
    sim.hang(root, over, ropeYAt(root, over) + HANG_DROP);
    sim.frame();
    for (let i = 0; i < 90; i++) sim.frame({ down: true });
    const afterFall = music(sim)!.layers;
    heard.bands.push(bandOf(sim));
    const c2 = heard.cues.length;
    for (let i = 0; i < Math.ceil((2 * bar) / DT); i++) sim.frame();
    const quiet = heard.cues.slice(c2);
    return { sim, B, bar, one, one2, clean, soft, quiet, afterClean, afterSoft, afterFall, heard, during: outside };
  });
}

test('THE TOY, played on the engine, both settings: a clean creep rings the tune\'s first six notes TRUE on their beats (Easy: the band plays the weak three), the band comes in on the next ONE; a soft try rings pale; a fall drops it to the hum; the court drum never plays', () => {
  withToy(() => {
    for (const s of ['normal', 'easy'] as Setting[]) {
      const r = playCreep(s);
      const voices = r.clean.filter((c) => c.kind === 'true' || c.kind === 'soft' || c.kind === 'band');
      assert.deepEqual(voices.map((c) => c.step), TUNE_STEPS.slice(0, 6), `${s}: the tune's notes in order`);
      assert.deepEqual(voices.map((c) => c.kind), s === 'easy' ? ['true', 'band', 'true', 'band', 'true', 'band'] : Array(6).fill('true'), `${s}: who rings which`);
      // each on its beat (the creep set off on ONE: on the beat to the step's part), and never put on the clock after the step it was seen + 2
      voices.forEach((c, i) => {
        const due = r.one + (HUM_TOY.countIn + i) * r.B;
        assert.ok(Math.abs(c.g - due) <= DT + 1e-6, `${s}: note ${i} at ${c.g.toFixed(4)}, its beat ${due.toFixed(4)}`);
        assert.ok(c.now - c.g <= 2 * DT + 1e-6, `${s}: note ${i} handed ${(c.now - c.g).toFixed(4)} s after its time`);
      });
      // the band: one layer, from a ONE after the phrase was told
      const pads = r.clean.filter((c) => c.kind === 'pad');
      assert.equal(r.afterClean, 1, `${s}: one layer after a clean phrase`);
      assert.ok(pads.length >= 1, `${s}: the pad came in`);
      assert.ok(pads.every((c) => Math.abs(c.g / r.bar - Math.round(c.g / r.bar)) < 1e-6), `${s}: a pad off the bar line`);
      assert.ok(pads[0].g > voices[5].g, `${s}: the band came in before the phrase was done`);
      assert.ok(r.clean.every((c) => c.kind !== 'bass' && c.kind !== 'figure'), `${s}: more than one layer`);
      // the soft try: his notes pale, the same pitches, the band kept
      const softs = r.soft.filter((c) => c.kind === 'soft');
      assert.ok(softs.length >= 3, `${s}: soft notes ${softs.length}`);
      assert.equal(r.afterSoft, 1, `${s}: a soft phrase took the band away`);
      // the fall (outside a phrase): back to the hum, and nothing of the band after it
      assert.equal(r.during, null, `${s}: the fall was meant to be outside a phrase`);
      assert.equal(r.afterFall, 0, `${s}: the fall kept the band`);
      assert.equal(r.quiet.filter((c) => c.kind === 'pad' || c.kind === 'bass' || c.kind === 'figure').length, 0, `${s}: the band played on after the fall`);
      // drumless: a hum stage never ticks the court's drum; its music state says it is the band's
      assert.equal(r.heard.drums, 0, `${s}: the court's drum played on a hum stage`);
      assert.deepEqual(r.heard.bands, [1, 0], `${s}: the music state's band (the recorded piece rests on a hum stage)`);
    }
  });
});

test('a stage that does not hum sounds as it did: 2-9 (the court drum) and 3-2 tick the drum as before, hear no hum and keep the recorded piece (band null)', () => {
  for (const id of ['2-9', '3-2']) {
    listen((heard) => {
      setDifficulty('normal');
      const sim = new RealPlay(id, 1);
      for (let i = 0; i < 300; i++) {
        sim.frame(i % 40 < 30 ? { right: true } : {});
        if (i % 10 === 0) heard.bands.push(bandOf(sim));
      }
      assert.equal(heard.humTicks, 0, `${id}: the hum ticked`);
      assert.ok(heard.bands.length > 0 && heard.bands.every((b) => b === null), `${id}: the band was set`);
      assert.equal(heard.drums > 0, !!sim.stage.tempo, `${id}: the drum ticked ${heard.drums} times, tempo ${!!sim.stage.tempo}`);
      if (id === '2-9') assert.ok(heard.drums >= 299, `2-9's drum ticked ${heard.drums} times in 300 steps`);
    });
  }
});
