/**
 * Stills of World 5's two looks (ENG-STEPFOOT, 12-22) on the real page (vite dev), at 2x:
 *   node tools/inspect/w5lookShoot.mjs <port> <out dir> <tag> <upright|sideways> <shot>[,<shot>...]
 * shots: boughs:<stage> (three boughs in a row round the stage's first one that breaks: at rest, just landed on, just broken) ·
 *        toy:<stage>:<x>:<y> (the same three set into a stage that has none) · at:<stage>:<x>:<y> (the view held there)
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [port, outDir, tag, how, list] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: how === 'upright' ? { width: 390, height: 844 } : { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
await ctx.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'normal'); } catch { /* none */ } });
const page = await ctx.newPage();
page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 200)));
await page.goto(`http://127.0.0.1:${port}/?lessons=off&layout=0`, { timeout: 200000 });
for (let t = Date.now(); Date.now() - t < 200000 && !(await page.evaluate(() => typeof window.__play === 'function').catch(() => false)); ) await sleep(400);
await sleep(1500);
let bad = 0, on = '';
const hold = async (x, y, name) => {
  await page.evaluate(([x, y]) => { const e = window.__engine(), c = e.camera; e.clearGuide?.(); e.isPaused = true; c.x = x - c.viewportWidth / 2; c.y = y - c.viewportHeight * 0.6; e.stillDrawn = false; }, [x, y]);
  for (let k = 0; k < 4; k++) { await page.evaluate(() => { window.__engine().stillDrawn = false; }); await sleep(150); }
  const card = page.getByText('Tap here').first();
  if (await card.count().catch(() => 0)) await card.click({ timeout: 1500 }).catch(() => {});
  await sleep(250);
  await page.screenshot({ path: path.join(outDir, `${name}-${how}-${tag}.png`) });
  await page.evaluate(() => { window.__engine().isPaused = false; });
  console.log('shot', name, how, tag, Math.round(x), Math.round(y));
};
for (const item of list.split(',')) {
  const [kind, id, X, Y] = item.split(':');
  for (let k = 0; k < 8 && on !== id; k++) {
    await page.evaluate((s) => window.__play(s, 1), id).catch(() => {});
    await sleep(3000);
    if (await page.evaluate((s) => window.__engine?.()?.currentStage?.config?.id === s, id).catch(() => false)) on = id;
  }
  if (on !== id) { console.log(id, 'NOT BUILT'); bad++; continue; }
  await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 20000 }).catch(() => {});
  if (kind === 'at') {
    // (stood on the highest floor beside the spot, so he never falls out of the still)
    await page.evaluate(([x, y]) => { const e = window.__engine(); if (e.lives < 5) e.lives = 9; const p = e.platforms.filter((q) => q.x < x - 60 && q.x + q.width > x - 200 && q.type === 'solid' && q.y > y - 700).sort((a, b) => Math.abs(a.y - y) - Math.abs(b.y - y))[0]; if (p) Object.assign(e.player, { x: Math.max(p.x + 20, Math.min(x - 130, p.x + p.width - 60)), y: p.y, vx: 0, vy: 0, grounded: true }); }, [+X, +Y]);
    await sleep(1600);
    await sleep(900);
    await hold(+X, +Y, `${id}-x${X}-y${Y}`);
    continue;
  }
  const b = await page.evaluate(([toy, x, y]) => {
    const e = window.__engine();
    if (toy) for (let i = 0; i < 3; i++) e.platforms.push({ id: 990001 + i, x: x + i * 210, y, width: 160, height: 24, type: i === 1 ? 'fragile' : 'solid', style: 'branch' });
    const p = toy ? e.platforms.find((q) => q.id === 990002) : e.platforms.find((q) => q.type === 'fragile' && !q.art && q.crumbleAfter === undefined);
    return p && { id: p.id, x: p.x, y: p.y, w: p.width };
  }, [kind === 'toy', +X, +Y]);
  if (!b) { console.log(id, 'NO BOUGH THAT BREAKS'); bad++; continue; }
  const put = (x, y, vy = 0) => page.evaluate(([x, y, vy]) => { const e = window.__engine(); if (e.lives < 5) e.lives = 9; Object.assign(e.player, { x, y, vx: 0, vy, grounded: !vy, climbing: false, hanging: false, facing: 1 }); }, [x, y, vy]);
  await put(b.x - 130, b.y);
  await sleep(900);
  await hold(b.x + b.w / 2, b.y, `${id}-1-at-rest`);
  await put(b.x + b.w * 0.62, b.y - 6, 120);
  await page.waitForFunction((id) => { const p = window.__engine().platforms.find((q) => q.id === id); return p.fragileTimer !== undefined && p.fragileTimer < 0.9; }, b.id, { timeout: 5000, polling: 15 }).catch(() => { console.log(id, 'HE NEVER LANDED'); bad++; });
  await hold(b.x + b.w / 2, b.y, `${id}-2-landed`);
  await page.waitForFunction((id) => window.__engine().platforms.find((q) => q.id === id).broken, b.id, { timeout: 5000, polling: 15 }).catch(() => { console.log(id, 'IT NEVER BROKE'); bad++; });
  await sleep(250);
  await hold(b.x + b.w / 2, b.y, `${id}-3-broken`);
}
await browser.close();
console.log(`EXIT ${bad ? 1 : 0}`);
process.exit(bad ? 1 : 0);
