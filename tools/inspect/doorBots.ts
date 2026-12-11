/**
 * The bots on 3-7's door toy (ENG-37B; src/game/direct/doorHarness.ts, 3-85): castBots' tier bots and the first-timer (castRun), both
 * settings, on the real engine, the toy found by id while the run lasts (realPlay.ts withFixtureConfig); and THE WANDERER, a player lost in
 * the hall (back and forth over ground already seen), who must hear Dot's help (lostWatch.ts) rung 1 then rung 2. Each bot row says
 * whether Dot's lost help was said in the run (`lost`: the rungs; a quick bot hears none) and whether the run plays the same with the
 * hum row taken out (`humSame`: the hum is for the ear only). One JSON line a run, then a summary.
 *   npx tsx tools/inspect/doorBots.ts [--seeds 1-12]
 */
import '../../src/game/headlessDom.ts';
import { castRun, CAST_BOTS } from './castBots.ts';
import { RealPlay, withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { DOOR, DOOR_TOY, doorToyLayout } from '../../src/game/direct/doorHarness.ts';
import { LOST, LostWatch, type LostRung } from '../../src/game/lostWatch.ts';
import type { DirectLayout, Setting } from '../../src/game/direct/lay.ts';

const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const [a, b] = (arg('--seeds') ?? '1-12').split('-').map(Number);
const seeds = Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i);
const id = DOOR_TOY;
const use = (layout: (s: Setting) => DirectLayout) => { DIRECT_LEVELS[id] = { id, layouts: [{ normal: layout('normal'), easy: layout('easy') }] }; };
const noHum = (s: Setting) => { const L = doorToyLayout(s); delete L.hum; return L; };

// (every rung any lost watch answers in the run: the tool's own ear on the piece, lostWatch.ts LostWatch.step)
const heard: LostRung[] = [];
const step = LostWatch.prototype.step;
LostWatch.prototype.step = function (this: LostWatch, ...args: Parameters<LostWatch['step']>) {
  const r = step.apply(this, args);
  if (r) heard.push(r);
  return r;
};

const sum: Record<string, { runs: number; pass: number; lost: number; humSame: number; times: number[] }> = {};
let failures = 0;
withFixtureConfig(threadFixtureLevel(id), () => {
  for (const bot of Object.keys(CAST_BOTS)) for (const setting of ['normal', 'easy'] as const) {
    if (!CAST_BOTS[bot][setting]) continue;
    for (const seed of seeds) {
      use(doorToyLayout);
      heard.length = 0;
      const r = castRun(bot, setting, id, seed);
      const lost = heard.map((h) => h.key);
      use(noHum);
      const q = castRun(bot, setting, id, seed);
      const humSame = q.end === r.end && q.time === r.time && q.hits === r.hits && q.lives === r.lives && JSON.stringify(q.stuck) === JSON.stringify(r.stuck);
      const ok = r.pass && lost.length === 0 && humSame;
      if (!ok) failures++;
      console.log(JSON.stringify({ bot, setting, seed, end: r.end, pass: r.pass, time: r.time, hits: r.hits, lives: r.lives, rescues: r.rescues, stuck: r.stuck, dark: r.dark, lost, humSame, line: ok ? 'PASS' : 'FAIL' }));
      const k = `${bot} ${setting}`;
      const s = (sum[k] ??= { runs: 0, pass: 0, lost: 0, humSame: 0, times: [] });
      s.runs++; if (r.pass) s.pass++; if (lost.length) s.lost++; if (humSame) s.humSame++; s.times.push(Math.round(r.time));
    }
  }
  // THE WANDERER: back and forth over the hall's first stretch (ground he saw in its first trip), a long while; Dot's rungs as said
  use(doorToyLayout);
  for (const setting of ['normal', 'easy'] as const) {
    const C = LOST[setting];
    for (const seed of seeds) {
      setDifficulty(setting);
      heard.length = 0;
      const sim = new RealPlay(id, seed);
      let dir = 1;
      for (let i = 0; i < 30 * (C.rung1 + C.rung2 + 15); i++) {
        if (sim.p.x > 800) dir = -1;
        if (sim.p.x < 300) dir = 1;
        sim.frame(dir > 0 ? { right: true } : { left: true });
      }
      setDifficulty('normal');
      const said = sim.said.filter((l) => l.o?.lost).map((l) => ({ t: +l.t.toFixed(2), x: Math.round(l.x), key: l.o!.lost!.key, at: l.o!.lost!.at ?? null, text: l.text }));
      const ok = said.length === 2 && said[0].key === 'struggle:lost:0:1' && said[1].key === 'struggle:lost:0:2' && !!said[1].at && said[1].at.x > said[1].x && said[1].at.x <= DOOR.mouth;
      if (!ok) failures++;
      console.log(JSON.stringify({ bot: 'wanderer', setting, seed, said, line: ok ? 'PASS' : 'FAIL' }));
      const k = `wanderer ${setting}`;
      const s = (sum[k] ??= { runs: 0, pass: 0, lost: 0, humSame: 0, times: [] });
      s.runs++; if (ok) s.pass++; if (said.length) s.lost++;
      s.times.push(said[0] ? Math.round(said[0].t) : -1);
    }
  }
});
for (const [k, s] of Object.entries(sum)) {
  if (k.startsWith('wanderer')) console.log(`${k}: ${s.pass}/${s.runs} heard rung 1 then rung 2 toward the arch; rung 1 at ${s.times.join(',')} s`);
  else console.log(`${k}: ${s.pass}/${s.runs} passed to the exit (no rescue), ${s.lost} heard the lost help (want 0), ${s.humSame}/${s.runs} the same run without the hum row, times ${s.times.join(',')} s`);
}
console.log(`doorBots: ${failures === 0 ? 'PASS' : 'FAIL'} (${failures} failing lines)`);
process.exitCode = failures ? 1 : 0;
