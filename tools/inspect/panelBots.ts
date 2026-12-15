/**
 * The bots on 4-1's toys (ENG-41A P6: the panel ledge, src/game/direct/panelHarness.ts, 4-81; the claw pitch, clawHarness.ts, 4-82; the
 * horn, hornHarness.ts, 4-83): castBots' tier
 * bots and the first-timer (castRun) and the plain bots' careful player with the never-stuck guard (plainPlay), both settings, on the
 * real engine, the toy found by id while the run lasts (realPlay.ts withFixtureConfig). A story panel holds play on the engine's own
 * steps: the bot's thumbs do nothing while it holds, it waits it out, then climbs on. Each run counts the holds that started and ended
 * (the engine's panelShow, watched); a run PASSES when it reaches the door with no rescue and every laid panel started and ended once.
 * One JSON line a run, then a summary.
 *   npx tsx tools/inspect/panelBots.ts [--seeds 1-12] [--toy 4-81]
 */
import '../../src/game/headlessDom.ts';
import { castRun, CAST_BOTS } from './castBots.ts';
import { plainPlay } from './plainBots.ts';
import { withFixtureConfig } from '../../src/game/realPlay.ts';
import { GameEngine } from '../../src/game/engine.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import type { DirectLayout, Setting } from '../../src/game/direct/lay.ts';
import { PANEL_TOY, panelToyLayout } from '../../src/game/direct/panelHarness.ts';
import { CLAW_TOY, clawToyLayout } from '../../src/game/direct/clawHarness.ts';
import { HORN_TOY, hornToyLayout } from '../../src/game/direct/hornHarness.ts';

const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const [a, b] = (arg('--seeds') ?? '1-12').split('-').map(Number);
const seeds = Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i);
/** the toys this file plays: id, the fixture word, the layout */
const TOYS: Record<string, { word: string; lay: (s: Setting) => DirectLayout }> = {
  [PANEL_TOY]: { word: 'panels', lay: panelToyLayout }, [CLAW_TOY]: { word: 'claw', lay: clawToyLayout }, [HORN_TOY]: { word: 'horn', lay: hornToyLayout },
};
const id = arg('--toy') ?? PANEL_TOY;
const toy = TOYS[id];
if (!toy) throw new Error(`no toy ${id}`);
DIRECT_LEVELS[id] = { id, layouts: [{ normal: toy.lay('normal'), easy: toy.lay('easy') }] };
const laid = toy.lay('normal').beats.flatMap((q) => q.panels ?? []).length;

// (the holds, watched: every start and end the engine tells the app, through its one panelShow)
const proto = GameEngine.prototype as unknown as { panelShow(this: { panelHold: { id: string; line: number } | null }, whole: boolean): void };
const show = proto.panelShow;
let starts: string[] = [];
let ends = 0;
let wasHolding = false;
proto.panelShow = function (whole: boolean) {
  const h = this.panelHold;
  if (h && h.line === 0 && !whole && !wasHolding) starts.push(h.id);
  if (!h) ends++;
  wasHolding = !!h;
  show.call(this, whole);
};
const fresh = () => { starts = []; ends = 0; wasHolding = false; };
const holdsOk = () => starts.length === laid && new Set(starts).size === laid && ends === laid;

let lines = 0, passes = 0;
const sum: Record<string, { runs: number; pass: number; times: number[] }> = {};
withFixtureConfig(threadFixtureLevel(id), () => {
  for (const bot of Object.keys(CAST_BOTS)) for (const setting of ['normal', 'easy'] as const) {
    if (!CAST_BOTS[bot][setting]) continue;
    for (const seed of seeds) {
      fresh();
      const r = castRun(bot, setting, id, seed);
      const pass = r.pass && holdsOk();
      console.log(JSON.stringify({ toy: id, bot, setting, seed, end: r.end, door: r.pass, holds: starts.length, ended: ends, laid, time: r.time, lives: r.lives, stuck: r.stuck, verdict: pass ? 'PASS' : 'FAIL' }));
      lines++; if (pass) passes++;
      const s = (sum[`${bot} ${setting}`] ??= { runs: 0, pass: 0, times: [] });
      s.runs++; if (pass) s.pass++; s.times.push(Math.round(r.time));
    }
  }
  for (const setting of ['normal', 'easy'] as const) for (const seed of seeds) {
    fresh();
    const r = plainPlay(toy.word, id, 'careful', setting, seed);
    const pass = r.end === 'exit' && !r.still.length && holdsOk();
    console.log(JSON.stringify({ toy: id, bot: 'careful', setting, seed, end: r.end, holds: starts.length, ended: ends, laid, t: Math.round(r.t), lives: r.lives, still: r.still, verdict: pass ? 'PASS' : 'FAIL' }));
    lines++; if (pass) passes++;
    const s = (sum[`careful ${setting}`] ??= { runs: 0, pass: 0, times: [] });
    s.runs++; if (pass) s.pass++; s.times.push(Math.round(r.t));
  }
});
for (const [k, s] of Object.entries(sum)) console.log(`${k}: ${s.pass}/${s.runs} PASS, times ${s.times.join(',')} s`);
console.log(`panelBots ${id} seeds ${seeds[0]}-${seeds[seeds.length - 1]}: ${passes}/${lines} PASS`);
process.exit(passes === lines ? 0 : 1);
