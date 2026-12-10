// ENG-34C: does the note path make anything a frame? An hour of steps (108,000 at 30 a second) of the hum music with the whole band and
// (Easy) a running phrase, and of the audio clock's anchor, counting the young-generation collections V8 runs (node --trace-gc), against
// the same loop doing nothing. Run: node --expose-gc --trace-gc --import tsx <this> <normal|easy|empty>
import { humScore } from '../../../../src/game/humTune.ts';
import { HumMusic } from '../../../../src/game/humMusic.ts';
import { CueClock } from '../../../../src/audio/humVoice.ts';
import { humToyLayout, HUM_TEMPO } from '../../../../src/game/threadFixtureStage.ts';
import { tempoBar, tempoBeat } from '../../../../src/game/tempo.ts';
import { BarRun } from '../../../../src/game/phrase.ts';
import type { Thread } from '../../../../src/game/thread.ts';

const mode = process.argv[2] ?? 'normal';
const easy = mode === 'easy';
const L = humToyLayout(easy ? 'easy' : 'normal');
const threads: Thread[] = [];
const ledges: any[] = [];
for (const b of L.beats) { for (const t of b.threads ?? []) threads.push({ id: threads.length, ...t } as Thread); for (const l of b.ledges ?? []) ledges.push(l); }
const m = new HumMusic(humScore(threads, ledges), { bar: tempoBar(HUM_TEMPO, easy), beat: tempoBeat(HUM_TEMPO, easy), beats: 3 }, easy);
for (let k = 0; k < 3; k++) m.hear({ kind: 'phrase', phrase: 'creep', t: 0, true: 6, total: 6, clean: true }, 0);
// (the engine's own bar, phrase.ts BarRun, as the engine hands it: its phraseStart is what Easy reads each step)
const bar = new BarRun(HUM_TEMPO, easy, ledges);
const clock = new CueClock();
let sink = 0;
(globalThis as any).gc();
console.log('--- loop start');
for (let i = 0; i < 108000; i++) {
  const g = i / 30;
  if (mode === 'empty') { sink += g; continue; }
  clock.step(g, 1000 + g);
  for (const c of m.step(g, bar)) sink += clock.at(c.g, 1000 + g) + c.step;
}
console.log('--- loop end', sink > 0);
