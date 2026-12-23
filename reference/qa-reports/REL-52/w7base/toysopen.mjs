// toysopen.mjs <port> <outdir> [filter]: every toy of World 7 opened on the dev page by its number: the right stage, him standing, no page error
import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/tools/perf/')('playwright'); const [port, out, f] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch(); let bad = 0; const base = `http://127.0.0.1:${port}/`;
const tree = process.argv[5], { execSync } = await import('node:child_process');
const ids = [...new Set(execSync(`grep -rhoE "'${f ?? '7-[6-9][0-9]'}'" ${tree}/src/game/direct --include=*Harness.ts`).toString().match(/\d-\d\d/g) ?? [])].sort().map((q) => ['toy', q]);
if (!ids.length) { console.log('FAIL: no toy found at all'); process.exit(1); }
console.log(ids.length, 'toys', ids.map((q) => q.join(' ')).join(', ')); const seen = {}; for (const [k, id] of ids) (seen[id] ??= []).push(k); for (const [id, k] of Object.entries(seen)) if (k.length > 1) { bad++; console.log('SAME NUMBER', id, k.join(' ')); }
const one = async ([k, id]) => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), p = await ctx.newPage(), errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 160)));
  await p.addInitScript(() => { const all = []; Object.defineProperty(window, '__engine', { configurable: true, get: () => all.filter((e) => e.currentStage).pop() ?? all[all.length - 1], set: (e) => { all.push(e); } }); });
  await p.goto(`${base}?lessons=off`); await p.waitForFunction(() => !!window.__play, null, { timeout: 40000 }).catch(() => {}); await p.evaluate((i) => window.__play?.(i), id);
  let s = null; for (let i = 0; i < 50; i++) { s = await p.evaluate(() => { const e = window.__engine; return e?.currentStage ? { id: e.currentStage.config.id, g: !!e.player.grounded, x: Math.round(e.player.x), y: Math.round(e.player.y), hud: document.documentElement.dataset.hudCard !== '1' } : null; }); if (s?.g && s.hud && s.id === id) break; await p.waitForTimeout(400); }
  await p.waitForTimeout(700); await p.screenshot({ path: `${out}/${id}-${k}.png` }); const ok = s?.id === id && s.g && !errs.length; if (!ok) bad++; console.log(ok ? 'PASS' : 'FAIL', id, k, JSON.stringify(s), errs[0] ?? ''); await ctx.close(); };
const q = [...ids]; await Promise.all([1, 2, 3].map(async () => { while (q.length) await one(q.shift()); })); await b.close(); console.log(bad ? `FAIL ${bad}` : 'PASS all'); process.exit(bad ? 1 : 0);
