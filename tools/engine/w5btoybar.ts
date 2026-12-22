// The toy bar for ENG-W5B's toys (5-83 trolley, 5-84 glide-in, 5-85 hop props, 5-86 shy orchids, 5-87 rows, 5-88 the pond, 5-89 the teaching pool, 5-96 what a fall costs): every
// cast bot (castBots.ts castRun: the first-timer kid and adult, the child, middle and expert tiers), both settings, the seeds given; one
// JSON line a run, then a COUNTS line. bad = not a clean pass (the shrine, its goal, no rescue), or pushed into a trolley's body, or held
// in a seat past SOFT.easyUp on Easy.
//   npx tsx tools/engine/w5btoybar.ts 5-83,5-84,5-85,5-86,5-87 1-12
import '../../src/game/headlessDom.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { withFixtureConfig, type RealPlay } from '../../src/game/realPlay.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { SOFT, TROLLEY } from '../../src/game/w5Kit.ts';
import { TROLLEY_TOY, trolleyToyLayout } from '../../src/game/direct/trolleyHarness.ts';
import { ARRIVE_TOY, arriveToyLayout } from '../../src/game/direct/arriveHarness.ts';
import { PROPS_TOY, propsToyLayout } from '../../src/game/direct/propsHarness.ts';
import { SHY_TOY, shyToyLayout } from '../../src/game/direct/shyHarness.ts';
import { POND_TOY, pondToyLayout, POOL_TOY, poolToyLayout, ROWS_TOY, rowsToyLayout } from '../../src/game/direct/rowsHarness.ts';
import { FALL_TOY, fallToyLayout } from '../../src/game/direct/fallHarness.ts';
import type { DirectLayout, Setting } from '../../src/game/direct/lay.ts';
const { castRun, CAST_BOTS } = await import('../inspect/castBots.ts');
const { firstTimer } = await import('../inspect/firsttimer.ts');


/** a trolley's solid body as the engine has it now (narrowed over its seat's inner end while the seat is out) */
const bodyOf = (sim: RealPlay, tr: { body?: number }) => (sim.e as unknown as { platforms: Array<{ id: number; x: number; width: number }> }).platforms.find((q) => q.id === tr.body);
const bodyX = (sim: RealPlay, tr: { body?: number }, st: { x: number }) => bodyOf(sim, tr)?.x ?? st.x;
const bodyW = (sim: RealPlay, tr: { body?: number }) => bodyOf(sim, tr)?.width ?? TROLLEY.w;
const LAYOUTS: Record<string, (s: Setting) => DirectLayout> = { [TROLLEY_TOY]: trolleyToyLayout, [ARRIVE_TOY]: arriveToyLayout, [PROPS_TOY]: propsToyLayout, [SHY_TOY]: shyToyLayout, [ROWS_TOY]: rowsToyLayout, [POND_TOY]: pondToyLayout, [POOL_TOY]: poolToyLayout, [FALL_TOY]: fallToyLayout };
const range = (s: string) => s.split(',').flatMap((p) => { const [a, b] = p.split('-').map(Number); return Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i); });
const toys = (process.argv[2] ?? Object.keys(LAYOUTS).join(',')).split(',');
const seeds = range(process.argv[3] ?? '1-12');
let runs = 0, bad = 0;
const badBy: Record<string, number> = {};
for (const toy of toys) {
  DIRECT_LEVELS[toy] = { id: toy, layouts: [{ normal: LAYOUTS[toy]('normal'), easy: LAYOUTS[toy]('easy') }] };
  withFixtureConfig(threadFixtureLevel(toy), () => {
    for (const bot of Object.keys(CAST_BOTS)) for (const s of Object.keys(CAST_BOTS[bot]) as Setting[]) for (const seed of seeds) {
      setDifficulty(s);
      let sits = 0, was = false, held = 0, most = 0, inside = 0;
      firstTimer(toy, seed, CAST_BOTS[bot][s]!, { cap: 1200, dotSetting: true, onFrame: (sim: RealPlay) => {
        const w5 = (sim.e as unknown as { w5: { held: boolean; softNow: { phase: string }; trolleyView: ReadonlyArray<{ tr: { y: number; body?: number }; st: { x: number; phase: string } }> } | null }).w5;
        if (!w5) return;
        const h = w5.held && w5.softNow.phase !== 'pop';
        if (h && !was) sits++;
        was = h;
        held = h ? held + 1 / 30 : 0;
        most = Math.max(most, held);
        const p = sim.p;
        for (const { tr, st } of w5.trolleyView) if (st.phase !== 'home' && p.x > bodyX(sim, tr, st) + 2 && p.x < bodyX(sim, tr, st) + bodyW(sim, tr) - 2 && p.y > tr.y - TROLLEY.h + 4 && p.y <= tr.y + 2) inside++;
      } });
      const r = castRun(bot, s, toy, seed);
      const ok = r.pass && r.rescues === 0 && inside === 0 && !(s === 'easy' && most > SOFT.easyUp + 0.1);
      runs++;
      if (!ok) { bad++; badBy[toy] = (badBy[toy] ?? 0) + 1; }
      console.log(JSON.stringify({ toy, bot, setting: s, seed, end: r.end, pass: r.pass, rescues: r.rescues, lives: r.lives, hits: r.hits, time: +r.time.toFixed(1), sits, held: +most.toFixed(2), inside, ok }));
    }
  });
  delete DIRECT_LEVELS[toy];
}
console.log(`COUNTS runs ${runs} bad ${bad}${Object.keys(badBy).length ? ` (bad by toy ${JSON.stringify(badBy)})` : ''}`);
