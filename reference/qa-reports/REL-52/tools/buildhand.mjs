// buildhand.mjs <port> <ids>: buildcheck's question for the hand-made levels (it can only ask it of a level with a seed list): how long the level takes to lay when Play starts, CPU x4, 30 builds a setting, one warm before the clock; budget p95 150 ms
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/tools/perf/')('playwright'); const [port, ids] = process.argv.slice(2);
const b = await chromium.launch(), p = await b.newPage(); await p.goto(`http://127.0.0.1:${port}/tools/perf/buildtime.html?stage=1-1`); await p.waitForFunction(() => document.getElementById('s')?.textContent === 'ready', null, { timeout: 120000 });
await p.evaluate(async () => { const [W, G, E, O] = await Promise.all(['worldsData', 'stageGenerator', 'easyMode', 'goals'].map((m) => import(`/src/game/${m}.ts`))); const all = W.generateAllLevels();
  window.__one = (id, s, v) => { const c = { ...all.find((l) => l.id === id), unlocked: true }; G.setLayoutVariant(v); const t = performance.now(); const st = s === 'easy' ? E.easyStage(O.withGoals(G.generateStage(c, 'easy'))) : O.withGoals(G.generateStage(c, 'normal')); const ms = performance.now() - t; G.setLayoutVariant(null); if (!st.platforms.length) throw new Error('empty ' + id); return ms; }; });
const cdp = await p.context().newCDPSession(p); let bad = 0;
for (const id of ids.split(',')) for (const s of ['normal', 'easy']) { await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 }); await p.evaluate(([i, q]) => window.__one(i, q, 1), [id, s]); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const m = await p.evaluate(([i, q]) => Array.from({ length: 30 }, (_, k) => window.__one(i, q, 1 + (k % 16))), [id, s]); m.sort((a, c) => a - c); const p95 = m[Math.ceil(0.95 * m.length) - 1]; if (p95 > 150) bad++;
  console.log(`${id} ${s}: p50 ${m[15].toFixed(0)} ms, p95 ${p95.toFixed(0)} ms, max ${m[29].toFixed(0)} ms (30 builds, CPU x4)${p95 > 150 ? '  OVER 150' : ''}`); }
await b.close(); console.log(bad ? 'FAIL' : 'PASS'); process.exit(bad ? 1 : 0);
