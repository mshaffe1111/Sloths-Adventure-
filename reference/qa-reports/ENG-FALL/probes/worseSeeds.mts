// ENG-FALL2 (12-14): one castBots run replayed (castBots.ts castRun: CAST_BOTS[bot][setting], cap 1200, dotSetting) with every frame's
// position recorded. Prints JSON: the run's end/time/rescues (to match its castBots row), where he ended, the 100x100 px cells he spent
// the most time in (s), the time he first and last stood in each top cell, and the stage's platforms (for a base/head layout diff).
// Run from the tree to judge: cd <worktree>; npx tsx <this> <stage> <bot> <setting> <seed> [cap s, 1200; 1 for the layout only] > out.json
import path from 'node:path';
const root = process.cwd();
await import(path.join(root, 'src/game/headlessDom.ts'));
const cb = await import(path.join(root, 'tools/inspect/castBots.ts'));
const ft = await import(path.join(root, 'tools/inspect/firsttimer.ts'));
const [stage, bot, setting, seedS, capS] = process.argv.slice(2);
const seed = Number(seedS);
const who = cb.CAST_BOTS[bot][setting];
type P = { x: number; y: number; width: number; height: number; type?: string; broken?: boolean };
const cells = new Map<string, { n: number; first: number; last: number }>();
let frames = 0, plats: P[] | null = null, last = { x: 0, y: 0 };
const r = ft.firstTimer(stage, seed, who, { cap: Number(capS ?? 1200), dotSetting: true, onFrame(sim: { p: { x: number; y: number }; platforms: P[] }) {
  if (!plats) plats = sim.platforms.map((q) => ({ x: Math.round(q.x), y: Math.round(q.y), width: Math.round(q.width), height: Math.round(q.height), type: q.type }));
  const t = frames / 30; frames++;
  const k = `${Math.floor(sim.p.x / 100) * 100},${Math.floor(sim.p.y / 100) * 100}`;
  const c = cells.get(k) ?? { n: 0, first: t, last: t };
  c.n++; c.last = t; cells.set(k, c);
  last = { x: Math.round(sim.p.x), y: Math.round(sim.p.y) };
} });
const top = [...cells.entries()].sort((a, b) => b[1].n - a[1].n).slice(0, 6).map(([k, c]) => ({ cell: k, s: +(c.n / 30).toFixed(1), first: +c.first.toFixed(1), last: +c.last.toFixed(1) }));
console.log(JSON.stringify({ stage, bot, setting, seed, end: r.end, time: r.time, rescues: r.rescues, endAt: last, top, cells: Object.fromEntries([...cells].map(([k, c]) => [k, +(c.n / 30).toFixed(1)])), firsts: Object.fromEntries([...cells].map(([k, c]) => [k, +c.first.toFixed(1)])), stuck: r.stuck.map((s: { x: number; y: number; t: number; what: string }) => ({ x: Math.round(s.x), y: Math.round(s.y), t: s.t, what: s.what })), platforms: plats }));
