// DIRECT-48: the KEEP skills on 4-8 itself (bots48 plays only the toys): with each skill off, a bot must fail where that skill is needed
//   npx tsx tools/inspect/skills48.ts <fruit|hide|none> [bot] [setting] [seed]
import '../../src/game/headlessDom.ts';
import { KEEP_SKILL } from './firsttimer.ts';
import { castRun } from './castBots.ts';
const [off = 'none', bot = 'middle', setting = 'normal', seed = '1'] = process.argv.slice(2);
if (off !== 'none') (KEEP_SKILL as Record<string, boolean>)[off] = false;
const r = castRun(bot, setting as 'normal' | 'easy', '4-8', +seed);
console.log(JSON.stringify({ off, bot, setting, seed: +seed, end: r.end, pass: r.pass, time: r.time, rescues: r.rescues, hits: r.hits, hitBy: r.hitBy, stuck: r.stuck.slice(0, 3) }));
