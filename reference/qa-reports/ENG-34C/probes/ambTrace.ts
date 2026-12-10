// ENG-34C, the lead's condition (i): on a hum stage the cave's ambience keeps sounding while the recorded piece and the court drum rest.
// The real game sound (game/audio.ts -> conductor.ts) with a stand-in audio core (no browser): the ambience World 3 plays (worldsData
// 'deep_cave', set as App.tsx sets it), the engine's music state handed every step as the frame loop hands it, the audio clock moving with
// game time. Every bar: what the ambience is doing, each recorded stem's level (loops.ts stemLevel of the conductor's state), the drum's
// voices and the hum's voices so far. The hum toy (3-93: a clean creep phrase) beside 3-2 (World 3, no hum) and 2-9 (the court drum).
//   npx tsx reference/qa-reports/ENG-34C/probes/ambTrace.ts
import '../../../../src/game/headlessDom.ts';
import { DIRECT_LEVELS } from '../../../../src/game/direct/registry.ts';
import { RealPlay, withFixtureConfig } from '../../../../src/game/realPlay.ts';
import { setDifficulty } from '../../../../src/game/difficulty.ts';
import { HANG_DROP, ropeYAt } from '../../../../src/game/rope.ts';
import { sound } from '../../../../src/game/audio.ts';
import { STEM_ROLES, stemLevel, type StemName } from '../../../../src/audio/loops.ts';
import type { MusicState } from '../../../../src/audio/adaptive.ts';
import { tempoBar } from '../../../../src/game/tempo.ts';
import { HUM_FIXTURE_ID, HUM_TOY, humToyLayout, threadFixtureLevel } from '../../../../src/game/threadFixtureStage.ts';

const g = globalThis as unknown as Record<string, unknown>;
(g.window as Record<string, unknown>).setTimeout ??= () => 0;
const node = () => ({ gain: { value: 1, cancelScheduledValues() {}, setValueAtTime() {}, linearRampToValueAtTime() {}, setTargetAtTime() {} }, frequency: { value: 0, setTargetAtTime() {} }, Q: { value: 0 }, type: '', connect() {}, disconnect() {} });
const ctx = { currentTime: 100, state: 'running', createGain: node, createBiquadFilter: node };
const c = (sound as unknown as { c: Record<string, unknown> }).c;
const amb = { type: null as string | null, starts: [] as string[], stops: 0, start(t: string) { this.type = t; this.starts.push(t); }, stop() { this.type = null; this.stops++; }, update() {} };
let drums = 0, hums = 0, bandHums = 0;
c.core = { ctx, sfx: node(), music: node(), amb: node() };
c.amb = amb;
c.muted = false;
c.drumVoice = () => void drums++;
c.humVoice = (_c: unknown, _b: unknown, kind: string) => { hums++; if (kind === 'pad' || kind === 'bass' || kind === 'figure') bandHums++; };
const stems = Object.keys(STEM_ROLES) as StemName[];

function trace(id: string, play: (sim: RealPlay, every: () => void) => void) {
  setDifficulty('normal');
  sound.setMusicState({ danger: 0, dark: 0, exit: 0, puzzle: 0, boss: 0, mood: null, band: null });
  amb.starts.length = 0;
  amb.stops = 0;
  drums = hums = bandHums = 0;
  const sim = new RealPlay(id, 1);
  sound.setAmbient('deep_cave');
  const bar = sim.stage.tempo ? tempoBar(sim.stage.tempo, false) : 2.85;
  let next = 0;
  const every = () => {
    ctx.currentTime = 100 + sim.t;
    sound.setMusicState((sim.e as unknown as { musicState(n: number): Partial<MusicState> }).musicState(9999));
    if (sim.t + 1e-9 < next) return;
    next += bar;
    const st = c.musicState as MusicState;
    const lv = stems.map((s) => `${s} ${stemLevel(s, st).toFixed(2)}`).join(' ');
    console.log(`${id.padEnd(4)} t ${sim.t.toFixed(2).padStart(6)}  ambience ${amb.type} (started ${amb.starts.length}, stopped ${amb.stops})  band ${st.band ?? 'null'}  stems: ${lv}  drum voices ${drums}  hum voices ${hums} (band ${bandHums})`);
  };
  play(sim, every);
}
const frames = (sim: RealPlay, n: number, every: () => void, pad = {}) => { for (let i = 0; i < n; i++) { sim.frame(pad); every(); } };

DIRECT_LEVELS[HUM_FIXTURE_ID] = { id: HUM_FIXTURE_ID, layouts: [{ normal: humToyLayout('normal'), easy: humToyLayout('easy') }] };
withFixtureConfig(threadFixtureLevel(HUM_FIXTURE_ID), () => trace(HUM_FIXTURE_ID, (sim, every) => {
  sim.stand(HUM_TOY.ledge[0] + 40, 770);
  frames(sim, 1, every);
  const r = sim.ropes[0];
  sim.hang(r, r.x0, ropeYAt(r, r.x0) + HANG_DROP);
  frames(sim, 1, every);
  while (Math.abs(sim.t / 2.85 - Math.round(sim.t / 2.85)) > 1 / 60) frames(sim, 1, every);
  for (let i = 0; i < 900 && sim.p.x < HUM_TOY.root[1] - 30; i++) frames(sim, 1, every, { right: true });
  frames(sim, 30 * 9, every);
}));
for (const id of ['3-2', '2-9']) trace(id, (sim, every) => { for (let i = 0; i < 600; i++) frames(sim, 1, every, i % 50 < 35 ? { right: true } : {}); });
