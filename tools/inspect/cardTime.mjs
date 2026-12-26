/**
 * HOW LONG A CARD STANDS, in the real page at the game's own speed (ENG-W6MUD). a still tool that steps the game by the second
 * proves nothing about how long a card stays: the card counts 0.1 s at the most for each frame drawn (DotGuide.tsx). Here nothing is stepped: his thumb is held, and every frame writes down
 * which card is up, where he is, and which moments have come.
 *   node tools/inspect/cardTime.mjs <port> <toy id> <plan.json> [upright|sideways] [normal|easy]
 * The plan: [{ x, y }] sets him down first; then { until: x | "moment", right|left|down: true, max: s, flick: true }, { wait: s }.
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [port, stage, planFile, how = 'upright', setting = 'normal'] = process.argv.slice(2), plan = JSON.parse(fs.readFileSync(planFile, 'utf8'));
const browser = await chromium.launch(), ctx = await browser.newContext({ viewport: how === 'upright' ? { width: 390, height: 844 } : { width: 844, height: 390 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
await ctx.addInitScript((d) => { try { localStorage.setItem('sloth_difficulty', d); } catch { /* none */ } }, setting);
const page = await ctx.newPage();
page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 200)));
await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 120000 });
await page.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 120000 });
for (let i = 0, ok = false; i < 12 && !ok; i++) { await page.evaluate((s) => window.__play(s, 1), stage).catch(() => {}); ok = await page.waitForFunction((s) => window.__engine?.()?.currentStage?.config?.id === s, stage, { timeout: 5000 }).then(() => true, () => false); }
await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 20000 }).catch(() => {});
await page.waitForTimeout(600);
const res = await page.evaluate(async (plan) => {
  const e = window.__engine(), p = e.player, i = e.input, words = e.proto.hints.map((h) => h.text), log = [], t0 = performance.now(), frames = [];
  const up = () => { for (const w of words) { const n = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (n.nextNode()) { const el = n.currentNode.parentElement; if (!n.currentNode.data.includes(w.slice(0, 14))) continue; let o = 1; for (let q = el; q; q = q.parentElement) { const c = getComputedStyle(q); o *= +c.opacity; if (c.visibility === 'hidden' || c.display === 'none') o = 0; } if (o > 0.3 && el.getBoundingClientRect().width) return w; } } return ''; };
  let card = '', seen = 0;
  const look = () => {
    const t = +((performance.now() - t0) / 1000).toFixed(2), now = up();
    frames.push(performance.now());
    if (now !== card) { if (card) log.push([t, `DOWN "${card}"`, Math.round(p.x)]); if (now) log.push([t, `UP "${now}"`, Math.round(p.x)]); card = now; }
    while (seen < e.moments.length) log.push([t, `moment ${e.moments[seen++]}`, Math.round(p.x)]);
  };
  const frame = () => new Promise((r) => requestAnimationFrame(() => { look(); r(); }));
  for (const q of plan) {
    if (q.x !== undefined) { p.x = q.x; p.y = q.y; p.vx = p.vy = 0; p.grounded = false; continue; }
    i.triggerTouchMove(q.right ? 'right' : q.left ? 'left' : 'none'); i.triggerTouchDuck(!!q.down);
    if (q.flick) { i.triggerTouchUp(0); setTimeout(() => i.releaseTouchUp(), 260); }
    const s = performance.now(), end = (q.wait ?? q.max ?? 10) * 1000;
    while (performance.now() - s < end && !(typeof q.until === 'number' ? p.x >= q.until : q.until && e.moments.includes(q.until))) await frame();
  }
  i.triggerTouchMove('none'); i.triggerTouchDuck(false);
  return { log, fps: Math.round(frames.length / ((frames.at(-1) - frames[0]) / 1000)), left: card };
}, plan);
for (const [t, what, x] of res.log) console.log(`${String(t).padStart(6)} s  x ${String(x).padStart(5)}  ${what}`);
console.log(`left standing: ${res.left || 'none'}; ${res.fps} looks a second`);
await browser.close();
