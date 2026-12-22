// The toy bar for ENG-W5F's toys (src/game/direct/dareHarness.ts, 5-75 to 5-79): every cast bot (castBots.ts CAST_BOTS), both settings, the
// seeds given; one JSON line a run, then a COUNTS line. `none`: no bot means to take an orchid, so any taken went BY ACCIDENT; `all`: every
// bot takes every one it can; `seed`: a level's own mix. bad = not a clean pass (the shrine, no rescue), an accident, or ('all') an orchid
// left. A steam fall (`steamLives`) is a life lost out of a ride (up in the steam, or on the leaf after it) that was not over a floor.
// The runs are split over `of` processes: run `part` 1..of at the same time (never more than the cores).
//   npx tsx tools/engine/w5fbar.ts 5-75,5-76 1-12 none [part/of]
import '../../src/game/headlessDom.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { DARE_TOYS } from '../../src/game/direct/dareHarness.ts';
import { withFixtureConfig, type RealPlay } from '../../src/game/realPlay.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import type { Setting } from '../../src/game/direct/lay.ts';
const { castRun, CAST_BOTS } = await import('../inspect/castBots.ts');
const { firstTimer } = await import('../inspect/firsttimer.ts');
const { DARE_SKILL, dareOf } = await import('../inspect/dareBot.ts');

const range = (s: string) => s.split(',').flatMap((p) => { const [a, b] = p.split('-').map(Number); return Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i); });
const toys = (process.argv[2] ?? Object.keys(DARE_TOYS).join(',')).split(',');
const seeds = range(process.argv[3] ?? '1-12');
const take = (process.argv[4] ?? 'none') as 'none' | 'all' | 'seed';
const [part, of] = (process.argv[5] ?? '1/1').split('/').map(Number);
DARE_SKILL.take = take;
let n = 0, runs = 0, bad = 0, took = 0, accidents = 0, planted = 0, lives = 0;
for (const toy of toys) {
  DIRECT_LEVELS[toy] = { id: toy, layouts: [{ normal: DARE_TOYS[toy]('normal'), easy: DARE_TOYS[toy]('easy') }] };
  withFixtureConfig(threadFixtureLevel(toy), () => {
    for (const bot of Object.keys(CAST_BOTS)) for (const s of Object.keys(CAST_BOTS[bot]) as Setting[]) for (const seed of seeds) {
      if (n++ % of !== part - 1) continue;
      setDifficulty(s);
      let sim: RealPlay | null = null, was = 0;
      const down: string[] = [];
      const r = firstTimer(toy, seed, CAST_BOTS[bot][s]!, { cap: 1200, dotSetting: true, onFrame: (q: RealPlay) => {
        sim = q;
        const lost = (q.e as unknown as { statLivesLost: number }).statLivesLost;
        if (lost > was) down.push(`${Math.round(q.p.x)}@${q.t.toFixed(1)}`);
        was = lost;
      } });
      const c = sim ? dareOf(sim)!.count : { picked: 0, carries: 0, of: 0 };
      const plants = c.picked - c.carries, accident = take === 'none' && c.picked > 0;
      const ok = r.end === 'shrine' && r.rescues === 0 && !accident && !(take === 'all' && c.picked < c.of);
      runs++; took += c.picked; planted += plants; lives += was;
      if (accident) accidents++;
      if (!ok) bad++;
      console.log(JSON.stringify({ toy, bot, setting: s, seed, take, end: r.end, rescues: r.rescues, lives: was, back: down, time: +r.time.toFixed(1), picked: c.picked, of: c.of, planted: plants, ok, ...(ok ? {} : { why: r.rescueWhat ?? r.stuck?.slice(-1) }) }));
    }
  });
  delete DIRECT_LEVELS[toy];
}
void castRun;
console.log(`COUNTS take ${take} runs ${runs} bad ${bad} accidents ${accidents} picked ${took} planted ${planted} lives ${lives}`);
