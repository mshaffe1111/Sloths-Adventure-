// every hung piece of World 5's live levels, one still by each: node silk.mjs <root> <out> <port> <easy|normal> <stage...>
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import { createRequire } from 'node:module';
const require = createRequire('/home/user/Sloths-Adventure-/x.js'); const { chromium } = require('playwright');
const [root, out, port, setting, ...stages] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', port, '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = ''; vite.stdout.on('data', (d) => (vout += d)); vite.stderr.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }); const errors = [], log = [];
try {
  { const page = await browser.newPage(); await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 180000 }).catch(() => {});
    for (let t = Date.now(); Date.now() - t < 200000;) { if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break; await sleep(1000); } await sleep(3000); await page.close(); }
  await Promise.all([['up', 390, 844], ['side', 844, 390]].map(async ([o, width, height]) => {
    for (const st of stages) {
      const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      await ctx.route(/script\.google\.com/, (r) => r.abort());
      await ctx.addInitScript((easy) => { let a = 12345; Math.random = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; window.__reseed = (n) => { a = n; }; if (easy) try { localStorage.setItem('sloth_difficulty', 'easy'); } catch { /* */ } }, setting === 'easy');
      const page = await ctx.newPage(); page.on('pageerror', (e) => errors.push(`${o} ${st}: ${e.message.slice(0, 200)}`));
      const T0 = Date.UTC(2026, 11, 21, 22); await page.clock.install({ time: T0 }); await page.clock.pauseAt(T0 + 1000);
      await page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 180000 });
      for (let t = 0; t < 200; t++) { await page.clock.runFor(200); if (await page.evaluate(() => typeof window.__play === 'function')) break; await sleep(500); }
      for (let i = 0; i < 6; i++) { await page.clock.runFor(500); await sleep(200); }
      if (setting === 'easy') await page.evaluate(async () => (await import('/src/game/difficulty.ts')).setDifficulty('easy'));
      const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(100); await sleep(12); } };
      for (let k = 0; k < 3; k++) { await page.evaluate((id) => window.__play(id), st); for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); } if (await page.evaluate(() => !!window.__engine?.())) break; }
      const got = await page.evaluate(() => window.__engine()?.currentStage.config.id); if (got !== st) throw new Error(`${got} for ${st}`);
      await step(5500);
      const stops = await page.evaluate(async ([st, setting]) => {
        const n = st.replace('-', ''), L = (await import(`/src/game/direct/level${n}.ts`))[`LEVEL_${n}`].layouts[0][setting], q = [];
        for (const b of L.beats) { for (const f of b.floors ?? []) if (f.hung) q.push([(f.x0 + f.x1) / 2, f.y]); for (const c of b.cushions ?? []) q.push([c.x, c.y]);
          for (const c of b.cookies ?? []) for (let i = 0; i < (c.n ?? 1); i++) q.push([c.x0 + 60 + i * 150, c.y]); for (const g of b.pads ?? []) for (const p of g.at) q.push([p.x, p.y]);
          if (st === '5-1' || st === '4-9') for (const f of b.flags ?? []) q.push([f.x, f.floor ?? f.y]); }
        const P = window.__engine().platforms.filter((p) => p.type === 'solid' && !p.soft && !p.pad && p.width > 60), out = [];
        for (const [x, y] of q.sort((a, b) => a[0] - b[0])) {
          if (out.some((o) => Math.abs(o.px - x) < 110 && Math.abs(o.py - y) < 60)) continue;
          const f = P.map((p) => { const X = Math.max(p.x + 24, Math.min(p.x + p.width - 24, x)); return { X, y: p.y, d: Math.abs(X - x) + 0.7 * Math.abs(p.y - y) }; }).sort((a, b) => a.d - b.d)[0];
          out.push({ px: x, py: y, x: f.X, y: f.y });
        } return out; }, [st, setting]);
      for (const [i, s] of stops.entries()) {
        await page.evaluate(([x, y, i]) => { window.__reseed(1000 + i); const e = window.__engine(); Object.assign(e.player, { x, y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, facing: 1, invincibleTimer: 0 }); e.lives = 9; e.w5?.calm?.(); }, [s.x, s.y, i]);
        await step(700); await page.evaluate(() => { window.__silk = []; }); await page.clock.runFor(100); await sleep(30);
        const name = `${st}-${setting}-${String(i).padStart(2, '0')}-${o}`;
        const r = await page.evaluate(() => { const diff = (a, b) => { let n = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++; return n; }; const e = window.__engine(), c = e.canvas, snap = (mode) => { window.__mode = mode; window.__silk = []; window.__reseed(77); e.render(); const k = document.createElement('canvas'); k.width = c.width; k.height = c.height; const x = k.getContext('2d', { willReadFrequently: true }); x.drawImage(c, 0, 0); return new Uint32Array(x.getImageData(0, 0, c.width, c.height).data.buffer); };
          
          for (let i = 0; i < 8; i++) snap(i % 2 ? 'new' : 'live'); let A = snap('new'), B = snap('new'), tries = 0; while (diff(A, B) && tries < 40) { tries++; A = B; B = snap('new'); } const n = [...new Set(window.__silk.map(String))], L = snap('live'), N = snap('none'); window.__mode = 'new';
          return { size: [c.width, c.height], tries, same: diff(A, B), live: diff(A, L), none: diff(A, N), silk: n }; });
        const silk = r; await page.clock.runFor(100);
        log.push({ name, piece: [Math.round(s.px), Math.round(s.py)], ...silk });
      }
      { const q = log.filter((r) => r.name.startsWith(`${st}-${setting}`) && r.name.endsWith(o)); console.log(o, st, setting, 'stops', q.length, 'size', q[0]?.size.join('x'), '| silk pieces', new Set(q.flatMap((r) => r.silk)).size, '| new twice differs', q.filter((r) => r.same).length, '| new/live differs', q.filter((r) => r.live).length, '| silk off differs', q.filter((r) => r.none).length, 'of', q.filter((r) => r.silk.length).length, 'with silk'); } await ctx.close();
    } }));
} catch (e) { console.log('FAILED', e.message); } finally { await browser.close(); try { process.kill(-vite.pid); } catch { /* */ } }
fs.writeFileSync(`${out}/log-${setting}-${stages.join('_')}.json`, JSON.stringify(log)); console.log('done', log.length, errors.length ? errors.slice(0, 4).join(' | ') : 'no page errors');
