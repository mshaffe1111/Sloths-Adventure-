// 5-9's rooms under every cast bot (DIRECT-59): one JSON line a run (misses and seconds by room), then a COUNTS line.
//   npx tsx tools/engine/d59bar.ts 1-12 [bots|all] [rooms by id]
import '../../src/game/headlessDom.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { withFixtureConfig, type RealPlay } from '../../src/game/realPlay.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { ROOMS_TOY } from '../../src/game/direct/roomsHarness.ts';
import { build59 } from '../../src/game/direct/level59.ts';
import type { Setting } from '../../src/game/direct/lay.ts';
import type { W5Play } from '../../src/game/w5Play.ts';
const { CAST_BOTS } = await import('../inspect/castBots.ts');
const { firstTimer } = await import('../inspect/firsttimer.ts');
const [a, b] = (process.argv[2] ?? '1-12').split('-').map(Number);
const bots = !process.argv[3] || process.argv[3] === 'all' ? Object.keys(CAST_BOTS) : process.argv[3].split(',');
const only = process.argv[4]?.split(',');
// (laid on the rooms toy's id and config until the level has its own row)
const id = ROOMS_TOY;
DIRECT_LEVELS[id] = { id, layouts: [{ normal: build59('normal', only).layout, easy: build59('easy', only).layout }] };
let runs = 0, bad = 0;
withFixtureConfig(threadFixtureLevel(id), () => {
  for (const bot of bots) for (const s of Object.keys(CAST_BOTS[bot]) as Setting[]) for (let seed = a; seed <= (b ?? a); seed++) {
    setDifficulty(s);
    const names = build59(s, only).rooms.map((r) => r.name.split(' ')[0]);
    const secs = names.map(() => 0);
    let why: string[] = [], n = 0, tries: number[] = [];
    // (ONE run gives every number of its line; judged as castBots.ts castRun judges it)
    const c = firstTimer(id, seed, CAST_BOTS[bot][s]!, { cap: 600, dotSetting: true, onFrame: (sim: RealPlay) => {
      const r = (sim.e as unknown as { w5: W5Play | null }).w5?.rooms;
      if (!r) return;
      if (r.at >= 0) secs[r.at] += 1 / 30;
      if (r.misses > n) { n = r.misses; why.push(`${names[r.at]}:${r.missed?.why}`); }
      tries = [...r.count];
    } });
    const lives = c.harms.filter((h) => h.kind === 'life').length;
    // (and he went into every room: a room nobody entered proves nothing)
    const ok = c.end === 'shrine' && (!c.goal || c.goal.got >= c.goal.need) && c.rescues === 0 && lives === 0 && tries.length === names.length && tries.every((n) => n > 0);
    runs++;
    if (!ok) bad++;
    console.log(JSON.stringify({ bot, s, seed, ok, end: c.end, time: +c.time.toFixed(1), rescues: c.rescues, lives, tries, secs: secs.map((q) => +q.toFixed(1)), why }));
  }
});
console.log(`COUNTS runs ${runs} bad ${bad}`);
