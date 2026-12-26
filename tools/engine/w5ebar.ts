// The toy bar for ENG-W5E's toys (5-70 to 5-74, src/game/direct/webHarness.ts): every cast bot, both settings, the seeds given; one JSON line a run,
// then a COUNTS line. bad = not a clean pass (the shrine, its goal, no rescue), or a life lost; `falls` = times he came off a group's leaves
// short of its far end (never bad by itself on a toy with moss under it);
// `crossed` = the groups he crossed by their leaves (one that ends at a liana counts no crossing).
//   npx tsx tools/engine/w5ebar.ts 5-70,5-71 1-12 [bot,bot]
import '../../src/game/headlessDom.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { withFixtureConfig, type RealPlay } from '../../src/game/realPlay.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { WEB_TOYS } from '../../src/game/direct/webHarness.ts';
import type { Setting } from '../../src/game/direct/lay.ts';
import type { W5Pads } from '../../src/game/w5Pads.ts';
const { castRun, CAST_BOTS } = await import('../inspect/castBots.ts');
const { firstTimer } = await import('../inspect/firsttimer.ts');
const range = (s: string) => s.split(',').flatMap((p) => { const [a, b] = p.split('-').map(Number); return Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i); });
const toys = (process.argv[2] ?? Object.keys(WEB_TOYS).join(',')).split(','), seeds = range(process.argv[3] ?? '1-12'), bots = process.argv[4]?.split(',') ?? Object.keys(CAST_BOTS);
let runs = 0, bad = 0, falls = 0, over = 0, all = 0;
const badBy: Record<string, number> = {};
for (const toy of toys) {
  DIRECT_LEVELS[toy] = { id: toy, layouts: [{ normal: WEB_TOYS[toy]('normal'), easy: WEB_TOYS[toy]('easy') }] };
  withFixtureConfig(threadFixtureLevel(toy), () => {
    for (const bot of bots) for (const s of Object.keys(CAST_BOTS[bot]) as Setting[]) for (const seed of seeds) {
      setDifficulty(s);
      let on = -1, fell = 0, crossed = 0, groups = 0;
      firstTimer(toy, seed, CAST_BOTS[bot][s]!, { cap: 1200, dotSetting: true, onFrame: (sim: RealPlay) => {
        const web = (sim.e.w5 as { web: W5Pads }).web;
        groups = web.groups.length;
        crossed = Math.max(crossed, (sim.e.moments as string[]).filter((m) => m.startsWith('pads:') && m.endsWith(':crossed')).length);
        const i = web.st.findIndex((q) => q.trod >= 0);
        if (i >= 0) on = i;
        else if (on >= 0 && sim.p.grounded) { const z = web.groups[on].pads[web.groups[on].pads.length - 1]; if ((sim.p.x - z.x) * web.groups[on].dir < 0 || Math.abs(sim.p.y - z.y) > 90) fell++; on = -1; }
      } });
      const r = castRun(bot, s, toy, seed);
      const ok = r.pass && r.rescues === 0 && r.lives === 0;
      runs++; falls += fell; over += crossed; all += groups;
      if (!ok) { bad++; badBy[toy] = (badBy[toy] ?? 0) + 1; }
      console.log(JSON.stringify({ toy, bot, setting: s, seed, end: r.end, pass: r.pass, rescues: r.rescues, lives: r.lives, hits: r.hits, time: +r.time.toFixed(1), falls: fell, crossed: `${crossed}/${groups}`, ok, ...(ok ? {} : { stuck: r.stuck.slice(0, 3) }) }));
    }
  });
  delete DIRECT_LEVELS[toy];
}
console.log(`COUNTS runs ${runs} bad ${bad} falls ${falls} groups crossed ${over}/${all}${Object.keys(badBy).length ? ` (bad by toy ${JSON.stringify(badBy)})` : ''}`);
