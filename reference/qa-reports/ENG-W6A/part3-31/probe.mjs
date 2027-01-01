import { spawn } from 'node:child_process'; import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/x.js')('playwright'); const S = '/tmp/claude-0/s/782686403084/scratchpad';
const T = (process.argv[2] ?? 'edit,lite,base').split(','), K = +(process.argv[3] ?? 12), D = process.argv[4] ?? 'normal', srv = T.map((t, i) => spawn('npx', ['vite', '--port', String(5600 + i), '--host', '127.0.0.1', '--strictPort'], { cwd: `${S}/${t}`, detached: true, stdio: 'ignore' }));
const all = T.map(() => []); const med = (x) => { const s = [...x].sort((a, b) => a - b); return (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2; }, p95 = (xs) => { const s = [...xs].sort((a, b) => a - b); return s[Math.ceil(0.95 * s.length) - 1]; };
try {
  for (let i = 0; i < T.length; i++) for (let k = 0; k < 120; k++) { try { if ((await fetch(`http://127.0.0.1:${5600 + i}/`)).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
  const one = async (i, keep) => { const b = await chromium.launch(); const p = await b.newPage(); await p.goto(`http://127.0.0.1:${5600 + i}/tools/perf/buildtime.html?stage=1-1`); await p.waitForFunction(() => document.getElementById('s')?.textContent === 'ready', null, { timeout: 120000 }); await p.evaluate(() => window.buildTimes(1, 'normal'));
    const c = await p.context().newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate', { rate: 4 }); const ms = await p.evaluate((d) => window.buildTimes(30, d), D); await b.close(); if (keep) all[i].push(ms); };
  for (let i = 0; i < T.length; i++) await one(i, false);
  for (let k = 0; k < K; k++) for (let j = 0; j < T.length; j++) await one((k + j) % T.length, true);
} finally { for (const s of srv) try { process.kill(-s.pid); } catch {} }
fs.writeFileSync(`${S}/b31/probe-${D}.json`, JSON.stringify({ T, all }));
T.forEach((t, i) => { const per = Array.from({ length: 30 }, (_, s) => med(all[i].map((r) => r[s]))), mn = Array.from({ length: 30 }, (_, s) => Math.min(...all[i].map((r) => r[s]))); const f = (x) => x.toFixed(1);
  console.log(t, D, '| p95 of each page:', all[i].map((r) => p95(r).toFixed(0)).join(' '), '| median of those', f(med(all[i].map(p95))), '| per seed medians: sum', f(per.reduce((a, b) => a + b, 0)), 'p95', f(p95(per)), '| per seed fastest: sum', f(mn.reduce((a, b) => a + b, 0)), 'p95', f(p95(mn))); });
