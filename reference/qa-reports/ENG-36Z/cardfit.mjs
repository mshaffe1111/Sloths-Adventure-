// ENG-36Z: the stage-cleared card with a stage's things on it (the DEV __win card, its `found`), on the real page (vite dev), at
// clipcheck's four phone sizes WITH their safe-area insets (Chrome's override, as clipcheck sets it), with and without medals (clipcheck's
// two), for each count of things asked (1 to 7). For each: a still, and its measures, judged: every button inside the safe area (its
// bottom <= the screen's height less the bottom inset; its top, left and right inside theirs), the smallest icon drawn (>= 28 px), the
// smallest text on the card (>= 12 px), nothing overflowing the things chip or its row.
//   node cardshoot.mjs <repoRoot> <outDir> <port> <counts e.g. 1,2,3,4,5,6,7> [words]
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [root, outDir, port = '5241', countsArg = '2', wordsArg] = process.argv.slice(2);
const THINGS = ['thimble', 'spectacles', 'buttontin', 'brooch', 'locket', 'yarn', 'hairpin'];
const counts = countsArg.split(',').map(Number);
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// (its own process group: the end stops the server itself, not only npx)
const vite = spawn('npx', ['vite', '--port', port, '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const b = await chromium.launch();
let bad = 0;
const SIZES = [
  ['upright', { width: 390, height: 844 }, { top: 47, bottom: 34, left: 0, right: 0 }],
  ['upright412', { width: 412, height: 915 }, { top: 48, bottom: 24, left: 0, right: 0 }],
  ['sideways', { width: 844, height: 390 }, { top: 0, bottom: 21, left: 47, right: 47 }],
  ['sideways915', { width: 915, height: 412 }, { top: 0, bottom: 21, left: 48, right: 48 }],
];
const MEDALS = ['rainforest_legend', 'cleared_10'];
for (const [o, vp, insets] of SIZES) for (const medals of [false, true]) {
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets });
  page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 200)));
  await page.goto(`http://127.0.0.1:${port}/`, { timeout: 300000 });
  for (let t = Date.now(); Date.now() - t < 300000; ) {
    if (await page.evaluate(() => typeof window.__win === 'function').catch(() => false)) break;
    await sleep(1000);
  }
  for (const n of counts) {
    const words = wordsArg ?? (n >= 7 ? "Grandma's spectacles" : "Grandma's things");
    const found = { words, got: Math.min(n, 3), of: n, things: THINGS.slice(0, n).map((id, i) => ({ id, name: id, found: i < 3 })) };
    await page.evaluate(([f, m]) => window.__win('3-5', 3, m, f), [found, medals ? MEDALS : undefined]);
    await page.waitForSelector('.clr-chip-icons img', { timeout: 30000 });
    await sleep(2500);
    const m = await page.evaluate((ins) => {
      const card = document.querySelector('.clr-card');
      const chip = document.querySelector('.clr-chip-icons').closest('.clr-chip');
      const row = chip.closest('.clr-chips'), rr = row.getBoundingClientRect(), c = chip.getBoundingClientRect();
      const buttons = [...card.querySelectorAll('button')].filter((q) => q.getBoundingClientRect().height > 0);
      const bottom = Math.max(...buttons.map((q) => q.getBoundingClientRect().bottom));
      const outSafe = buttons.filter((q) => { const z = q.getBoundingClientRect(); return z.bottom > innerHeight - ins.bottom + 0.5 || z.top < ins.top - 0.5 || z.left < ins.left - 0.5 || z.right > innerWidth - ins.right + 0.5; }).map((q) => q.textContent.trim().slice(0, 16));
      const icons = [...chip.querySelectorAll('img')].map((q) => q.getBoundingClientRect().height);
      let minFont = 99, minAt = '';
      for (const el of card.querySelectorAll('*')) {
        if (![...el.childNodes].some((t) => t.nodeType === 3 && t.textContent.trim())) continue;
        const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
        if (!r.height || cs.visibility === 'hidden' || cs.display === 'none') continue;
        const f = parseFloat(cs.fontSize);
        if (f < minFont) { minFont = f; minAt = `${el.tagName}.${el.className}: ${el.textContent.trim().slice(0, 20)}`; }
      }
      const over = [...chip.querySelectorAll('*')].filter((el) => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1).map((el) => el.tagName + '.' + el.className);
      if (row.scrollWidth > row.clientWidth + 1 || [...row.children].some((q) => q.getBoundingClientRect().right > rr.right + 0.5)) over.push('ROW past its box');
      const out = [...chip.querySelectorAll('span,b,img')].some((el) => { const q = el.getBoundingClientRect(); return q.left < c.left - 0.5 || q.right > c.right + 0.5 || q.top < c.top - 0.5 || q.bottom > c.bottom + 0.5; });
      return { screenH: window.innerHeight, safeBottom: innerHeight - ins.bottom, lastButtonBottom: Math.round(bottom), outSafe, smallestIcon: Math.round(Math.min(...icons)), icons: icons.length, smallestText: minFont, smallestTextAt: minAt, chip: [Math.round(c.width), Math.round(c.height)], overflowing: over, outOfChip: out };
    }, insets);
    const f = path.join(outDir, `card-${n}-things-${o}${medals ? '-medals' : ''}.jpg`);
    await page.screenshot({ path: f, type: 'jpeg', quality: 88 });
    const ok = !m.outSafe.length && m.lastButtonBottom <= m.safeBottom && m.smallestIcon >= 28 && m.smallestText >= 12 && !m.overflowing.length && !m.outOfChip;
    if (!ok) bad++;
    console.log(`${o}${medals ? ' medals' : ''} ${n} things ${ok ? 'OK' : 'BAD'} ${JSON.stringify(m)} ${f}`);
  }
  await ctx.close();
}
await b.close();
try { process.kill(-vite.pid, 'SIGTERM'); } catch { vite.kill(); }
console.log(bad ? `FAIL (${bad})` : 'PASS');
process.exit(bad ? 1 : 0);
