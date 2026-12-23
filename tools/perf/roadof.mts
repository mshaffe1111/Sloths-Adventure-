/**
 * The road a bot takes through a level, with every button it presses, for roadwalk.mjs (after ENG-LIGHT's tools-path.mts): npx tsx tools/perf/roadof.mts <stage> [bot, middle] [seed, 1]
 * Writes tools/perf/roads/<stage>.json: every frame of it, [x, y, he stands, the pad] (the pad as one number, walkpad.mjs). Refused when the bot does not get to the end, or is put
 * back or carried off more than twice.
 */
import fs from 'node:fs';
import '../../src/game/headlessDom.ts';
const { RealPlay } = await import('../../src/game/realPlay.ts');
const { castRun } = await import('../inspect/castBots.ts');
const { packPad } = await import('./walkpad.mjs');
const [id, who = 'middle', seed = '1'] = process.argv.slice(2);
// (the bot tries things on engines of their own too: the road is the longest one's)
const was = RealPlay.prototype.frame, all = new Map<object, { road: number[][]; backs: number }>();
RealPlay.prototype.frame = function (...a: Parameters<typeof was>) {
  const r = was.apply(this, a), p = this.p, q = all.get(this) ?? all.set(this, { road: [], backs: 0 }).get(this)!, l = q.road.at(-1);
  if (l && Math.abs(p.x - l[0]) > 200) q.backs++;
  q.road.push([Math.round(p.x), Math.round(p.y), p.grounded ? 1 : 0, packPad(a[0] ?? {})]);
  return r;
};
const r = castRun(who as never, 'normal' as never, id, Number(seed)) as { pass: boolean; end: string; time?: number };
const { road, backs } = [...all.values()].sort((a, b) => b.road.length - a.road.length)[0];
console.log(`${all.size} engines; ${id}, ${who}, seed ${seed}: ${r.pass ? 'up to the end' : `NOT to the end (${r.end})`} in ${r.time?.toFixed(0)} s; ${road.length} frames, x ${road[0][0]} to ${road.at(-1)![0]}, put back or carried off ${backs} times`);
if (!r.pass || backs > 2) { console.log('no road written: try another bot or seed'); process.exit(1); }
fs.mkdirSync(new URL('./roads/', import.meta.url), { recursive: true });
fs.writeFileSync(new URL(`./roads/${id}.json`, import.meta.url), JSON.stringify(road));
process.exit(0);
