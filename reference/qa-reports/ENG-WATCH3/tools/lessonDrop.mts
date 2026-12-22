import path from 'node:path'; import { pathToFileURL } from 'node:url';
const at = (f: string) => import(pathToFileURL(path.join(process.cwd(), f)).href);
await at('src/game/headlessDom.ts');
const { CAST_BOTS } = await at('tools/inspect/castBots.ts'); const { firstTimer } = await at('tools/inspect/firsttimer.ts'); const { inDanger } = await at('src/game/dotGuideWatch.ts');
for (const q of process.argv.slice(2)) { const [st, bot, set, key] = q.split(':'); let sent = -1, seen = 0, dang = 0, up: Record<string, number> = {}, fr = 0, hurt = 0, out = '', hooked = false, others = new Set<string>();
firstTimer(st, 1, CAST_BOTS[bot][set], { cap: 1200, dotSetting: true, onFrame: (sim: any, run: any) => { const e = sim.e; const Q = run.dot.queue;
  if (!hooked) { hooked = true; const w = e.callbacks.onLesson; e.callbacks.onLesson = (id: string, x: number, h: boolean) => { w(id, x, h); if (id === key && !out) { sent = sim.t; if (!Q.waiting.some((v: any) => v.line.key === `lesson:${key}:0`) && Q.cur?.line.key !== `lesson:${key}:0`) out = `never queued (help setting or already up); moves`; } }; }
  if (sent < 0 || out) return; const w = Q.waiting.find((v: any) => v.line.key.startsWith(`lesson:${key}`)); fr++;
  if (inDanger(run.view)) dang++; if (Q.cur) { up[Q.cur.line.key.slice(0, 26)] = (up[Q.cur.line.key.slice(0, 26)] ?? 0) + 1; } for (const v of Q.waiting) if (v !== w) others.add(v.line.key.slice(0, 24));
  if (!w) out = Q.cur?.line.key.startsWith(`lesson:${key}`) ? 'SAID' : `gone after ${(sim.t - sent).toFixed(1)} s (danger ${(dang / 30).toFixed(1)} s; up: ${Object.entries(up).map(([k, n]) => `${k} ${(n / 30).toFixed(1)} s`).join(', ') || 'none'}; also waiting: ${[...others].join(', ') || 'none'})`; } });
console.log(`${q}: sent ${sent.toFixed(1)} s, ${out || 'still waiting at the end'}`); }
process.exit(0);
