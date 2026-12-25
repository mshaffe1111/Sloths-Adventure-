/** The sure hand's run through a World 7 level (tools/inspect/wayHands.ts), every frame of it with its buttons, for thingsee.mjs --played: npx tsx tools/perf/thingroad.mts <stage> <normal|easy> <out.json> [seed, 1] */
import fs from 'node:fs';
import '../../src/game/headlessDom.ts';
const { handRun } = await import('../inspect/wayHands.ts'), { RealPlay } = await import('../../src/game/realPlay.ts');
const [id, setting, out, seed = '1'] = process.argv.slice(2), KEYS = ['left', 'right', 'up', 'down', 'jump', 'press', 'punch', 'hold'] as const;
const was = RealPlay.prototype.frame, all = new Map<object, number[][]>();
RealPlay.prototype.frame = function (...a: Parameters<typeof was>) {
  const r = was.apply(this, a), pad = (a[0] ?? {}) as Record<string, unknown>, L = all.get(this) ?? all.set(this, []).get(this)!;
  L.push([Math.round(this.p.x), Math.round(this.p.y), KEYS.reduce((n, k, i) => n + (pad[k] ? 1 << i : 0), 0) + (pad.kick === undefined ? 0 : (Number(pad.kick) + 2) << 8)]); return r;
};
const q = handRun(id, setting as never, 'quick', Number(seed)), road = [...all.values()].sort((a, b) => b.length - a.length)[0];
console.log(`${id} ${setting}: ${q.out ? 'to the end' : `NOT to the end (${q.at})`}, ${road.length} frames`); if (!q.out) process.exit(1);
fs.writeFileSync(out, JSON.stringify(road)); process.exit(0);
