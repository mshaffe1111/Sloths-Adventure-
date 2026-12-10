// ENG-36Z: stills of the stage-cleared card's count chip ("Grandma's things", its icons) on the real page (vite dev, the DEV __win card),
// upright 390x844 and sideways 844x390 at 2x, with the chip's measures: its label's font size, lines, and whether any text overflows its
// chip.   node cardshoot.mjs <repoRoot> <outDir> <port> <tag>
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [root, outDir, port = '5241', tag = 'card', wide] = process.argv.slice(2);
// (wide: the longest thing name in the words, and all seven of Grandma's things on the chip, three found)
const FOUND = wide ? { words: "Grandma's spectacles", got: 3, of: 7, things: ['thimble', 'spectacles', 'buttontin', 'brooch', 'locket', 'yarn', 'hairpin'].map((id, i) => ({ id, name: id, found: i < 3 })) } : undefined;
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', port, '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const b = await chromium.launch();
let bad = 0;
for (const [o, vp] of [['port', { width: 390, height: 844 }], ['land', { width: 844, height: 390 }]]) {
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 200)));
  await page.goto(`http://127.0.0.1:${port}/`, { timeout: 300000 });
  for (let t = Date.now(); Date.now() - t < 300000; ) {
    if (await page.evaluate(() => typeof window.__win === 'function').catch(() => false)) break;
    await sleep(1000);
  }
  await page.evaluate((f) => window.__win('3-5', 3, undefined, f), FOUND);
  await page.waitForSelector('.clr-chip span.wrap', { timeout: 30000 });
  await sleep(2500);
  const m = await page.evaluate(() => {
    const span = document.querySelector('.clr-chip span.wrap');
    const chip = span.closest('.clr-chip');
    const cs = getComputedStyle(span);
    const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.15;
    const r = span.getBoundingClientRect(), c = chip.getBoundingClientRect();
    const over = [...chip.querySelectorAll('*')].filter((el) => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1).map((el) => el.tagName + '.' + el.className);
    const out = [...chip.querySelectorAll('span,b,img')].some((el) => { const q = el.getBoundingClientRect(); return q.left < c.left - 0.5 || q.right > c.right + 0.5 || q.top < c.top - 0.5 || q.bottom > c.bottom + 0.5; });
    const chips = [...document.querySelectorAll('.clr-chip')].map((q) => { const z = q.getBoundingClientRect(); return `${q.querySelector('span')?.textContent}:${Math.round(z.width)}x${Math.round(z.height)}`; });
    const row = chip.closest('.clr-chips'), rr = row.getBoundingClientRect();
    if (row.scrollWidth > row.clientWidth + 1 || [...row.children].some((q) => q.getBoundingClientRect().right > rr.right + 0.5)) over.push('ROW past its box');
    return { text: span.textContent, font: cs.fontSize, lines: Math.round(r.height / lh), span: [Math.round(r.width), Math.round(r.height)], chip: [Math.round(c.left), Math.round(c.top), Math.round(c.width), Math.round(c.height)], overflowing: over, outOfChip: out, chips };
  });
  const f = path.join(outDir, `${tag}-${o}.jpg`);
  await page.screenshot({ path: f, type: 'jpeg', quality: 88 });
  const c = m.chip;
  const pad = 14;
  const fz = path.join(outDir, `${tag}-${o}-chip.png`);
  await page.screenshot({ path: fz, clip: { x: Math.max(0, c[0] - pad), y: Math.max(0, c[1] - pad), width: c[2] + 2 * pad, height: c[3] + 2 * pad } });
  const ok = parseFloat(m.font) >= 12 && !m.overflowing.length && !m.outOfChip;
  if (!ok) bad++;
  console.log(o, ok ? 'OK' : 'BAD', JSON.stringify(m), f, fz);
  await ctx.close();
}
await b.close();
vite.kill();
console.log(bad ? `FAIL (${bad})` : 'PASS');
process.exit(bad ? 1 : 0);
