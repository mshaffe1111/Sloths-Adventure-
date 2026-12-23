/** READ-2: 5-7, 170 px short of each storey's lamp (the lamp stands at the foot of its ways up), as places for foot.cjs */
import * as L from '../../../../src/game/direct/level57.ts';
const ft = await import('../../../../tools/inspect/firsttimer.ts'); const s = (process.argv[2] ?? 'normal') as 'normal';
const r = (L as any).build57(s); let P: any[] = []; try { ft.firstTimer('5-7', 1, { ...ft.FT_KID, setting: s }, { cap: 1, onFrame: (sim: any) => { P = sim.e.platforms; } } as any); } catch {}
const out: any[] = []; const lamps = r.layout.beats.flatMap((b: any) => (b.lights ?? []).filter((q: any) => q.kind === 'lamp'));
r.marks.storeys.forEach((q: any, i: number) => { const d = q.to > q.from ? 1 : -1, line = 5900 - q.y; const l = lamps.filter((k: any) => Math.abs(k.floor - line) < 110 && (k.x - q.from) * d > 1000).sort((a: any, b: any) => (b.x - a.x) * -d)[0]; if (!l) return;
  for (const back of [210, 250, 170, 130]) { const x = l.x - d * back - 22; const f = P.filter((f: any) => f.x <= x + 5 && f.x + f.width >= x + 60 && Math.abs(f.y - line) < 100).sort((a: any, b: any) => a.y - b.y)[0]; if (f) { out.push({ n: `${String(i + 1).padStart(2, '0')}c-${q.name.replace(/ /g, '-')}`, x: Math.round(x), y: f.y, dir: d }); break; } } });
console.log(JSON.stringify(out));
