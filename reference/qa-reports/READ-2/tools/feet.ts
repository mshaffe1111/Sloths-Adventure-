/** READ-2: 5-7's places to stop: where he comes onto each storey (a) and the foot of its ways up (b), from the floors as the engine has them */
import * as L from '../../../../src/game/direct/level57.ts';
const ft = await import('../../../../tools/inspect/firsttimer.ts');
const s = (process.argv[2] ?? 'normal') as 'normal';
const r = (L as any).build57(s); let P: any[] = []; try { ft.firstTimer('5-7', 1, { ...ft.FT_KID, setting: s }, { cap: 1, onFrame: (sim: any) => { P = sim.e.platforms; } } as any); } catch {}
const G = (L as any).TREE57.ground; const out: any[] = [{ n: '00-foot', x: 470, y: P.find((f: any) => f.x <= 480 && f.x + f.width > 520 && f.y > 5800)?.y ?? G, dir: 1 }];
r.marks.storeys.forEach((q: any, i: number) => { const d = q.to > q.from ? 1 : -1; const X = (u: number) => q.from + d * u; const line = G - q.y;
  const put = (k: string, u: number, h: number) => { const x = X(u), y = line - h; const f = P.filter((f: any) => f.x - 4 <= x && x + 44 <= f.x + f.width + 4 && Math.abs(f.y - y) < 40).sort((a: any, b: any) => Math.abs(a.y - y) - Math.abs(b.y - y))[0]; out.push({ n: `${String(i + 1).padStart(2, '0')}${k}-${q.name.replace(/ /g, '-')}`, x: Math.round(x), y: f ? f.y : y, dir: d, ...(f ? {} : { nofloor: 1 }) }); };
  const a = q.roads[0], z = q.roads[q.roads.length - 1]; put('a', (a[0] + Math.min(a[1], a[0] + 120)) / 2, a[2]); put('b', Math.max(z[0] + 40, Math.min(z[1] - 60, Math.abs(q.to - q.from) - 40)), z[2]); });
console.log(JSON.stringify(out));
