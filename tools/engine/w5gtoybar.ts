// The toy bar for ENG-W5G's toys (5-50 cloth, 5-51 butlers, 5-52 tugs, 5-53 camp, 5-54 tree): every cast bot (castBots.ts), both settings, the seeds given; one
// JSON line a run, then a COUNTS line. bad = not a clean pass (the shrine, its goal, no rescue, no life), or a heart lost, or his body found in a solid table.
//   npx tsx tools/engine/w5gtoybar.ts cloth,butlers,tugs,camp,tree 1-12 [bot,bot]
import '../../src/game/headlessDom.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { withFixtureConfig, type RealPlay } from '../../src/game/realPlay.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { RUDE_TOYS } from '../../src/game/direct/rudeHarness.ts';
import type { Setting } from '../../src/game/direct/lay.ts';
import type { RudePlay } from '../../src/game/w5RudePlay.ts';
const { castRun, CAST_BOTS } = await import('../inspect/castBots.ts');
const { firstTimer } = await import('../inspect/firsttimer.ts');

const range = (s: string) => s.split(',').flatMap((p) => { const [a, b] = p.split('-').map(Number); return Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i); });
const toys = (process.argv[2] ?? Object.keys(RUDE_TOYS).join(',')).split(',') as Array<keyof typeof RUDE_TOYS>;
const seeds = range(process.argv[3] ?? '1-12');
const bots = process.argv[4]?.split(',') ?? Object.keys(CAST_BOTS);
let runs = 0, bad = 0;
const badBy: Record<string, number> = {}, sum: Record<string, { runs: number; crept: number; sat: number; ways: Set<string> }> = {};
for (const name of toys) {
  const T = RUDE_TOYS[name];
  const S = (sum[name] = { runs: 0, crept: 0, sat: 0, ways: new Set<string>() });
  DIRECT_LEVELS[T.id] = { id: T.id, layouts: [{ normal: T.layout('normal'), easy: T.layout('easy') }] };
  withFixtureConfig(threadFixtureLevel(T.id), () => {
    for (const bot of bots) for (const s of Object.keys(CAST_BOTS[bot]) as Setting[]) for (const seed of seeds) {
      setDifficulty(s);
      let crept = 0, sat = 0, was = false, inside = 0, frames = 0;
      const way: string[] = [];
      firstTimer(T.id, seed, CAST_BOTS[bot][s]!, { cap: 1200, dotSetting: true, onFrame: (sim: RealPlay) => {
        const r = (sim.e as unknown as { w5: { rude: RudePlay | null } | null }).w5?.rude, p = sim.p;
        frames++;
        const k = p.netId !== undefined ? 'net' : p.climbing ? 'vine' : p.grounded && sim.platforms.some((q) => !q.broken && q.height === 30 && Math.abs(q.y - p.y) < 2 && p.x > q.x && p.x < q.x + q.width) ? 'bough' : '';
        if (k && way[way.length - 1] !== k) way.push(k);
        if (!r) return;
        if (r.creeping) crept++;
        if (r.dozing && !was) sat++;
        was = r.dozing;
        for (const [i, c] of (r.view.w.cloths ?? []).entries()) if (r.view.under !== i && p.x > c.x0 + 2 && p.x < c.x1 - 2 && p.y > c.y - 60 && p.y <= c.y + 2) inside++;
      } });
      const r = castRun(bot, s, T.id, seed);
      const ok = r.pass && r.rescues === 0 && r.lives === 0 && r.hits === 0 && inside === 0;
      runs++;
      S.runs++; S.crept += crept / 30; S.sat += sat; for (const w of way) S.ways.add(w);
      if (!ok) { bad++; badBy[name] = (badBy[name] ?? 0) + 1; }
      console.log(JSON.stringify({ toy: T.id, bot, setting: s, seed, end: r.end, pass: r.pass, rescues: r.rescues, lives: r.lives, hits: r.hits, time: +r.time.toFixed(1), crept: +(crept / 30).toFixed(1), sat, inside, ...(name === 'tree' ? { way: way.join('>') } : {}), ok }));
      void frames;
    }
  });
  delete DIRECT_LEVELS[T.id];
}
for (const [k, v] of Object.entries(sum)) console.log(`SUM ${k} runs ${v.runs} crept ${v.crept.toFixed(0)} s sat ${v.sat} ways ${[...v.ways].join(',')}`);
console.log(`COUNTS runs ${runs} bad ${bad}${Object.keys(badBy).length ? ` (bad by toy ${JSON.stringify(badBy)})` : ''}`);
