import '../../../../src/game/headlessDom.ts';
import { generateStage } from '../../../../src/game/stageGenerator.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { validateStage } from '../../../../src/game/levelCheck.ts';
import { setDifficulty } from '../../../../src/game/difficulty.ts';
import { build56 } from '../../../../src/game/direct/level56.ts';
const c: any = generateAllLevels().find((l: any) => l.id === '5-6');
for (const d of ['normal', 'easy'] as const) { try {
  setDifficulty(d); const st: any = generateStage(c, d as any); const v = validateStage(st);
  console.log(d, v.ok, v.errors.join(' | ').slice(0, 1500));
} catch (e) { console.log(d, 'THROWS', (e as Error).message.replaceAll('; ', '\n   ')); } }
const { layout: L, marks: M } = build56('normal');
console.log('width', L.width, 'exit', M.exit.x, 'petals', L.beats.flatMap((b) => b.petals ?? []).length, 'flags', M.flags.length, 'maxgap', Math.max(...M.flags.map((q, i) => q.x - (M.flags[i - 1]?.x ?? 160)), M.exit.x - M.flags.at(-1)!.x));
console.log('LINE', M.at.map((a) => `${a.x}:${a.y}`).join(' '));
// flat single road: by px, the lowest floor's y and whether there is a second road (another floor, or a cloth he may go under or over)
const fl = L.beats.flatMap((b) => b.floors ?? []), cl = M.cloths; const hist: Record<number, number> = {}; let run = 0, best = 0, bx = 0, py = -1, long = 0, single = 0; const runs: number[] = [];
for (let x = 0; x < M.exit.x; x += 10) { const ys = fl.filter((q) => q.x0 <= x && q.x1 > x).map((q) => q.y); const two = ys.length > 1 || cl.some((q) => x > q.x0 && x < q.x1) || M.two.some((q) => x > q[0] && x < q[1]) || (x > M.rides[1].x0 && x < M.rides[1].x1); const y = Math.max(...ys);
  if (!two) { single += 10; hist[y] = (hist[y] ?? 0) + 10; } if (!two && y === py) run += 10; else { runs.push(run); run = two ? 0 : 10; } py = two ? -1 : y; if (run > best) { best = run; bx = x; } }
runs.push(run); long = runs.filter((r) => r > 500).reduce((a, b) => a + b, 0);
console.log('single road', (single / M.exit.x * 100).toFixed(1) + '%', 'longest run', best, 'at', bx, 'in runs over 500:', (long / M.exit.x * 100).toFixed(1) + '%', 'most on one height', Object.entries(hist).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([y, p]) => `${y}:${(p / M.exit.x * 100).toFixed(1)}%`).join(' '));
