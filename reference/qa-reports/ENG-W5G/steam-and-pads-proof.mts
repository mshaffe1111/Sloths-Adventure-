import './src/game/headlessDom.ts';
import { DIRECT_LEVELS } from './src/game/direct/registry.ts';
import { withFixtureConfig } from './src/game/realPlay.ts';
import { setDifficulty } from './src/game/difficulty.ts';
import { threadFixtureLevel } from './src/game/threadFixtureStage.ts';
import { TREE_TOY } from './src/game/direct/rudeHarness.ts';
const { CAST_BOTS } = await import('./tools/inspect/castBots.ts'); const { firstTimer } = await import('./tools/inspect/firsttimer.ts');
const G = 1900, y = (k: number) => G - k * 340, S = 'moss_stone' as const, L0 = 300;
const base = { nets: [{ x0: L0, x1: L0 + 96, top: y(1) - 70, bottom: G }], climbs: [{ x: L0 + 150, top: y(1) - 30, bottom: G - 6 }] };
const toys: Record<string, any> = {
  steady: { width: 2200, height: 2150, spawn: { x: 900, floor: G }, exit: { x: 700, floor: y(2) }, beats: [{ name: 's', x0: 0, x1: 2200, ...base, floors: [{ x0: 0, x1: 2200, y: G, style: S }, { x0: 396, x1: 1900, y: y(1), style: S, thin: 34 }, { x0: 500, x1: 1410, y: y(2), style: S, thin: 34 }], steam: [{ x: 1540, floor: y(1), top: y(2) - 200 }] }] },
  pads: { width: 2600, height: 2150, spawn: { x: 900, floor: G }, exit: { x: 2300, floor: y(1) - 40 }, beats: [{ name: 'p', x0: 0, x1: 2600, ...base, floors: [{ x0: 0, x1: 2600, y: G, style: S }, { x0: 396, x1: 1300, y: y(1), style: S, thin: 34 }, { x0: 1830, x1: 2600, y: y(1) - 40, style: S, thin: 34 }], pads: [{ id: 'a', at: [{ x: 1400, y: y(1) - 10, n: 0 }, { x: 1560, y: y(1) - 30, n: 2 }, { x: 1720, y: y(1) - 50, n: 4 }] }] }] },
};
toys.breath = { ...toys.steady, beats: [{ ...toys.steady.beats[0], steam: [{ x: 1540, floor: y(1), top: y(2) - 200, breath: { rest: 1.6 } }] }] };
for (const name of process.argv[2].split(',')) for (const bot of process.argv[3].split(',')) for (const s of Object.keys(CAST_BOTS[bot]) as any[]) { let o = ''; for (const seed of [1, 2, 3]) {
  DIRECT_LEVELS[TREE_TOY] = { id: TREE_TOY, layouts: [{ normal: toys[name], easy: toys[name] }] } as any; setDifficulty(s);
  try { const r: any = withFixtureConfig(threadFixtureLevel(TREE_TOY), () => firstTimer(TREE_TOY, seed, CAST_BOTS[bot][s]!, { cap: 150, dotSetting: true })); o += ` ${r.end}/${Math.round(r.time)}s/r${r.rescues}/h${r.harms.length}${r.stuck.length ? JSON.stringify(r.stuck.map((q: any) => [q.x, q.y, q.what]).slice(0, 2)) : ''}`; } catch (e: any) { o += ' ERR ' + e.message.slice(0, 200); } } console.log(name, bot, s, o); }
