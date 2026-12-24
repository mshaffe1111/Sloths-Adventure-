/**
 * WORLD 6's NINE HOURS in the real page, one row a place (skyHours.ts, ENG-W6A): the earth on the nine levels, the water on a toy put in each hour, and the
 * sky with the picture at the highest it goes.
 *   node tools/inspect/hourShoot.mjs <out dir> [earth,water,high]      ONLY=upright|sideways  PORT=n  DPR=1  HOURS=1,4  AT=6-70:7300:745
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), [out, rows = 'earth,water,high'] = process.argv.slice(2), port = Number(process.env.PORT || 5211);
fs.mkdirSync(out, { recursive: true });
const up = async () => { try { return (await fetch(`http://127.0.0.1:${port}/`)).ok; } catch { return false; } };
let vite = null;
if (!(await up())) { vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: 'ignore', detached: true }); for (let i = 0; i < 120 && !(await up()); i++) await new Promise((r) => setTimeout(r, 500)); }
const hours = (process.env.HOURS ?? '1,2,3,4,5,6,7,8,9').split(',').map(Number), [toy, tx, ty] = (process.env.AT ?? '6-70:7300:745').split(':');
const browser = await chromium.launch();
let bad = 0;
for (const o of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }].filter((q) => !process.env.ONLY || q.id === process.env.ONLY)) {
  const ctx = await browser.newContext({ viewport: o.viewport, deviceScaleFactor: Number(process.env.DPR || 1), isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  const page = await ctx.newPage();
  page.on('pageerror', (e) => { bad++; console.log('pageerror', e.message.slice(0, 300)); });
  await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 300000 });
  await page.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 300000 });
  await page.waitForTimeout(1200);
  for (const row of rows.split(',')) for (const n of hours) {
    const id = row === 'earth' ? `6-${n}` : toy;
    await page.waitForFunction(() => typeof window.__play === 'function');
    await page.evaluate(async ([row, n, toy]) => { const m = await import('/src/game/stageBackdrops.ts'), [w, k] = toy.split('-').map(Number); if (row !== 'earth') m.FAR_BY_STAGE[w][k] = m.FAR_BY_STAGE[6][n]; window.__was = window.__engine?.()?.currentStage; }, [row, n, toy]);
    for (let i = 0, ok = false; i < 20 && !ok; i++) {
      await page.evaluate((s) => window.__play?.(s, 1), id).catch(() => {});
      ok = await page.waitForFunction((s) => { const c = window.__engine?.()?.currentStage; return !!c && c !== window.__was && c.config?.id === s; }, id, { timeout: 5000 }).then(() => true, () => false);
    }
    await page.waitForTimeout(1500);
    await page.evaluate(async ([row, x, y]) => {
      const e = window.__engine(), p = e.player; e.isPaused = true; e.lives = 9;
      if (row !== 'earth') { p.x = x; p.y = row === 'high' ? 90 : y; p.vx = p.vy = 0; p.grounded = false; e.camera.x = Math.max(0, p.x - 200); }
      // (high: held up there while the picture comes after him)
      for (let f = 0; f < (row === 'earth' ? 40 : row === 'high' ? 60 : 14); f++) { if (row === 'high') { p.y = 90; p.vy = 0; } if (row === 'earth') e.input.triggerTouchMove('right'); e.update(1 / 30); if (f % 4 === 0) { e.render(); await new Promise((r) => requestAnimationFrame(r)); } }
      for (let k = 0; k < 6; k++) { e.render(); await new Promise((r) => requestAnimationFrame(r)); }
    }, [row, Number(tx), Number(ty)]);
    await page.screenshot({ path: path.join(out, `${o.id}-${row}-${n}.png`) });
  }
  await ctx.close();
}
await browser.close();
if (vite) process.kill(-vite.pid);
console.log(bad ? `${bad} page errors` : 'EXIT 0');
process.exit(bad ? 1 : 0);
