/**
 * OPEN WATER in the real page (ENG-SWIM): the toy played by a script one engine step at a time, a still at each named moment.
 *   node tools/inspect/swimShoot.mjs <toy id> <out dir> <script.json> [normal|easy]      ONLY=upright|sideways  DPR=1|2  PORT=n  HOUR=w6copper
 * The script is a list of steps: { s: seconds, right, left, down, flick, punch, shot: 'name', every: n (a still every n frames), set: { x, y } }.
 * `until`: a test on the engine (`e`, `p` him, `piece(kind)`) that ends the step early, `s` the most it may take: { s: 9, until: "piece('theV').now[0].phase === 'hang'", shot: 'up' }
 * A server already on PORT is used (npx vite --port n); else one is started and stopped.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const [stage, out, script, setting = 'normal'] = process.argv.slice(2);
const port = Number(process.env.PORT || 5211), dpr = Number(process.env.DPR || 1);
fs.mkdirSync(out, { recursive: true });
const steps = JSON.parse(fs.readFileSync(script, 'utf8'));
const up = async () => { try { return (await fetch(`http://127.0.0.1:${port}/`)).ok; } catch { return false; } };
let vite = null;
if (!(await up())) {
  vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: 'ignore', detached: true });
  for (let i = 0; i < 120 && !(await up()); i++) await new Promise((r) => setTimeout(r, 500));
}
const browser = await chromium.launch();
let bad = 0;
await Promise.all([{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }].filter((o) => !process.env.ONLY || o.id === process.env.ONLY).map(async (o) => {
  const ctx = await browser.newContext({ viewport: o.viewport, deviceScaleFactor: dpr, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript((d) => { try { localStorage.setItem('sloth_difficulty', d); } catch { /* none */ } }, setting);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => { bad++; console.log('pageerror', e.message.slice(0, 300)); });
  await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 300000 });
  await page.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 300000 });
  await page.waitForTimeout(1500);
  // (HOUR=w6copper: a toy in one of the painted hours, its sky and all: skyHours.ts)
  if (process.env.HOUR) await page.evaluate(async ([s, h]) => { const m = await import('/src/game/stageBackdrops.ts'), [w, n] = s.split('-').map(Number); (m.FAR_BY_STAGE[w] ??= {})[n] = h; }, [stage, process.env.HOUR]);
  let ok = false;
  for (let i = 0; i < 20 && !ok; i++) {
    await page.evaluate((s) => window.__play?.(s, 1), stage).catch(() => {});
    ok = await page.waitForFunction((s) => typeof window.__engine === 'function' && window.__engine()?.currentStage?.config?.id === s, stage, { timeout: 5000 }).then(() => true, () => false);
  }
  if (!ok) { console.log(stage, o.id, 'NOT BUILT'); bad++; return; }
  const skip = page.getByText('Skip tips');
  if (await skip.count().catch(() => 0)) await skip.first().click({ timeout: 3000 }).catch(() => {});
  await page.waitForTimeout(1500);
  await page.evaluate(() => { const e = window.__engine(); e.isPaused = true; e.lives = 9; });
  let n = 0;
  for (const q of steps) {
    const frames = Math.max(1, Math.round((q.s ?? 0) * 30));
    for (let done = 0; done < frames; ) {
      const k = q.every ? Math.min(q.every, frames - done) : frames;
      const met = await page.evaluate(async ([q, k, first]) => {
        const e = window.__engine(), i = e.input, p = e.player;
        e.isPaused = true;
        if (first && q.set) { p.x = q.set.x; p.y = q.set.y; p.vx = p.vy = 0; p.grounded = false; e.camera.x = Math.max(0, p.x - 200); }
        const met = q.until ? new Function('e', 'p', 'piece', `return !!(${q.until});`) : null, piece = (kind) => e.pieces.find((c) => c.kind === kind);
        let hit = false;
        for (let f = 0; f < k && !hit; f++) {
          i.triggerTouchMove(q.right ? 'right' : q.left ? 'left' : 'none');
          i.triggerTouchDuck(!!q.down);
          if (first && f === 0 && q.flick) i.triggerTouchUp(0);
          if (first && f === 0 && q.punch) i.triggerTouchPunch(0);
          if (f === 3) i.releaseTouchUp();
          e.update(1 / 30);
          hit = !!met && met(e, p, piece);
          // (Dot's cards keep play time, but count 0.1 s of it at the most for each frame the page draws (DotGuide.tsx): stepped by the second, a card
          //  stood in the stills long after he had done its thing. So the page draws after every second step; ENG-W6MUD)
          if (f % 2) { e.render(); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }
        }
        e.render();
        return hit;
      }, [q, k, done === 0]);
      done = met ? frames : done + k;
      if (q.every || (q.shot && done >= frames)) {
        const name = `${o.id}-${String(n++).padStart(2, '0')}-${q.shot ?? 'f'}.png`;
        await page.screenshot({ path: path.join(out, name) });
      }
    }
  }
  console.log(o.id, n, 'stills', await page.evaluate(() => { const p = window.__engine().player; return `x ${Math.round(p.x)} y ${Math.round(p.y)}`; }));
  await ctx.close();
}));
await browser.close();
if (vite) try { process.kill(-vite.pid, 'SIGTERM'); } catch { /* gone */ }
console.log(`EXIT ${bad ? 1 : 0}`);
process.exit(bad ? 1 : 0);
