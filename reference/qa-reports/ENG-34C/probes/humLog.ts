// ENG-34C proof you can hear: the scheduled-event log of the hum toy (3-93) played on the real engine, both settings: a clean creep
// phrase, then a soft one (set off half a beat late), then a fall. Every cue the engine hands the sound: its game time, the step it was
// handed in, its voice, its pitch (the note it sounds), and the band's layers. The voice adds one octave for his bells (humVoice.ts).
//   npx tsx reference/qa-reports/ENG-34C/probes/humLog.ts
import '../../../../src/game/headlessDom.ts';
import { DIRECT_LEVELS } from '../../../../src/game/direct/registry.ts';
import type { Setting } from '../../../../src/game/direct/lay.ts';
import { RealPlay, withFixtureConfig } from '../../../../src/game/realPlay.ts';
import { setDifficulty } from '../../../../src/game/difficulty.ts';
import { HANG_DROP, ropeYAt } from '../../../../src/game/rope.ts';
import { tempoBar } from '../../../../src/game/tempo.ts';
import { sound } from '../../../../src/game/audio.ts';
import type { HumCue } from '../../../../src/game/humMusic.ts';
import { stepMidi } from '../../../../src/game/humTune.ts';
import { HUM_FIXTURE_ID, HUM_TEMPO, HUM_TOY, humToyBeat, humToyLayout, threadFixtureLevel } from '../../../../src/game/threadFixtureStage.ts';

const DT = 1 / 30;
const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const name = (m: number) => NAMES[m % 12] + (Math.floor(m / 12) - 1);
const VOICE_UP: Record<string, number> = { true: 12, soft: 12, band: 12 };
DIRECT_LEVELS[HUM_FIXTURE_ID] = { id: HUM_FIXTURE_ID, layouts: [{ normal: humToyLayout('normal'), easy: humToyLayout('easy') }] };
withFixtureConfig(threadFixtureLevel(HUM_FIXTURE_ID), () => {
  for (const s of ['normal', 'easy'] as Setting[]) {
    setDifficulty(s);
    const sim = new RealPlay(HUM_FIXTURE_ID, 1);
    const B = humToyBeat(s), bar = tempoBar(HUM_TEMPO, s === 'easy');
    const m = () => (sim.e as unknown as { humMusic: { layers: number } }).humMusic;
    const rows: string[] = [];
    let section = '';
    (sound as unknown as { humTick: (g: number, c: readonly HumCue[]) => void }).humTick = (now, cues) => {
      for (const c of cues) {
        const midi = stepMidi(c.step) + (VOICE_UP[c.kind] ?? 0) + (c.kind === 'pad' ? 0 : 0);
        const what = c.kind === 'pad' ? `chord ${name(midi - 12)}-${name(midi - 5)}-${name(midi)}` : name(midi);
        rows.push(`${section.padEnd(6)} g ${c.g.toFixed(3).padStart(7)} s  bar ${Math.floor(c.g / bar + 1e-9)} beat ${((c.g / B) % HUM_TEMPO.beats).toFixed(2)}  handed at ${now.toFixed(3)} (+${((now - c.g) * 1000).toFixed(0)} ms)  ${c.kind.padEnd(6)} step ${String(c.step).padStart(3)} ${what.padEnd(14)} layers ${m().layers}`);
      }
    };
    const hang = (x: number) => {
      const r = sim.ropes[0];
      sim.hang(r, x, ropeYAt(r, x) + HANG_DROP);
      sim.frame();
    };
    const toOne = (shift: number) => {
      for (let i = 0; i < 400; i++) {
        const one = Math.round((sim.t - shift) / bar) * bar;
        if (Math.abs(sim.t - shift - one) <= DT / 2 + 1e-9 && one > 0) return one;
        sim.frame();
      }
      throw new Error('no ONE');
    };
    const creep = () => {
      for (let i = 0; i < 900 && sim.p.x < HUM_TOY.root[1] - 30; i++) sim.frame({ right: true });
    };
    section = 'clean';
    sim.stand(HUM_TOY.ledge[0] + 40, 770);
    sim.frame();
    hang(sim.ropes[0].x0);
    const one = toOne(0);
    creep();
    for (let i = 0; i < Math.ceil((2 * bar) / DT); i++) sim.frame();
    section = 'soft';
    sim.stand(HUM_TOY.ledge[0] + 40, 770);
    sim.frame();
    hang(sim.ropes[0].x0);
    const one2 = toOne(B / 2);
    creep();
    for (let i = 0; i < Math.ceil(bar / DT); i++) sim.frame();
    section = 'fall';
    const over = HUM_TOY.water[0] + 300;
    hang(over);
    for (let i = 0; i < 90; i++) sim.frame({ down: true });
    const fellAt = sim.t;
    for (let i = 0; i < Math.ceil((2 * bar) / DT); i++) sim.frame();
    console.log(`== ${s}: beat ${B.toFixed(4)} s, bar of ${HUM_TEMPO.beats} = ${bar.toFixed(3)} s; clean try set off on the ONE at ${one.toFixed(3)}, soft try set off half a beat after the ONE at ${one2.toFixed(3)}; the fall's put-back by ${fellAt.toFixed(3)}, layers then ${m().layers}`);
    for (const r of rows) console.log(r);
  }
});
