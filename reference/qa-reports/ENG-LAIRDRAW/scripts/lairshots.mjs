/** lairshots.mjs <before|after> <port|land> <http port> <out>: each of the ten bosses on a built page, calm and in his rage, posed the same in both builds */
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/x.js')('playwright'); const S = 'SCRATCH';
const [which, orient, port, out, only] = process.argv.slice(2), sleep = (ms) => new Promise((r) => setTimeout(r, ms)); fs.mkdirSync(out, { recursive: true });
const srv = spawn('python3', ['-m', 'http.server', port, '--bind', '127.0.0.1', '-d', `${S}/dist-${which}`], { stdio: 'ignore', detached: true }); await sleep(1500);
const poseFile = `${out}/pose-${orient}.json`, poses = fs.existsSync(poseFile) ? JSON.parse(fs.readFileSync(poseFile)) : {};
const b = await chromium.launch(); try {
  for (const id of (only || '1-10,2-10,3-10,4-10,5-10,6-10,7-10,8-10,9-10,10-10').split(',')) {
    const ctx = await b.newContext({ viewport: orient === 'port' ? { width: 390, height: 844 } : { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
    await ctx.route(/script\.google\.com/, (r) => r.abort());
    await ctx.addInitScript(() => { let s = 20261222; Math.random = () => ((s = (s * 16807) % 2147483647) / 2147483647);  const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, o, ...r) { if (o && o.alpha === false && !window.__perf?.engine?.()?.__posed) s = 20261222; return g.call(this, t, o, ...r); }; });
    await ctx.addInitScript({ path: '/home/user/perfwt/w54c/tools/perf/instrument.js' });
    const page = await ctx.newPage(); page.on('pageerror', (e) => console.log('PAGE ERROR', id, e.message.slice(0, 160)));
    const T0 = Date.UTC(2026, 11, 22, 15); await page.clock.install({ time: T0 }); await page.clock.pauseAt(T0 + 1000); await page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 60000 });
    for (let t = Date.now(); Date.now() - t < 60000; ) { await page.clock.runFor(200); if (await page.evaluate(() => typeof window.__play === 'function')) break; await sleep(300); }
    for (let i = 0; i < 6; i++) { await page.clock.runFor(500); await sleep(100); }
    const engine = () => page.evaluate((s) => window.__perf.engine()?.currentStage?.config?.id === s, id);
    for (let k = 0; k < 4 && !(await engine()); k++) { await page.evaluate((s) => window.__play(s), id); for (let i = 0; i < 24; i++) { await page.clock.runFor(150); await sleep(120); } }
    // (both looks asked for once, so every painting is in)
    for (let k = 0; k < 3; k++) { await page.evaluate(() => { const e = window.__perf.engine(); e.isPaused = true; e.entrance = null; e.entranceDone = true; for (const p of [3, 1]) { e.boss.phase = p; e.gameTime += 60; e.render(); } }); await page.clock.runFor(100); await sleep(1200); }
    for (const [n, phase] of [['calm', 1], ['rage', 3]]) {
      const pose = await page.evaluate(([phase, fixed]) => {
        const e = window.__perf.engine(), A = e.currentStage.arena, p = e.player, bo = e.boss, br = bo.ai; if (e.gov) { e.gov.takeUp = () => false; e.gov.feed = () => false; }
        if (e.quality !== 0) { e.quality = 0; e.resizeCanvas(); } if (e.camera) e.camera.trauma = 0; e.entrance = null; e.entranceDone = true;
        bo.x = fixed ? fixed.x : A.left + (A.right - A.left) * 0.58; if (fixed) bo.y = fixed.y; bo.facing = -1; bo.phase = phase; br.alpha = 1; br.state = 'idle'; br.t = 0.5;
        const up = e.camera.viewportHeight > e.camera.viewportWidth; p.x = Math.max(A.left + 60, bo.x - (up ? 170 : 260)); p.y = A.floor; p.vx = p.vy = 0; p.grounded = true; p.facing = 1; e.lives = 3;
        e.camera.x = Math.max(0, (p.x + bo.x) / 2 - e.camera.viewportWidth / 2); e.particles && (e.particles.length = 0); e.floatingTexts && (e.floatingTexts.length = 0); e.shake = 0;
        for (const t of [200, 260, 320]) { e.gameTime = t + phase * 100; for (let i = 0; i < 4; i++) e.render(); } return { x: bo.x, y: bo.y };
      }, [phase, poses[id]]);
      poses[id] ??= pose; await sleep(150); await page.screenshot({ path: `${out}/${which}-${orient}-${id}-${n}.png` });
    }
    console.log(which, orient, id, 'done'); fs.writeFileSync(poseFile, JSON.stringify(poses)); await ctx.close();
  } } catch (e) { console.log('FAILED', String(e).slice(0, 400)); } finally { await b.close(); try { process.kill(-srv.pid); } catch {} }
