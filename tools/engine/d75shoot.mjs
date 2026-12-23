/**
 * 7-5's gray hall in the real page (DIRECT-63, toy 7-55): a plain pilot runs it, hops the blocks and knocks on the sleepers named; a still at each named place, upright and sideways.
 *   node tools/engine/d75shoot.mjs <out dir> [normal|easy]     PORT=n  DPR=1|2
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, setting = 'normal'] = process.argv.slice(2), port = Number(process.env.PORT || 5275), dpr = Number(process.env.DPR || 1);
fs.mkdirSync(out, { recursive: true });
const up = async () => { try { return (await fetch(`http://127.0.0.1:${port}/`)).ok; } catch { return false; } };
const vite = (await up()) ? null : spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { stdio: 'ignore', detached: true });
for (let i = 0; i < 120 && !(await up()); i++) await new Promise((r) => setTimeout(r, 500));
const browser = await chromium.launch();
await Promise.all([['upright', 390, 844], ['sideways', 844, 390]].map(async ([id, width, height]) => {
  const page = await (await browser.newContext({ viewport: { width, height }, deviceScaleFactor: dpr, isMobile: true, hasTouch: true })).newPage();
  page.on('pageerror', (e) => console.log(id, 'pageerror', e.message.slice(0, 200)));
  await page.addInitScript((d) => { try { localStorage.setItem('sloth_difficulty', d); } catch { /* none */ } }, setting);
  await page.goto(`http://127.0.0.1:${port}/?lessons=off&layout=1`, { timeout: 200000 });
  await page.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 200000 });
  let ok = false; for (let i = 0; i < 40 && !ok; i++) { await page.evaluate(() => window.__play?.('7-55', 1)).catch(() => {}); ok = await page.waitForFunction(() => window.__engine?.()?.currentStage?.config?.id === '7-55', null, { timeout: 5000 }).then(() => true, () => false); }
  if (!ok) { console.log(id, 'NOT BUILT'); return; }
  await page.waitForTimeout(1500);
  await page.evaluate(() => {
    const e = window.__engine(), i = e.input, p = e.player, k = e.pieces.find((q) => q.kind === 'sentry'); e.isPaused = true; window.__done = new Set(); window.__up = 0;
    // a block ahead: a floor's side, over his feet and near
    const block = () => e.currentStage.platforms.some((q) => !q.broken && q.y < p.y - 20 && q.y > p.y - 70 && q.x - p.x < 46 && q.x - p.x > 0);
    window.__go = (n, knocks) => { for (let f = 0; f < n; f++) {
      const m = k.men.men.find((q, j) => knocks.includes(j) && !window.__done.has(j) && p.x > q.x - 44 && p.x < q.x + 10 && p.grounded), j = k.men.men.indexOf(m), wait = [...window.__done].some((d) => !k.men.men[d].given && !(k.men.men[d].moss > 0.95) && !window.__free?.has(d));
      if (m) { window.__done.add(j); i.triggerTouchMove('right'); e.update(1 / 30); i.triggerPunch?.() ?? i.triggerTouchPunch?.(); }
      const go = !m && !wait; i.triggerTouchMove(go ? 'right' : 'none');
      if (go && p.grounded && block()) { i.triggerTouchUp(0); window.__up = 4; } else if (window.__up > 0 && --window.__up === 0) i.releaseTouchUp();
      for (const d of window.__done) if (k.men.men[d].given || k.men.men[d].moss > 0.95) (window.__free ??= new Set()).add(d);
      e.update(1 / 30);
    } e.render(); return { x: Math.round(p.x), wait, men: k.men.men.map((q) => q.phase) }; };
    let wait = false;
  });
  const keys = await page.evaluate(() => Object.getOwnPropertyNames(Object.getPrototypeOf(window.__engine().input)).filter((q) => /unch|trigger/i.test(q)).join(' ')); if (id === 'upright') console.log(keys);
  const want = [['1-slab', 640], ['2-sleeper', 2350], ['2-present', 'gift'], ['3-cracks', 2960], ['4-look-there', 3560], ['4-middle', 4400], ['5-pair', 5560], ['5-moss', 'moss'], ['5-on', 5950]];
  for (let f = 0, n = 0; f < 1400 && n < want.length; f += 2) {
    const r = await page.evaluate(() => { const q = window.__go(2, [0, 5]); const k = window.__engine().pieces.find((z) => z.kind === 'sentry').men.men; return { ...q, gift: !!k[0].given, moss: k[5].moss > 0.95 }; });
    const w = want[n][1]; if (typeof w === 'number' ? r.x >= w : r[w]) { if (w === 'gift') await page.evaluate(() => window.__go(4, [0, 5])); await page.waitForTimeout(500); await page.screenshot({ path: path.join(out, `${id}-${want[n][0]}.png`) }); n++; }
  }
}));
await browser.close(); if (vite) { try { process.kill(-vite.pid); } catch { /* gone */ } }
