/**
 * THE LIVE LEVELS' LOOK, 1 of 2 (DIRECT-58; the lead, 2026-12-23: "nothing we had would have caught a live level changing its looks"). Draws one build's live
 * levels at rest beside every flag and over every drop, three moments each, straight off the game's own canvas:
 *   node liveshoot.mjs <root of a built checkout> <out dir> <port> <stage,stage,...> [up|side]      then livecmp.py <live out> <new out>
 * The clock is stopped and the engine stepped by hand, chance is seeded at every stop, so two runs of one build give one picture. ONLY=<stop name part> for a few. SETTING=easy for Easy.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [root, out, port, list, shape] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', port, '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d)); vite.stderr.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
let bad = 0;
const url = `http://127.0.0.1:${port}/?layout=1&lessons=off`;
/** in the page: seeded chance; him held where he is wanted while the engine is stepped `n` times; one picture */
const seed = () => {
  let a = 12345;
  Math.random = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  // (the page's own handle is a function or, for a moment as a stage starts, the engine itself)
  window.__E = () => (typeof window.__engine === 'function' ? window.__engine() : window.__engine);
  window.__seed = (n) => { a = n; };
  window.__hold = (x, y, n) => {
    const e = window.__E(), p = e.player, set = () => { Object.assign(p, { x, y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, facing: 1, invincibleTimer: 0 }); e.lives = 9; e.health = e.maxHealth ?? e.health; };
    // (the page's clock goes with him: what fades in by the clock, live main's backdrop, stood half faded with it stopped)
    if (!window.__skew) { window.__skew = 1; const now = performance.now.bind(performance), date = Date.now.bind(Date); performance.now = () => now() + window.__skew; Date.now = () => date() + Math.round(window.__skew); }
    for (let i = 0; i < n; i++) { set(); window.__skew += 1000 / 30; e.update(1 / 30); if (i % 12 === 0) e.render(); }
    set();
  };
  window.__pic = () => { const e = window.__E(); e.render(); return e.canvas.toDataURL('image/png').slice(22); };
};
try {
  { const page = await browser.newPage(); await page.goto(url, { timeout: 180000 }).catch(() => {}); for (let t = Date.now(); Date.now() - t < 200000;) { if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break; await sleep(1000); } await sleep(3000); await page.close(); }
  await Promise.all([['up', 390, 844], ['side', 844, 390]].filter((q) => !shape || q[0] === shape).map(async ([o, width, height]) => {
    for (const st of list.split(',')) {
      const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      await ctx.route(/script\.google\.com/, (r) => r.abort());
      await ctx.addInitScript(seed);
      if (process.env.SETTING === 'easy') await ctx.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'easy'); } catch { /* */ } });
      const page = await ctx.newPage();
      page.on('pageerror', (e) => errors.push(`${o} ${st}: ${e.message.slice(0, 200)}`));
      const T0 = Date.UTC(2026, 11, 21, 22);
      await page.clock.install({ time: T0 }); await page.clock.pauseAt(T0 + 1000);
      await page.goto(url, { timeout: 180000 });
      for (let t = 0; t < 300; t++) { await page.clock.runFor(100); if (await page.evaluate(() => typeof window.__play === 'function')) break; await sleep(300); }
      for (let i = 0; i < 10; i++) { await page.clock.runFor(200); await sleep(100); }
      if (process.env.SETTING === 'easy') await page.evaluate(async () => (await import('/src/game/difficulty.ts')).setDifficulty('easy'));
      await page.evaluate((id) => window.__play(id), st);
      for (let t = 0; t < 600; t++) { if (await page.evaluate(() => !!window.__E?.())) break; await page.clock.runFor(34); await sleep(60); }
      await sleep(4000);
      const got = await page.evaluate(() => window.__E()?.currentStage.config.id);
      if (got !== st) throw new Error(`${got} for ${st}`);
      const stops = await page.evaluate(async ([st, o]) => {
        const e = window.__E(), S = e.currentStage, q = S.checkpoints.map((c, i) => ({ n: `flag${String(i + 1).padStart(2, '0')}`, x: c.x, y: c.y }));
        const floor = (x, y) => { const f = S.platforms.filter((p) => p.type === 'solid' && !p.soft && !p.pad && x >= p.x && x <= p.x + p.width && p.y > y - 90).sort((a, b) => a.y - b.y)[0]; return f ? f.y : y; };
        for (const c of q) c.y = floor(c.x, c.y);
        if (st.startsWith('5-')) {
          const M = await import('/src/game/w5GapMist.ts'), G = M.openDrops(S.platforms, M.dropFloor(S)), wide = o === 'up' ? 380 : 900;
          G.forEach((g, i) => { const n = Math.max(1, Math.ceil((g.x1 - g.x0) / wide)); for (let k = 0; k < n; k++) q.push({ n: `drop${String(i + 1).padStart(2, '0')}${n > 1 ? String.fromCharCode(97 + k) : ''}`, x: g.x0 + ((k + 0.5) * (g.x1 - g.x0)) / n, y: Math.min(g.yl, g.yr) }); });
        } else S.collectibles.filter((c) => c.type !== 'exit_totem').forEach((c, i) => q.push({ n: `petal${String(i + 1).padStart(2, '0')}`, x: c.x, y: c.y + 40 }));
        // (and where there are WORDS: beside every table's card, carving, sign and find; the lead, 12-23: "words lost are worse than a colour moved")
        const w = S.proto?.w5 ?? {}, words = [...(w.tables ?? []).map((c) => ['card', c.x - 90, c.y]), ...(w.carvings ?? []).map((c) => ['carving', c.x + (c.trunk?.w ?? 0) / 2 + 60, c.trunk?.ground ?? c.y]), ...[...(S.panels ?? []), ...(S.looks ?? [])].map((c) => ['panel', c.x ?? c.x0, c.floor ?? c.y]),
          ...S.collectibles.filter((c) => !['exit_totem', 'flower', 'petal', 'heart'].includes(c.type)).map((c) => ['find', c.x - 110, c.y])];
        words.forEach(([k, x, y], i) => q.push({ n: `${k}${String(i + 1).padStart(2, '0')}`, x, y: floor(x, y) }));
        // (the first still of a stage that takes him somewhere would change the rest: in order, left to right)
        window.__hold(S.spawnX, S.spawnY, 240);
        return q.sort((a, b) => a.x - b.x);
      }, [st, o]);
      const log = [];
      for (const [i, s] of stops.entries()) {
        if (process.env.ONLY && !process.env.ONLY.split(',').some((q) => s.n.startsWith(q))) continue;
        const name = `${st}-${o}-${s.n}-x${Math.round(s.x)}`;
        await page.evaluate(([x, y, i]) => { window.__seed(1000 + i); window.__hold(x, y, 60); window.__pic(); }, [s.x, s.y, i]);
        await sleep(120);
        // (what was still loading or being made is drawn before the first picture counts)
        let last = '', pic = '', tries = 0;
        do { last = pic; pic = await page.evaluate(() => { window.__seed(77); return window.__pic(); }); if (last !== pic) await sleep(60); } while (last !== pic && ++tries < 14);
        if (last !== pic) bad++;
        fs.writeFileSync(`${out}/${name}-0.png`, Buffer.from(pic, 'base64'));
        for (const k of [1, 2]) { pic = await page.evaluate(([x, y]) => { window.__hold(x, y, 22); return window.__pic(); }, [s.x, s.y]); fs.writeFileSync(`${out}/${name}-${k}.png`, Buffer.from(pic, 'base64')); }
        log.push({ name, still: last !== pic ? undefined : true, tries, ...(await page.evaluate(() => { const e = window.__E(); return { t: +e.gameTime.toFixed(2), cam: [Math.round(e.camera.x), Math.round(e.camera.y)], stage: e.currentStage.config.id }; })) });
      }
      fs.writeFileSync(`${out}/log-${st}-${o}.json`, JSON.stringify(log));
      console.log(o, st, 'stops', log.length);
      await ctx.close();
    }
  }));
} catch (e) { console.log('FAILED', e.message.slice(0, 400)); process.exitCode = 1; } finally { await browser.close(); try { process.kill(-vite.pid); } catch { /* */ } }
console.log('done; never settled:', bad, errors.length ? errors.slice(0, 4).join(' | ') : 'no page errors');
