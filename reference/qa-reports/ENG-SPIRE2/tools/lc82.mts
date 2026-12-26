// ENG-SPIRE2: which edge of the level check's graph (levelCheck.ts validateStage inspect) credits 4-9's block 82; the path to it from the
// start, every node named. npx tsx reference/qa-reports/ENG-SPIRE2/tools/lc82.mts [platform id]
import '../../../../src/game/headlessDom.ts';
import { levelConfig } from '../../../../src/game/realPlay.ts';
import { validateStage, type CheckGraph } from '../../../../src/game/levelCheck.ts';
import { generateStage } from '../../../../src/game/stageGenerator.ts';
const want = Number(process.argv[2] ?? 82);
const st = generateStage({ ...levelConfig('4-9'), unlocked: true }, 'normal');
let g: CheckGraph | null = null;
const v = validateStage(st, { slots: false, inspect: (x) => { g = x; } });
const G = g!;
const name = (k: string) => { const p = G.plats.find((q) => G.key(q) === k); return p ? `${k}[${p.id} x ${p.x}..${p.x + p.width} y ${p.y} h ${p.height}]` : k; };
const into = [...G.adj].filter(([, to]) => [...to].some((k) => G.plats.find((q) => G.key(q) === k)?.id === want)).map(([from]) => from);
console.log(`reachable ${v.reachableIds.includes(want)}; nodes with an edge into ${want}: ${into.map(name).join(' ; ')}`);
// (breadth first from every seen node with no way in: the start, then the path to the first node of `want`)
const target = G.plats.filter((q) => q.id === want).map((q) => G.key(q));
const startK = [...G.seen][0];
const prev = new Map<string, string>([[startK, '']]); const q = [startK];
while (q.length) { const k = q.shift()!; for (const n of G.adj.get(k) ?? []) if (!prev.has(n)) { prev.set(n, k); q.push(n); } }
for (const t of target) { const path: string[] = []; for (let k: string | undefined = t; k; k = prev.get(k) || undefined) path.unshift(name(k)); console.log(`path to ${t}: ${path.slice(-5).join(' -> ')}`); }
