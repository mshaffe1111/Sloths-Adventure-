/** A test bot's way through a level, for sidebyside.mjs: npx tsx tools/perf/sidebyside.road.mts <level> <out.json>   ([x, y, on the ground, climbing, facing] a frame) */
import fs from 'node:fs';
import '../../src/game/headlessDom.ts';

const { RealPlay } = await import('../../src/game/realPlay.ts');
const { castRun } = await import('../inspect/castBots.ts');
const [level, out] = process.argv.slice(2);
if (!level || !out) throw new Error('npx tsx tools/perf/sidebyside.road.mts <level> <out.json>');
const frame = RealPlay.prototype.frame, road: number[][] = [];
RealPlay.prototype.frame = function (this: InstanceType<typeof RealPlay>, ...a: Parameters<typeof frame>) {
  const r = frame.apply(this, a), p = (this as unknown as { e: { player: { x: number; y: number; grounded: boolean; climbing: boolean; facing: number } } }).e.player;
  road.push([Math.round(p.x), Math.round(p.y), p.grounded ? 1 : 0, p.climbing ? 1 : 0, p.facing]);
  return r;
};
for (const [who, seed] of [['middle', 1], ['expert', 1], ['adult', 1], ['adult', 3]] as const) {
  road.length = 0;
  const r = castRun(who as never, 'normal' as never, level, seed);
  if (!r.pass) continue;
  fs.writeFileSync(out, JSON.stringify(road));
  console.log(`${level}: the ${who} bot's way, ${road.length} frames, ${out}`);
  process.exit(0);
}
throw new Error(`no bot came through ${level}`);
