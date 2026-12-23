/**
 * The road a bot takes through a level, for roadwalk.mjs (after ENG-LIGHT's tools-path.mts): npx tsx tools/perf/roadof.mts <stage> [bot, middle] [seed, 1]
 * Writes tools/perf/roads/<stage>.json: [x, y, he stands] for every step in which he moved. Refused when the bot does not get to the end, or loses a heart on the way more than twice.
 */
import fs from 'node:fs';
import '../../src/game/headlessDom.ts';
const { RealPlay } = await import('../../src/game/realPlay.ts');
const { castRun } = await import('../inspect/castBots.ts');
const [id, who = 'middle', seed = '1'] = process.argv.slice(2);
const was = RealPlay.prototype.frame, road: number[][] = [];
let backs = 0;
RealPlay.prototype.frame = function (...a: Parameters<typeof was>) {
  const r = was.apply(this, a), p = this.p, l = road.at(-1);
  if (l && Math.abs(p.x - l[0]) > 200) backs++;
  if (!l || Math.abs(p.x - l[0]) + Math.abs(p.y - l[1]) >= 2) road.push([Math.round(p.x), Math.round(p.y), p.grounded ? 1 : 0]);
  return r;
};
const r = castRun(who as never, 'normal' as never, id, Number(seed)) as { pass: boolean; end: string; time?: number };
console.log(`${id}, ${who}, seed ${seed}: ${r.pass ? 'up to the end' : `NOT to the end (${r.end})`} in ${r.time?.toFixed(0)} s; ${road.length} steps, x ${road[0][0]} to ${road.at(-1)![0]}, put back or carried off ${backs} times`);
if (!r.pass || backs > 2) { console.log('no road written: try another bot or seed'); process.exit(1); }
fs.mkdirSync(new URL('./roads/', import.meta.url), { recursive: true });
fs.writeFileSync(new URL(`./roads/${id}.json`, import.meta.url), JSON.stringify(road));
process.exit(0);
